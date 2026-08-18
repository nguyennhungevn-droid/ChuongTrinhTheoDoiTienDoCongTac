import React, { useState, useEffect, useMemo, useCallback } from 'react';
import seedData from './data/seedMeters.json';
import { 
  MeterRecord, 
  StatsSummary, 
  FilterState, 
  SyncConfig, 
  DEFAULT_SYNC_CONFIG 
} from './types';
import { parseCSVToRecords, parseExcelFileToRecords, calculateStats } from './utils/csvParser';
import { syncRecordToGoogleSheet } from './utils/googleSheetsSync';
import { exportSingleMeterInspectionPDF } from './utils/pdfExport';

import { Navbar } from './components/Navbar';
import { StatCards } from './components/StatCards';
import { FilterBar } from './components/FilterBar';
import { DashboardCharts } from './components/DashboardCharts';
import { DataTable } from './components/DataTable';
import { KanbanBoard } from './components/KanbanBoard';
import { WeeklySchedule } from './components/WeeklySchedule';
import { DetailModal } from './components/DetailModal';
import { EditModal } from './components/EditModal';
import { SyncModal } from './components/SyncModal';
import { ExportModal } from './components/ExportModal';
import { AddMeterModal } from './components/AddMeterModal';
import confetti from 'canvas-confetti';
import { 
  LayoutDashboard, 
  Table, 
  Kanban, 
  Calendar, 
  Plus, 
  RefreshCw, 
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'meter_inspection_records_v1';
const LOCAL_STORAGE_CONFIG_KEY = 'meter_inspection_config_v1';

export default function App() {
  // 1. Core State
  const [records, setRecords] = useState<MeterRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not load from localStorage:', e);
    }
    return seedData as MeterRecord[];
  });

  const [syncConfig, setSyncConfig] = useState<SyncConfig>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CONFIG_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_SYNC_CONFIG;
  });

  const [isAdmin, setIsAdmin] = useState(true);
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'table' | 'kanban' | 'schedule'>('dashboard');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>(() => new Date().toLocaleTimeString('vi-VN'));
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Modals state
  const [detailRecord, setDetailRecord] = useState<MeterRecord | null>(null);
  const [editRecord, setEditRecord] = useState<MeterRecord | null>(null);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Filters State
  const [filter, setFilter] = useState<FilterState>({
    search: '',
    loaiDienKe: 'all',
    tiSoTI: 'all',
    tiSoTU: 'all',
    loaiDiemDoPhuLucV: 'all',
    loaiTramChiTiet: 'all',
    khuVuc: 'all',
    ketQuaXuLy: 'all',
    phanNhom: 'all',
    month: 'all',
    tinhTrang: 'all',
    chiHienThiBatThuong: false
  });

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(records));
    } catch (e) {
      console.error('LocalStorage write error', e);
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_CONFIG_KEY, JSON.stringify(syncConfig));
    } catch (e) {}
  }, [syncConfig]);

  // Show Toast
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Fetch live CSV from Google Sheet
  const fetchGoogleSheetData = useCallback(async (silent = false) => {
    if (!syncConfig.sheetId) return;
    if (!silent) setIsSyncing(true);

    try {
      const csvUrl = `https://docs.google.com/spreadsheets/d/${syncConfig.sheetId}/export?format=csv&gid=${syncConfig.gid}`;
      const response = await fetch(csvUrl, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Không thể kết nối đến Google Sheets (Mã lỗi ${response.status})`);
      }

      const csvText = await response.text();
      if (!csvText || csvText.length < 50) {
        throw new Error('Dữ liệu tải về từ Google Sheets trống');
      }

      const parsedRecords = parseCSVToRecords(csvText);
      if (parsedRecords.length > 0) {
        // Merge modifications made locally if any
        setRecords(prev => {
          const modifiedMap = new Map(
            prev.filter(r => r.syncStatus === 'modified').map(r => [r.maKhachHang || r.id, r])
          );

          return parsedRecords.map(item => {
            const modified = modifiedMap.get(item.maKhachHang || item.id);
            return modified ? { ...item, ...(modified as Record<string, any>) } as MeterRecord : item;
          });
        });

        const nowStr = new Date().toLocaleTimeString('vi-VN');
        setLastSyncTime(nowStr);
        setSyncConfig(prev => ({ ...prev, lastSyncTime: nowStr }));
        if (!silent) {
          showToast(`Đã nạp ${parsedRecords.length} điểm đo mới nhất từ Google Sheets!`, 'success');
        }
      }
    } catch (err: any) {
      console.error('Fetch Google Sheet error:', err);
      if (!silent) {
        showToast(`Không thể nạp Google Sheet: ${err.message || 'Lỗi kết nối'}. Đang sử dụng dữ liệu cục bộ.`, 'error');
      }
    } finally {
      if (!silent) setIsSyncing(false);
    }
  }, [syncConfig.sheetId, syncConfig.gid, showToast]);

  // Initial load from Google Sheet if possible
  useEffect(() => {
    fetchGoogleSheetData(true);
  }, []);

  // Auto-reload timer
  useEffect(() => {
    if (!syncConfig.autoSyncInterval || syncConfig.autoSyncInterval <= 0) return;
    const intervalMs = syncConfig.autoSyncInterval * 1000;
    const timer = setInterval(() => {
      fetchGoogleSheetData(true);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [syncConfig.autoSyncInterval, fetchGoogleSheetData]);

  // Filtering Logic
  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      // 1. Search (Mã KH, Tên KH, Địa chỉ, Số No, ĐT)
      if (filter.search) {
        const query = filter.search.toLowerCase().trim();
        const matchSearch =
          r.maKhachHang.toLowerCase().includes(query) ||
          r.tenKhachHang.toLowerCase().includes(query) ||
          r.diaChiDiemDo.toLowerCase().includes(query) ||
          r.diaChiKhachHang.toLowerCase().includes(query) ||
          r.soNo.toLowerCase().includes(query) ||
          r.danhSo.toLowerCase().includes(query) ||
          r.soDienThoai.toLowerCase().includes(query) ||
          r.nguoiCapNhat.toLowerCase().includes(query);

        if (!matchSearch) return false;
      }

      // 2. Loại điện kế
      if (filter.loaiDienKe !== 'all' && r.loaiDienKe !== filter.loaiDienKe) return false;

      // 3. Tỉ số TI
      if (filter.tiSoTI !== 'all' && r.tiSoTI !== filter.tiSoTI) return false;

      // 4. Tỉ số TU
      if (filter.tiSoTU !== 'all' && r.tiSoTU !== filter.tiSoTU) return false;

      // 5. Phụ Lục V
      if (filter.loaiDiemDoPhuLucV !== 'all' && r.loaiDiemDoPhuLucV !== filter.loaiDiemDoPhuLucV) return false;

      // 6. Loại trạm chi tiết
      if (filter.loaiTramChiTiet !== 'all' && r.loaiTramChiTiet !== filter.loaiTramChiTiet) return false;

      // 7. Khu vực
      if (filter.khuVuc !== 'all' && r.khuVuc !== filter.khuVuc) return false;

      // 8. Kết quả xử lý
      if (filter.ketQuaXuLy !== 'all') {
        if (filter.ketQuaXuLy === 'Đã xử lý' && !r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) return false;
        if (filter.ketQuaXuLy === 'Chưa xử lý' && r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) return false;
      }

      // 9. Nhóm công tác
      if (filter.phanNhom !== 'all' && r.phanNhomCongTacHienTruong !== filter.phanNhom) return false;

      // 10. Month
      if (filter.month !== 'all' && String(r.month) !== filter.month) return false;

      // 11. Bất thường only
      if (filter.chiHienThiBatThuong) {
        const hasDefect = r.tinhTrang !== 'Hoạt động bình thường' || r.chiNiem === 'Không';
        if (!hasDefect) return false;
      }

      return true;
    });
  }, [records, filter]);

  // Statistics
  const stats: StatsSummary = useMemo(() => {
    return calculateStats(filteredRecords);
  }, [filteredRecords]);

  // Reset Filters
  const handleResetFilter = () => {
    setFilter({
      search: '',
      loaiDienKe: 'all',
      tiSoTI: 'all',
      tiSoTU: 'all',
      loaiDiemDoPhuLucV: 'all',
      loaiTramChiTiet: 'all',
      khuVuc: 'all',
      ketQuaXuLy: 'all',
      phanNhom: 'all',
      month: 'all',
      tinhTrang: 'all',
      chiHienThiBatThuong: false
    });
  };

  // Modified records queue
  const modifiedRecords = useMemo(() => {
    return records.filter(r => r.syncStatus === 'modified');
  }, [records]);

  // Existing groups list for dropdowns
  const existingGroups = useMemo(() => {
    return Array.from(new Set(records.map(r => r.phanNhomCongTacHienTruong).filter(Boolean)));
  }, [records]);

  // Save edited record
  const handleSaveRecord = async (updated: MeterRecord, syncImmediately: boolean) => {
    setRecords(prev => prev.map(r => r.id === updated.id ? updated : r));
    showToast(`Đã lưu thay đổi cho điểm đo ${updated.maKhachHang}!`, 'success');

    if (syncImmediately && syncConfig.webAppUrl) {
      try {
        const res = await syncRecordToGoogleSheet(syncConfig.webAppUrl, updated);
        if (res.success) {
          setRecords(prev => prev.map(r => r.id === updated.id ? { ...r, syncStatus: 'synced' } : r));
          showToast(`Đã đồng bộ lên Google Sheets thành công!`, 'success');
        } else {
          showToast(`Chưa thể đồng bộ lên Google Sheet: ${res.message}`, 'error');
        }
      } catch (err: any) {
        showToast(`Lỗi đồng bộ Apps Script: ${err.message}`, 'error');
      }
    }
  };

  // Batch update status
  const handleBatchUpdateStatus = (selectedIds: string[], newStatus: string) => {
    setRecords(prev => prev.map(r => {
      if (selectedIds.includes(r.id)) {
        return {
          ...r,
          ketQuaXuLy: newStatus,
          syncStatus: 'modified',
          lastEditedAt: new Date().toISOString()
        };
      }
      return r;
    }));
    showToast(`Đã cập nhật trạng thái "${newStatus}" cho ${selectedIds.length} điểm đo!`, 'success');
  };

  // Batch assign group
  const handleBatchAssignGroup = (selectedIds: string[], newGroup: string) => {
    setRecords(prev => prev.map(r => {
      if (selectedIds.includes(r.id)) {
        return {
          ...r,
          phanNhomCongTacHienTruong: newGroup,
          syncStatus: 'modified',
          lastEditedAt: new Date().toISOString()
        };
      }
      return r;
    }));
    showToast(`Đã phân công ${selectedIds.length} điểm đo cho ${newGroup}!`, 'success');
  };

  // Sync All Modified to Sheet
  const handleSyncAllModified = async () => {
    if (!syncConfig.webAppUrl) {
      showToast('Vui lòng cấu hình URL Google Apps Script Web App trước!', 'error');
      return;
    }

    let successCount = 0;
    for (const rec of modifiedRecords) {
      try {
        const res = await syncRecordToGoogleSheet(syncConfig.webAppUrl, rec);
        if (res.success) {
          successCount++;
          setRecords(prev => prev.map(r => r.id === rec.id ? { ...r, syncStatus: 'synced' } : r));
        }
      } catch (e) {}
    }

    showToast(`Đã đồng bộ ${successCount}/${modifiedRecords.length} điểm đo lên Google Sheet!`, 'success');
  };

  // In phiếu kiểm tra đơn lẻ
  const handlePrintSingle = (rec: MeterRecord) => {
    try {
      exportSingleMeterInspectionPDF(rec);
      showToast(`Đang tạo và tải về Phiếu kiểm tra: ${rec.maKhachHang}`, 'info');
    } catch (e) {
      console.error(e);
      showToast('Không thể tạo phiếu in PDF', 'error');
    }
  };

  // Import File handler
  const handleImportFile = async (file: File) => {
    try {
      showToast(`Đang phân tích tệp ${file.name}...`, 'info');
      let newRecords: MeterRecord[] = [];

      if (file.name.endsWith('.csv')) {
        const text = await file.text();
        newRecords = parseCSVToRecords(text);
      } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        newRecords = await parseExcelFileToRecords(file);
      }

      if (newRecords.length > 0) {
        setRecords(newRecords);
        showToast(`Đã nạp thành công ${newRecords.length} điểm đo từ tệp ${file.name}!`, 'success');
      } else {
        showToast('Không tìm thấy bản ghi hợp lệ trong tệp', 'error');
      }
    } catch (err: any) {
      console.error(err);
      showToast(`Lỗi đọc tệp: ${err.message}`, 'error');
    }
  };

  // Add new manual meter
  const handleAddMeter = (newRecord: MeterRecord) => {
    setRecords(prev => [newRecord, ...prev]);
    showToast(`Đã thêm mới điểm đo ${newRecord.maKhachHang}!`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-100/90 text-slate-800 flex flex-col font-sans antialiased selection:bg-blue-500 selection:text-white">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-60 px-4 py-3 rounded-xl shadow-xl flex items-center space-x-2 text-xs font-semibold animate-in slide-in-from-bottom-5 duration-200 ${
          toast.type === 'success' 
            ? 'bg-emerald-900 text-emerald-100 border border-emerald-700' 
            : toast.type === 'error' 
            ? 'bg-rose-900 text-rose-100 border border-rose-700' 
            : 'bg-slate-900 text-slate-100 border border-slate-700'
        }`}>
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 text-slate-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        totalCount={records.length}
        completedCount={stats.daKiemTra}
        completionRate={stats.tiLeHoanThanh}
        lastSyncTime={lastSyncTime}
        isSyncing={isSyncing}
        syncConfig={syncConfig}
        setSyncConfig={setSyncConfig}
        modifiedCount={modifiedRecords.length}
        onRefresh={() => fetchGoogleSheetData(false)}
        onOpenSyncModal={() => setIsSyncModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onImportFile={handleImportFile}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5">
        {/* Navigation Tabs & Add Meter Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          {/* Main Navigation Tabs */}
          <div className="flex items-center space-x-1 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
            <button
              onClick={() => setCurrentTab('dashboard')}
              id="tab-dashboard"
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                currentTab === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard Trực Quan</span>
            </button>

            <button
              onClick={() => setCurrentTab('table')}
              id="tab-table"
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                currentTab === 'table'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Table className="w-4 h-4" />
              <span>Bảng Dữ Liệu Chi Tiết</span>
              <span className="bg-slate-100 text-slate-700 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
                {records.length}
              </span>
            </button>

            <button
              onClick={() => setCurrentTab('kanban')}
              id="tab-kanban"
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                currentTab === 'kanban'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Kanban className="w-4 h-4" />
              <span>Bảng Kanban Tiến Độ</span>
            </button>

            <button
              onClick={() => setCurrentTab('schedule')}
              id="tab-schedule"
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                currentTab === 'schedule'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Lịch Phân Nhóm Tuần</span>
            </button>
          </div>

          {/* Action buttons on the right */}
          <div className="flex items-center space-x-2">
            {isAdmin && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                id="btn-add-meter"
                className="flex items-center space-x-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm Điểm Đo</span>
              </button>
            )}
          </div>
        </div>

        {/* Global KPI Stat Cards (always available and clickable to filter) */}
        <StatCards
          stats={stats}
          filter={filter}
          setFilter={setFilter}
        />

        {/* Multi-Dimensional Filter Bar */}
        <FilterBar
          records={records}
          filteredCount={filteredRecords.length}
          filter={filter}
          setFilter={setFilter}
          onResetFilter={handleResetFilter}
        />

        {/* Tab 1: Visual Dashboard View */}
        {currentTab === 'dashboard' && (
          <div>
            <DashboardCharts
              records={filteredRecords}
              stats={stats}
            />
            {/* Quick Preview Table below Dashboard */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800">
                  Dữ Liệu Điểm Đo Gần Đây Nhất
                </h3>
                <button
                  onClick={() => setCurrentTab('table')}
                  className="text-xs text-blue-600 hover:underline font-semibold"
                >
                  Xem toàn bộ {filteredRecords.length} điểm đo &rarr;
                </button>
              </div>
              <DataTable
                records={filteredRecords}
                onViewDetail={(r) => setDetailRecord(r)}
                onEditRecord={(r) => setEditRecord(r)}
                onPrintRecord={handlePrintSingle}
                onBatchUpdateStatus={handleBatchUpdateStatus}
                onBatchAssignGroup={handleBatchAssignGroup}
                isAdmin={isAdmin}
              />
            </div>
          </div>
        )}

        {/* Tab 2: Full Data Table View */}
        {currentTab === 'table' && (
          <DataTable
            records={filteredRecords}
            onViewDetail={(r) => setDetailRecord(r)}
            onEditRecord={(r) => setEditRecord(r)}
            onPrintRecord={handlePrintSingle}
            onBatchUpdateStatus={handleBatchUpdateStatus}
            onBatchAssignGroup={handleBatchAssignGroup}
            isAdmin={isAdmin}
          />
        )}

        {/* Tab 3: Kanban Board View */}
        {currentTab === 'kanban' && (
          <KanbanBoard
            records={filteredRecords}
            onViewDetail={(r) => setDetailRecord(r)}
            onEditRecord={(r) => setEditRecord(r)}
            onQuickChangeStatus={(id, status) => handleBatchUpdateStatus([id], status)}
            isAdmin={isAdmin}
          />
        )}

        {/* Tab 4: Weekly & Inspection Team Schedule Matrix */}
        {currentTab === 'schedule' && (
          <WeeklySchedule
            records={filteredRecords}
            onViewDetail={(r) => setDetailRecord(r)}
            onEditRecord={(r) => setEditRecord(r)}
            isAdmin={isAdmin}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            Hệ thống Quản lý Tiến độ Kiểm tra Công tơ & Chì niêm phong • Đơn vị Điện lực
          </div>
          <div className="flex items-center space-x-3 text-slate-400">
            <span>Dữ liệu đồng bộ Google Sheets</span>
            <span>•</span>
            <span>Phụ lục V & Báo cáo Định kỳ</span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {/* 1. Detail Inspection Modal */}
      <DetailModal
        record={detailRecord}
        onClose={() => setDetailRecord(null)}
        onEdit={(r) => setEditRecord(r)}
        onPrint={handlePrintSingle}
        isAdmin={isAdmin}
      />

      {/* 2. Admin Edit & Assign Modal */}
      <EditModal
        record={editRecord}
        onClose={() => setEditRecord(null)}
        onSave={handleSaveRecord}
        existingGroups={existingGroups}
      />

      {/* 3. Google Sheets 2-Way Sync Modal */}
      <SyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        syncConfig={syncConfig}
        setSyncConfig={setSyncConfig}
        modifiedRecords={modifiedRecords}
        onSyncAllModified={handleSyncAllModified}
        onRefreshFromSheet={() => fetchGoogleSheetData(false)}
      />

      {/* 4. Export Report Modal (Excel & PDF) */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        records={records}
        filteredRecords={filteredRecords}
        stats={stats}
      />

      {/* 5. Add Meter Modal */}
      <AddMeterModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddMeter}
        existingGroups={existingGroups}
      />
    </div>
  );
}

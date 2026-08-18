import React, { useRef } from 'react';
import { 
  Zap, 
  RefreshCw, 
  Download, 
  Upload, 
  ShieldCheck, 
  ShieldAlert, 
  LayoutDashboard, 
  Table, 
  Kanban, 
  Calendar, 
  FileSpreadsheet,
  PlusCircle
} from 'lucide-react';
import { SyncConfig, ViewTab } from '../types';

export interface NavbarProps {
  currentTab?: ViewTab;
  setCurrentTab?: (tab: ViewTab) => void;
  syncConfig?: SyncConfig;
  setSyncConfig?: React.Dispatch<React.SetStateAction<SyncConfig>>;
  isSyncing?: boolean;
  lastSyncTime?: string;
  onRefreshData?: () => void;
  onRefresh?: () => void;
  onOpenSyncModal: () => void;
  onOpenExportModal: () => void;
  onOpenUploadModal?: () => void;
  onImportFile?: (file: File) => void;
  onOpenAddModal?: () => void;
  isAdmin: boolean;
  setIsAdmin: (isAdmin: boolean) => void;
  modifiedCount?: number;
  totalCount?: number;
  completedCount?: number;
  completionRate?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab = 'dashboard',
  setCurrentTab,
  syncConfig,
  setSyncConfig,
  isSyncing = false,
  lastSyncTime,
  onRefreshData,
  onRefresh,
  onOpenSyncModal,
  onOpenExportModal,
  onOpenUploadModal,
  onImportFile,
  onOpenAddModal,
  isAdmin,
  setIsAdmin,
  modifiedCount = 0,
  totalCount,
  completedCount,
  completionRate
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const syncing = syncConfig?.isSyncing ?? isSyncing;
  const autoInterval = syncConfig?.autoSyncInterval ?? 30;

  const handleRefresh = () => {
    if (onRefresh) onRefresh();
    else if (onRefreshData) onRefreshData();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImportFile) {
      onImportFile(file);
    }
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleUploadClick = () => {
    if (onOpenUploadModal) {
      onOpenUploadModal();
    } else if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
      {/* Hidden File Input for Excel/CSV Import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".xlsx,.xls,.csv"
        className="hidden"
      />

      {/* Top Banner / Branding & Quick Controls */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-md flex items-center justify-center">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-300 fill-yellow-300" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] sm:text-xs font-bold tracking-wider uppercase px-1.5 py-0.5 bg-blue-900/80 text-blue-300 border border-blue-700/50 rounded">
                  EVN SYSTEM
                </span>
                <span className="text-[10px] sm:text-xs text-slate-400 font-mono hidden xs:inline">ĐIỆN LỰC VIỆT NAM</span>
              </div>
              <h1 className="text-sm sm:text-base md:text-lg font-bold text-slate-100 tracking-tight flex items-center gap-2">
                Quản Lý Kiểm Tra Công Tơ & Điểm Đo
              </h1>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5">
            {/* Live Sync Status Pill */}
            <button
              onClick={onOpenSyncModal}
              id="btn-sync-status"
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-blue-500/50 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition text-slate-200"
              title="Cấu hình đồng bộ Google Sheets 2 chiều"
            >
              <div className="relative flex items-center justify-center">
                <span className={`w-2 h-2 rounded-full ${syncing ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`}></span>
                <span className={`w-2 h-2 rounded-full absolute ${syncing ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
              </div>
              <span className="hidden md:inline">
                {syncing ? 'Đang đồng bộ...' : 'Google Sheets: Live'}
              </span>
              {modifiedCount > 0 && (
                <span className="bg-amber-500 text-slate-950 font-bold px-1.5 py-0.2 rounded-full text-[10px] ml-1 animate-pulse">
                  {modifiedCount} sửa đổi
                </span>
              )}
            </button>

            {/* Auto-Refresh Timer Selector */}
            {setSyncConfig && (
              <div className="hidden lg:flex items-center space-x-1.5 bg-slate-800/80 border border-slate-700 px-2 py-1 rounded-lg text-xs text-slate-300">
                <span className="text-slate-400">Tự động nạp:</span>
                <select
                  id="select-auto-sync"
                  value={autoInterval}
                  onChange={(e) => setSyncConfig(prev => ({ ...prev, autoSyncInterval: Number(e.target.value) }))}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded px-1.5 py-0.5 focus:outline-none focus:border-blue-500"
                >
                  <option value={0}>Tắt</option>
                  <option value={15}>15 giây</option>
                  <option value={30}>30 giây</option>
                  <option value={60}>1 phút</option>
                  <option value={300}>5 phút</option>
                </select>
              </div>
            )}

            {/* Manual Refresh Button */}
            <button
              onClick={handleRefresh}
              id="btn-refresh-data"
              disabled={syncing}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-50"
              title="Tải lại dữ liệu mới nhất từ Google Sheets"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-blue-400' : ''}`} />
              <span className="hidden sm:inline">Làm mới</span>
            </button>

            {/* Import Excel */}
            <button
              onClick={handleUploadClick}
              id="btn-upload-excel"
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-medium transition"
              title="Nhập file Excel (.xlsx / .csv)"
            >
              <Upload className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden md:inline">Nhập Excel</span>
            </button>

            {/* Add New Meter */}
            {isAdmin && onOpenAddModal && (
              <button
                onClick={onOpenAddModal}
                id="btn-add-meter-nav"
                className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Thêm Điểm Đo</span>
              </button>
            )}

            {/* Export Reports (Excel/PDF) */}
            <button
              onClick={onOpenExportModal}
              id="btn-export-reports"
              className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Xuất Báo Cáo</span>
            </button>

            {/* Admin Toggle */}
            <button
              onClick={() => setIsAdmin(!isAdmin)}
              id="btn-toggle-admin"
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                isAdmin 
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30' 
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
              title={isAdmin ? 'Chế độ Quản trị viên (Được chỉnh sửa & phân công)' : 'Chuyển sang quyền Quản trị'}
            >
              {isAdmin ? <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> : <ShieldAlert className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isAdmin ? 'Quản Trị Viên' : 'KTV Xem'}</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation if setCurrentTab is provided */}
        {setCurrentTab && (
          <div className="flex space-x-1 overflow-x-auto py-2 border-t border-slate-800/80 scrollbar-none text-xs sm:text-sm">
            <button
              onClick={() => setCurrentTab('dashboard')}
              id="tab-dashboard-nav"
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition ${
                currentTab === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard Trực Quan</span>
            </button>

            <button
              onClick={() => setCurrentTab('table')}
              id="tab-table-nav"
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition ${
                currentTab === 'table'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Table className="w-4 h-4" />
              <span>Danh Sách & Phân Công Điểm Đo</span>
              {totalCount !== undefined && (
                <span className="bg-slate-800 text-slate-300 text-[10px] px-1.5 py-0.2 rounded-full">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setCurrentTab('kanban')}
              id="tab-kanban-nav"
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition ${
                currentTab === 'kanban'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Kanban className="w-4 h-4" />
              <span>Bảng Trạng Thái (Kanban)</span>
            </button>

            <button
              onClick={() => setCurrentTab('schedule')}
              id="tab-schedule-nav"
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition ${
                currentTab === 'schedule'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Tiến Độ Theo Tuần & Nhóm</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};


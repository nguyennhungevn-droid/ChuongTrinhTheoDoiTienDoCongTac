import React, { useState, useMemo } from 'react';
import { 
  Eye, 
  Edit3, 
  Printer, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Image as ImageIcon, 
  ChevronLeft, 
  ChevronRight,
  ArrowUpDown,
  Phone,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  MoreHorizontal,
  ExternalLink
} from 'lucide-react';
import { MeterRecord } from '../types';

interface DataTableProps {
  records: MeterRecord[];
  onViewDetail: (record: MeterRecord) => void;
  onEditRecord: (record: MeterRecord) => void;
  onPrintRecord: (record: MeterRecord) => void;
  onBatchUpdateStatus: (selectedIds: string[], newStatus: string) => void;
  onBatchAssignGroup: (selectedIds: string[], newGroup: string) => void;
  isAdmin: boolean;
}

type SortField = 'stt' | 'maKhachHang' | 'tenKhachHang' | 'loaiDienKe' | 'tiSoTI' | 'loaiDiemDoPhuLucV' | 'ketQuaXuLy' | 'thoiGian';
type SortOrder = 'asc' | 'desc';

export const DataTable: React.FC<DataTableProps> = ({
  records,
  onViewDetail,
  onEditRecord,
  onPrintRecord,
  onBatchUpdateStatus,
  onBatchAssignGroup,
  isAdmin
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortField, setSortField] = useState<SortField>('stt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [batchGroupInput, setBatchGroupInput] = useState('');

  // Sorting
  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => {
      let valA: any = a[sortField] || '';
      let valB: any = b[sortField] || '';

      if (sortField === 'stt') {
        valA = Number(valA);
        valB = Number(valB);
      } else {
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [records, sortField, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(sortedRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedRecords.slice(start, start + pageSize);
  }, [sortedRecords, page, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedRecords.map(r => r.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      {/* Table Header Controls & Batch Actions */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-xs text-slate-700">
          <span className="font-bold text-slate-900">Danh Sách Công Tơ & Điểm Đo Hiện Trường</span>
          <span className="bg-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded-full text-[11px]">
            {records.length} kết quả
          </span>
        </div>

        {/* Batch Actions Bar (when selected) */}
        {selectedIds.length > 0 && isAdmin && (
          <div className="flex flex-wrap items-center gap-2 bg-blue-50 border border-blue-200 p-2 rounded-lg text-xs animate-in fade-in">
            <span className="font-semibold text-blue-900">
              Đã chọn {selectedIds.length} dòng:
            </span>

            <button
              onClick={() => onBatchUpdateStatus(selectedIds, 'Đã xử lý')}
              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium transition shadow-xs"
            >
              Đánh dấu Đã Xử Lý
            </button>

            <button
              onClick={() => onBatchUpdateStatus(selectedIds, 'Chưa xử lý')}
              className="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded font-medium transition shadow-xs"
            >
              Đánh dấu Tồn Đọng
            </button>

            <button
              onClick={() => setSelectedIds([])}
              className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded font-medium transition"
            >
              Bỏ chọn
            </button>
          </div>
        )}

        {/* Page Size Selector */}
        <div className="flex items-center space-x-2 text-xs text-slate-500 ml-auto">
          <span>Dòng trên trang:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="bg-white border border-slate-300 rounded px-2 py-1 text-slate-700 font-medium focus:outline-none focus:border-blue-500"
          >
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 select-none font-semibold">
              {isAdmin && (
                <th className="p-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={paginatedRecords.length > 0 && selectedIds.length === paginatedRecords.length}
                    onChange={handleSelectAll}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
              )}
              <th 
                className="p-3 cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('stt')}
              >
                <div className="flex items-center space-x-1">
                  <span>STT</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="p-3 cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('maKhachHang')}
              >
                <div className="flex items-center space-x-1">
                  <span>Mã & Tên Khách Hàng</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="p-3">Điểm Đo & Địa Chỉ</th>
              <th 
                className="p-3 cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('loaiDienKe')}
              >
                <div className="flex items-center space-x-1">
                  <span>Loại Điện Kế</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="p-3 cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('tiSoTI')}
              >
                <div className="flex items-center space-x-1">
                  <span>TI / TU / HSN</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="p-3 cursor-pointer hover:bg-slate-200/60 transition hidden md:table-cell"
                onClick={() => handleSort('loaiDiemDoPhuLucV')}
              >
                <div className="flex items-center space-x-1">
                  <span>Phụ Lục V</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="p-3">Tình Trạng & Chì Niêm</th>
              <th 
                className="p-3 cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('ketQuaXuLy')}
              >
                <div className="flex items-center space-x-1">
                  <span>Tiến Độ</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="p-3 hidden lg:table-cell">Nhóm Phụ Trách</th>
              <th className="p-3 text-center">Hình Ảnh</th>
              <th className="p-3 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {paginatedRecords.length === 0 ? (
              <tr>
                <td colSpan={11} className="p-8 text-center text-slate-400">
                  Không tìm thấy điểm đo nào phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
            ) : (
              paginatedRecords.map((r, index) => {
                const isSelected = selectedIds.includes(r.id);
                const isCompleted = r.ketQuaXuLy.toLowerCase().includes('đã xử lý');
                const hasDefect = r.tinhTrang !== 'Hoạt động bình thường' || r.chiNiem === 'Không';
                const hasPhoto = Boolean(r.linkHinhAnh || r.hinhAnh || r.linkHinhAnhSauXuLy);

                return (
                  <tr 
                    key={r.id} 
                    className={`hover:bg-blue-50/40 transition ${isSelected ? 'bg-blue-50/60' : index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}
                  >
                    {isAdmin && (
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(r.id)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                    )}

                    <td className="p-3 font-mono font-medium text-slate-500">
                      {r.stt}
                    </td>

                    <td className="p-3">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{r.tenKhachHang}</span>
                      </div>
                      <div className="flex items-center space-x-2 mt-0.5">
                        <span className="font-mono text-[11px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-semibold">
                          {r.maKhachHang}
                        </span>
                        {r.soDienThoai && (
                          <a 
                            href={`tel:${r.soDienThoai}`} 
                            className="text-slate-400 hover:text-blue-600 flex items-center text-[11px]"
                            title={`Gọi điện: ${r.soDienThoai}`}
                          >
                            <Phone className="w-3 h-3 mr-0.5" />
                            {r.soDienThoai}
                          </a>
                        )}
                      </div>
                    </td>

                    <td className="p-3 max-w-[200px]">
                      <div className="truncate font-medium text-slate-800" title={r.diaChiDiemDo}>
                        {r.diaChiDiemDo}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate" title={r.diaChiKhachHang}>
                        {r.khuVuc} • No: <span className="font-mono">{r.soNo}</span>
                      </div>
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                        r.loaiDienKe === 'Gian tiep' 
                          ? 'bg-purple-50 text-purple-700 border border-purple-200' 
                          : 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                      }`}>
                        {r.loaiDienKe === 'Gian tiep' ? 'Gián tiếp' : r.loaiDienKe === 'Truc tiep' ? 'Trực tiếp' : r.loaiDienKe}
                      </span>
                    </td>

                    <td className="p-3 whitespace-nowrap font-mono text-[11px]">
                      <div>TI: <strong className="text-slate-800">{r.tiSoTI}</strong></div>
                      <div className="text-slate-500">TU: {r.tiSoTU} • HSN: {r.hsn}</div>
                    </td>

                    <td className="p-3 hidden md:table-cell">
                      <span className="text-[11px] text-slate-700 block truncate max-w-[140px]" title={r.loaiDiemDoPhuLucV}>
                        {r.loaiDiemDoPhuLucV.replace('Nhóm ', 'N.')}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {r.loaiTramChiTiet || r.loaiTram}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="flex items-center space-x-1 mb-0.5">
                        {hasDefect ? (
                          <span className="inline-flex items-center text-rose-700 text-[11px] font-bold">
                            <AlertTriangle className="w-3 h-3 mr-1 text-rose-500 shrink-0" />
                            <span className="truncate max-w-[130px]" title={r.tinhTrang}>
                              {r.tinhTrang}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-emerald-700 text-[11px] font-medium">
                            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-500 shrink-0" />
                            Bình thường
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        Chì niêm: 
                        <span className={`font-semibold ${r.chiNiem === 'Có' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {r.chiNiem}
                        </span>
                      </div>
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        isCompleted 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {isCompleted ? '✓ Đã xử lý' : '⏳ Tồn đọng'}
                      </span>
                      {r.thoiGian && (
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {r.thoiGian.split(' ')[0]}
                        </div>
                      )}
                    </td>

                    <td className="p-3 hidden lg:table-cell max-w-[160px]">
                      <div className="text-[11px] font-medium text-slate-700 truncate" title={r.phanNhomCongTacHienTruong}>
                        {r.phanNhomCongTacHienTruong.split('(')[0]}
                      </div>
                      {r.nguoiCapNhat && (
                        <div className="text-[10px] text-slate-400">
                          KTV: {r.nguoiCapNhat}
                        </div>
                      )}
                    </td>

                    <td className="p-3 text-center">
                      {hasPhoto ? (
                        <button
                          onClick={() => onViewDetail(r)}
                          className="p-1 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 transition inline-flex items-center"
                          title="Xem ảnh hiện trường"
                        >
                          <ImageIcon className="w-4 h-4" />
                        </button>
                      ) : (
                        <span className="text-slate-300 text-[10px]">---</span>
                      )}
                    </td>

                    <td className="p-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1">
                        <button
                          onClick={() => onViewDetail(r)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {isAdmin && (
                          <button
                            onClick={() => onEditRecord(r)}
                            className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded transition"
                            title="Chỉnh sửa & phân công"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          onClick={() => onPrintRecord(r)}
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded transition"
                          title="In phiếu kiểm tra hiện trường"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div>
          Trang <strong className="text-slate-900">{page}</strong> trên <strong>{totalPages}</strong> (Hiển thị {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, records.length)} trong tổng số {records.length} điểm đo)
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Quick Page Jump Buttons */}
          <div className="flex space-x-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pNum = i + 1;
              if (totalPages > 5 && page > 3) {
                pNum = page - 3 + i;
                if (pNum > totalPages) pNum = totalPages - (4 - i);
              }
              return (
                <button
                  key={pNum}
                  onClick={() => setPage(pNum)}
                  className={`w-7 h-7 rounded font-medium transition ${
                    page === pNum 
                      ? 'bg-blue-600 text-white font-bold' 
                      : 'bg-white border border-slate-300 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {pNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

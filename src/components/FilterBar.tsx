import React, { useMemo } from 'react';
import { 
  Search, 
  Filter, 
  X, 
  RotateCcw, 
  CheckSquare, 
  ChevronDown,
  Calendar,
  Layers,
  MapPin,
  Users
} from 'lucide-react';
import { FilterState, MeterRecord } from '../types';

interface FilterBarProps {
  records: MeterRecord[];
  filteredCount: number;
  filter: FilterState;
  setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  onResetFilter: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  records,
  filteredCount,
  filter,
  setFilter,
  onResetFilter
}) => {
  // Extract unique filter options from real records
  const uniqueOptions = useMemo(() => {
    const loaiDK: string[] = Array.from(new Set(records.map(r => r.loaiDienKe).filter(Boolean)));
    loaiDK.sort();

    const tiSoTI: string[] = Array.from(new Set(records.map(r => r.tiSoTI).filter(Boolean)));
    tiSoTI.sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0));

    const tiSoTU: string[] = Array.from(new Set(records.map(r => r.tiSoTU).filter(Boolean)));
    tiSoTU.sort();

    const phuLucV: string[] = Array.from(new Set(records.map(r => r.loaiDiemDoPhuLucV).filter(Boolean)));
    phuLucV.sort();

    const loaiTramChiTiet: string[] = Array.from(new Set(records.map(r => r.loaiTramChiTiet).filter(Boolean)));
    loaiTramChiTiet.sort();

    const khuVuc: string[] = Array.from(new Set(records.map(r => r.khuVuc).filter(Boolean)));
    khuVuc.sort();

    const phanNhom: string[] = Array.from(new Set(records.map(r => r.phanNhomCongTacHienTruong).filter(Boolean)));
    phanNhom.sort();

    const months: number[] = Array.from(new Set(records.map(r => r.month).filter((m): m is number => typeof m === 'number')));
    months.sort((a, b) => a - b);

    return { loaiDK, tiSoTI, tiSoTU, phuLucV, loaiTramChiTiet, khuVuc, phanNhom, months };
  }, [records]);

  const hasActiveFilters = 
    filter.search !== '' ||
    filter.loaiDienKe !== 'all' ||
    filter.tiSoTI !== 'all' ||
    filter.tiSoTU !== 'all' ||
    filter.loaiDiemDoPhuLucV !== 'all' ||
    filter.loaiTramChiTiet !== 'all' ||
    filter.khuVuc !== 'all' ||
    filter.ketQuaXuLy !== 'all' ||
    filter.phanNhom !== 'all' ||
    filter.month !== 'all' ||
    filter.chiHienThiBatThuong;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm mb-6">
      {/* Top Search & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            id="input-filter-search"
            placeholder="Tìm theo Mã KH, Tên KH, Số No công tơ, Địa chỉ, Danh số, SĐT..."
            value={filter.search}
            onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
            className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
          />
          {filter.search && (
            <button 
              onClick={() => setFilter(prev => ({ ...prev, search: '' }))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Count & Reset Action */}
        <div className="flex items-center justify-between md:justify-end gap-3 text-xs">
          <div className="flex items-center space-x-2 text-slate-600 font-medium">
            <span className="inline-block w-2 h-2 rounded-full bg-blue-600"></span>
            <span>Hiển thị: <strong className="text-slate-900 font-bold">{filteredCount}</strong> / {records.length} điểm đo</span>
          </div>

          {hasActiveFilters && (
            <button
              onClick={onResetFilter}
              id="btn-reset-filters"
              className="flex items-center space-x-1 text-slate-500 hover:text-rose-600 font-medium px-2 py-1 rounded bg-slate-100 hover:bg-rose-50 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Xóa bộ lọc</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Selects Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-3 text-xs">
        {/* 1. Loại điện kế */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Loại điện kế
          </label>
          <select
            id="filter-loai-dien-ke"
            value={filter.loaiDienKe}
            onChange={(e) => setFilter(prev => ({ ...prev, loaiDienKe: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
          >
            <option value="all">Tất cả ({uniqueOptions.loaiDK.length})</option>
            {uniqueOptions.loaiDK.map(opt => (
              <option key={opt} value={opt}>{opt === 'Gian tiep' ? 'Gián tiếp' : opt === 'Truc tiep' ? 'Trực tiếp' : opt}</option>
            ))}
          </select>
        </div>

        {/* 2. Tỉ số TI */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Tỉ số TI (Biến dòng)
          </label>
          <select
            id="filter-ti-so-ti"
            value={filter.tiSoTI}
            onChange={(e) => setFilter(prev => ({ ...prev, tiSoTI: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
          >
            <option value="all">Tất cả ({uniqueOptions.tiSoTI.length})</option>
            {uniqueOptions.tiSoTI.map(opt => (
              <option key={opt} value={opt}>TI {opt}</option>
            ))}
          </select>
        </div>

        {/* 3. Tỉ số TU */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Tỉ số TU (Biến áp)
          </label>
          <select
            id="filter-ti-so-tu"
            value={filter.tiSoTU}
            onChange={(e) => setFilter(prev => ({ ...prev, tiSoTU: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
          >
            <option value="all">Tất cả ({uniqueOptions.tiSoTU.length})</option>
            {uniqueOptions.tiSoTU.map(opt => (
              <option key={opt} value={opt}>TU {opt}</option>
            ))}
          </select>
        </div>

        {/* 4. Phụ lục V */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Phụ Lục V
          </label>
          <select
            id="filter-phu-luc-v"
            value={filter.loaiDiemDoPhuLucV}
            onChange={(e) => setFilter(prev => ({ ...prev, loaiDiemDoPhuLucV: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500 font-medium truncate"
          >
            <option value="all">Tất cả ({uniqueOptions.phuLucV.length})</option>
            {uniqueOptions.phuLucV.map(opt => (
              <option key={opt} value={opt} title={opt}>
                {opt.length > 22 ? opt.substring(0, 22) + '...' : opt}
              </option>
            ))}
          </select>
        </div>

        {/* 5. Loại trạm */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Loại Trạm
          </label>
          <select
            id="filter-loai-tram"
            value={filter.loaiTramChiTiet}
            onChange={(e) => setFilter(prev => ({ ...prev, loaiTramChiTiet: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
          >
            <option value="all">Tất cả loại trạm</option>
            {uniqueOptions.loaiTramChiTiet.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>

        {/* 6. Nhóm công tác */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Nhóm Hiện Trường
          </label>
          <select
            id="filter-phan-nhom"
            value={filter.phanNhom}
            onChange={(e) => setFilter(prev => ({ ...prev, phanNhom: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500 font-medium truncate"
          >
            <option value="all">Tất cả nhóm ({uniqueOptions.phanNhom.length})</option>
            {uniqueOptions.phanNhom.map(opt => (
              <option key={opt} value={opt} title={opt}>
                {opt.split('(')[0] || opt}
              </option>
            ))}
          </select>
        </div>

        {/* 7. Tháng & Trạng thái */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Tháng báo cáo
          </label>
          <select
            id="filter-month"
            value={filter.month}
            onChange={(e) => setFilter(prev => ({ ...prev, month: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
          >
            <option value="all">Tất cả tháng</option>
            {uniqueOptions.months.map(m => (
              <option key={m} value={String(m)}>Tháng {m}/2026</option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Filter Tags / Status Filters */}
      <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-100 text-xs">
        <span className="text-slate-400 font-medium">Lọc nhanh tiến độ:</span>

        <button
          onClick={() => setFilter(prev => ({ ...prev, ketQuaXuLy: 'all' }))}
          className={`px-2.5 py-1 rounded-full font-medium transition ${
            filter.ketQuaXuLy === 'all'
              ? 'bg-slate-800 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Tất cả kết quả
        </button>

        <button
          onClick={() => setFilter(prev => ({ ...prev, ketQuaXuLy: 'Đã xử lý' }))}
          className={`px-2.5 py-1 rounded-full font-medium transition ${
            filter.ketQuaXuLy === 'Đã xử lý'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
          }`}
        >
          Đã xử lý xong
        </button>

        <button
          onClick={() => setFilter(prev => ({ ...prev, ketQuaXuLy: 'Chưa xử lý' }))}
          className={`px-2.5 py-1 rounded-full font-medium transition ${
            filter.ketQuaXuLy === 'Chưa xử lý'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
          }`}
        >
          Chưa kiểm tra / Tồn đọng
        </button>

        <button
          onClick={() => setFilter(prev => ({ ...prev, chiHienThiBatThuong: !prev.chiHienThiBatThuong }))}
          className={`px-2.5 py-1 rounded-full font-semibold transition ml-auto flex items-center space-x-1.5 ${
            filter.chiHienThiBatThuong
              ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-300'
              : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
          }`}
        >
          <span>⚠️ Chỉ hiện công tơ bất thường / vi phạm</span>
        </button>
      </div>
    </div>
  );
};

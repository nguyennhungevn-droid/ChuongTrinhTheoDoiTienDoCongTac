import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Layers
} from 'lucide-react';
import { StatsSummary } from '../types';

interface StatCardsProps {
  stats: StatsSummary;
}

export const StatCards: React.FC<StatCardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
      {/* 1. Tổng số công tơ quản lý */}
      <div 
        id="card-total-meters"
        className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Tổng Điểm Đo Quản Lý
          </span>
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <Layers className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {stats.tongSoQuanLy.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {stats.tongNhomCongTac} nhóm công tác
          </span>
        </div>
        <div className="mt-3 flex items-center text-xs text-slate-500">
          <span className="text-blue-600 font-medium mr-1">Toàn bộ hồ sơ trạm</span>
          <span>theo danh sách</span>
        </div>
      </div>

      {/* 2. Đã kiểm tra & hoàn thành */}
      <div 
        id="card-completed-meters"
        className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Đã Kiểm Tra Hoàn Thành
          </span>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
            {stats.daKiemTra.toLocaleString()}
          </span>
          <span className="text-sm font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
            {stats.tiLeHoanThanh}%
          </span>
        </div>
        {/* Progress Bar */}
        <div className="mt-3 w-full bg-emerald-100 rounded-full h-2 overflow-hidden">
          <div 
            className="bg-emerald-500 h-2 rounded-full transition-all duration-700" 
            style={{ width: `${stats.tiLeHoanThanh}%` }}
          ></div>
        </div>
      </div>

      {/* 3. Đang xử lý / Chưa kiểm tra */}
      <div 
        id="card-pending-meters"
        className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Tồn Đọng / Chưa Kiểm Tra
          </span>
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">
            {stats.chuaKiemTra.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {stats.dangXuLy > 0 ? `+${stats.dangXuLy} đang đề xuất` : 'Cần phân công'}
          </span>
        </div>
        <div className="mt-3 flex items-center text-xs text-amber-700">
          <span>Chiếm {((stats.chuaKiemTra / (stats.tongSoQuanLy || 1)) * 100).toFixed(1)}% khối lượng</span>
        </div>
      </div>

      {/* 4. Phát hiện bất thường / Chì niêm */}
      <div 
        id="card-abnormal-meters"
        className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-700">
            Phát Hiện Bất Thường
          </span>
          <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-extrabold text-rose-600">
            {stats.batThuongCount.toLocaleString()}
          </span>
          <span className="text-xs font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
            {((stats.batThuongCount / (stats.tongSoQuanLy || 1)) * 100).toFixed(1)}%
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>{stats.dienKeMoDen} mờ đen • {stats.dienKeQuaHan} quá hạn</span>
          <span className="text-slate-400 text-[11px]">
            {stats.khongChiNiem} không chì
          </span>
        </div>
      </div>
    </div>
  );
};

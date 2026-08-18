import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Layers, 
  User, 
  Phone, 
  Eye, 
  Edit3,
  Calendar
} from 'lucide-react';
import { MeterRecord } from '../types';

interface KanbanBoardProps {
  records: MeterRecord[];
  onViewDetail: (record: MeterRecord) => void;
  onEditRecord: (record: MeterRecord) => void;
  onQuickChangeStatus: (recordId: string, newStatus: string) => void;
  isAdmin: boolean;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  records,
  onViewDetail,
  onEditRecord,
  onQuickChangeStatus,
  isAdmin
}) => {
  const columns = [
    {
      id: 'pending',
      title: 'Chưa Kiểm Tra / Tồn Đọng',
      color: 'border-amber-500 bg-amber-50/40 text-amber-900',
      badgeColor: 'bg-amber-100 text-amber-800',
      icon: Clock,
      items: records.filter(r => !r.ketQuaXuLy.toLowerCase().includes('đã xử lý') && !r.ketQuaXuLy.toLowerCase().includes('đề xuất') && r.tinhTrang === 'Hoạt động bình thường')
    },
    {
      id: 'in_progress',
      title: 'Đang Kiểm Tra / Đề Xuất',
      color: 'border-blue-500 bg-blue-50/40 text-blue-900',
      badgeColor: 'bg-blue-100 text-blue-800',
      icon: Layers,
      items: records.filter(r => r.ketQuaXuLy.toLowerCase().includes('đề xuất') || r.ketQuaXuLy.toLowerCase().includes('đang'))
    },
    {
      id: 'completed',
      title: 'Đã Hoàn Thành Xử Lý',
      color: 'border-emerald-500 bg-emerald-50/40 text-emerald-900',
      badgeColor: 'bg-emerald-100 text-emerald-800',
      icon: CheckCircle2,
      items: records.filter(r => r.ketQuaXuLy.toLowerCase().includes('đã xử lý') && r.tinhTrang === 'Hoạt động bình thường' && r.chiNiem === 'Có')
    },
    {
      id: 'abnormal',
      title: 'Bất Thường / Cần Lập Biên Bản',
      color: 'border-rose-500 bg-rose-50/40 text-rose-900',
      badgeColor: 'bg-rose-100 text-rose-800',
      icon: AlertTriangle,
      items: records.filter(r => r.tinhTrang !== 'Hoạt động bình thường' || r.chiNiem === 'Không')
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {columns.map(col => {
        const IconComponent = col.icon;
        return (
          <div 
            key={col.id}
            className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[75vh]"
          >
            {/* Column Header */}
            <div className={`p-3 border-b border-slate-200 rounded-t-xl flex items-center justify-between ${col.color}`}>
              <div className="flex items-center space-x-2">
                <IconComponent className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-tight">{col.title}</h3>
              </div>
              <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${col.badgeColor}`}>
                {col.items.length}
              </span>
            </div>

            {/* Column Cards List */}
            <div className="p-3 space-y-3 overflow-y-auto flex-1 bg-slate-50/50">
              {col.items.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  Không có điểm đo ở trạng thái này
                </div>
              ) : (
                col.items.slice(0, 50).map(r => (
                  <div
                    key={r.id}
                    className="bg-white rounded-lg border border-slate-200 p-3 shadow-xs hover:shadow-md transition text-xs relative group"
                  >
                    <div className="flex items-start justify-between gap-1 mb-1.5">
                      <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                        {r.maKhachHang}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 font-mono">
                        TI: {r.tiSoTI}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 line-clamp-1" title={r.tenKhachHang}>
                      {r.tenKhachHang}
                    </h4>

                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5" title={r.diaChiDiemDo}>
                      {r.diaChiDiemDo}
                    </p>

                    {r.tinhTrang !== 'Hoạt động bình thường' && (
                      <div className="mt-2 p-1.5 bg-rose-50 border border-rose-100 text-rose-700 rounded text-[10px] font-medium flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span className="truncate">{r.tinhTrang}</span>
                      </div>
                    )}

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="truncate max-w-[120px]" title={r.phanNhomCongTacHienTruong}>
                        {r.phanNhomCongTacHienTruong.split('(')[0]}
                      </span>
                      
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => onViewDetail(r)}
                          className="p-1 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {isAdmin && (
                          <button
                            onClick={() => onEditRecord(r)}
                            className="p-1 hover:text-amber-600 hover:bg-amber-50 rounded"
                            title="Phân công / Sửa"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

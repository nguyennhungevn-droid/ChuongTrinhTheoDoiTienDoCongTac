import React, { useMemo, useState } from 'react';
import { 
  Calendar, 
  Users, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  Eye, 
  Filter,
  ChevronRight
} from 'lucide-react';
import { MeterRecord } from '../types';

interface WeeklyScheduleProps {
  records: MeterRecord[];
  onViewDetail: (record: MeterRecord) => void;
  onEditRecord: (record: MeterRecord) => void;
  isAdmin: boolean;
}

export const WeeklySchedule: React.FC<WeeklyScheduleProps> = ({
  records,
  onViewDetail,
  onEditRecord,
  isAdmin
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  // Group records by inspection group & date window
  const scheduleGroups = useMemo(() => {
    const map: Record<string, {
      name: string;
      title: string;
      dateRange: string;
      members: string;
      total: number;
      completed: number;
      pending: number;
      records: MeterRecord[];
    }> = {};

    records.forEach(r => {
      const fullGroup = r.phanNhomCongTacHienTruong || 'Chưa phân nhóm';
      if (!map[fullGroup]) {
        // Extract title, dateRange
        let title = fullGroup;
        let dateRange = 'Toàn kỳ';
        const match = fullGroup.match(/\((.*?)\)/);
        if (match) {
          dateRange = match[1];
          title = fullGroup.replace(/\(.*?\)/, '').trim();
        }

        map[fullGroup] = {
          name: fullGroup,
          title,
          dateRange,
          members: title.split(':')[1] || 'KTV Đội',
          total: 0,
          completed: 0,
          pending: 0,
          records: []
        };
      }

      map[fullGroup].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        map[fullGroup].completed += 1;
      } else {
        map[fullGroup].pending += 1;
      }
      map[fullGroup].records.push(r);
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [records]);

  const activeGroupData = useMemo(() => {
    if (selectedGroup === 'all') return null;
    return scheduleGroups.find(g => g.name === selectedGroup);
  }, [scheduleGroups, selectedGroup]);

  return (
    <div className="space-y-6 mb-8">
      {/* Header & Group Overview Cards */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Tiến Độ Phân Công Theo Nhóm & Tuần Công Tác
              </h2>
              <p className="text-xs text-slate-500">
                Theo dõi tải công việc và tỷ lệ hoàn thành của các nhóm kỹ thuật viên
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-500 font-medium">Lọc nhóm:</span>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-medium"
            >
              <option value="all">Tất cả các nhóm ({scheduleGroups.length})</option>
              {scheduleGroups.map(g => (
                <option key={g.name} value={g.name}>{g.title} - {g.dateRange}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Groups Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scheduleGroups.map(group => {
            const completionRate = Number(((group.completed / (group.total || 1)) * 100).toFixed(1));
            const isSelected = selectedGroup === group.name;

            return (
              <div
                key={group.name}
                onClick={() => setSelectedGroup(isSelected ? 'all' : group.name)}
                className={`p-4 rounded-xl border transition cursor-pointer relative ${
                  isSelected 
                    ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/20' 
                    : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                      {group.dateRange}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm mt-1.5 line-clamp-1" title={group.title}>
                      {group.title}
                    </h3>
                  </div>
                  <span className="font-bold text-sm text-slate-800">
                    {completionRate}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden my-2.5">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      completionRate >= 90 ? 'bg-emerald-500' : 'bg-blue-600'
                    }`} 
                    style={{ width: `${completionRate}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 mt-2">
                  <span className="flex items-center text-emerald-700 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Đã xong: {group.completed}
                  </span>
                  <span className="flex items-center text-amber-700 font-semibold">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    Tồn: {group.pending}
                  </span>
                  <span className="text-slate-400 font-medium">
                    Tổng: {group.total}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail Table of Selected Group */}
      {activeGroupData && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm animate-in fade-in">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <span className="text-xs font-semibold text-blue-600 uppercase">Danh Sách Công Tác Chi Tiết</span>
              <h3 className="text-base font-bold text-slate-900">{activeGroupData.name}</h3>
            </div>
            <button
              onClick={() => setSelectedGroup('all')}
              className="text-xs text-slate-500 hover:text-slate-800 font-medium px-2 py-1 bg-slate-100 rounded"
            >
              Xem tất cả nhóm
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                  <th className="p-2.5">STT</th>
                  <th className="p-2.5">Mã & Tên Khách Hàng</th>
                  <th className="p-2.5">Địa Chỉ Điểm Đo</th>
                  <th className="p-2.5">Số No / TI</th>
                  <th className="p-2.5">Tình Trạng</th>
                  <th className="p-2.5">Tiến Độ</th>
                  <th className="p-2.5 text-right">Xem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {activeGroupData.records.map((r, i) => (
                  <tr key={r.id} className="hover:bg-slate-50/80">
                    <td className="p-2.5 font-mono text-slate-500">{i + 1}</td>
                    <td className="p-2.5">
                      <div className="font-bold">{r.tenKhachHang}</div>
                      <div className="font-mono text-[11px] text-slate-500">{r.maKhachHang}</div>
                    </td>
                    <td className="p-2.5 max-w-[200px] truncate" title={r.diaChiDiemDo}>{r.diaChiDiemDo}</td>
                    <td className="p-2.5 font-mono">
                      <div>{r.soNo}</div>
                      <div className="text-[11px] text-slate-400">TI: {r.tiSoTI}</div>
                    </td>
                    <td className="p-2.5">
                      <span className={`text-[11px] font-medium ${
                        r.tinhTrang === 'Hoạt động bình thường' ? 'text-emerald-700' : 'text-rose-700'
                      }`}>
                        {r.tinhTrang}
                      </span>
                    </td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.ketQuaXuLy.toLowerCase().includes('đã xử lý') 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {r.ketQuaXuLy}
                      </span>
                    </td>
                    <td className="p-2.5 text-right">
                      <button
                        onClick={() => onViewDetail(r)}
                        className="p-1 hover:text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

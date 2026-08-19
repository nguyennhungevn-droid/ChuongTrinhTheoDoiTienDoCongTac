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
  RotateCcw, 
  Search, 
  ChevronRight, 
  UserCheck, 
  CalendarDays, 
  AlertTriangle, 
  TrendingUp,
  Layers,
  Edit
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
  // Filter States dedicated to Field Assignment & Inspection Teams
  const [timeViewMode, setTimeViewMode] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [selectedWeek, setSelectedWeek] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedTeam, setSelectedTeam] = useState<string>('all');
  const [selectedPersonnel, setSelectedPersonnel] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'completed' | 'pending' | 'defect'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGroupCard, setSelectedGroupCard] = useState<string | null>(null);

  // 1. Extract All Unique Metadata Lists from master records
  const { weekOptions, monthOptions, yearOptions, teamOptions, personnelOptions } = useMemo(() => {
    const weeksSet = new Set<string>();
    const monthsSet = new Set<number>();
    const yearsSet = new Set<number>();
    const teamsSet = new Set<string>();
    const personnelSet = new Set<string>();

    records.forEach(r => {
      // Parse team & personnel & date window from phanNhomCongTacHienTruong
      const rawGroup = (r.phanNhomCongTacHienTruong || 'Chưa phân nhóm').trim();
      
      // Match week date window: e.g. (02/06-06/06) or (12-22/08/2026)
      const match = rawGroup.match(/\((.*?)\)/);
      if (match && match[1]) {
        weeksSet.add(match[1].trim());
      }

      // Team name: e.g. "Nhóm 1", "Nhóm 2"
      const teamPart = rawGroup.split(':')[0].trim();
      if (teamPart) {
        teamsSet.add(teamPart);
      }

      // Personnel: e.g. "Dũng-Hiệp", "Huy-Hiếu", "Hải-Phong"
      if (rawGroup.includes(':')) {
        const afterColon = rawGroup.split(':')[1] || '';
        const personPart = afterColon.replace(/\(.*?\)/, '').trim();
        if (personPart) {
          personnelSet.add(personPart);
        }
      }

      // Month
      if (r.month) monthsSet.add(r.month);
      // Year
      if (r.nam) yearsSet.add(r.nam);
    });

    return {
      weekOptions: Array.from(weeksSet).sort(),
      monthOptions: Array.from(monthsSet).sort((a, b) => a - b),
      yearOptions: Array.from(yearsSet).sort((a, b) => b - a),
      teamOptions: Array.from(teamsSet).sort(),
      personnelOptions: Array.from(personnelSet).sort()
    };
  }, [records]);

  // 2. Filter records based on assignment criteria
  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const rawGroup = (r.phanNhomCongTacHienTruong || 'Chưa phân nhóm').trim();
      const match = rawGroup.match(/\((.*?)\)/);
      const dateRange = match ? match[1].trim() : '';
      const teamPart = rawGroup.split(':')[0].trim();
      const afterColon = rawGroup.includes(':') ? rawGroup.split(':')[1] : '';
      const personPart = afterColon.replace(/\(.*?\)/, '').trim();

      // Filter by Week
      if (selectedWeek !== 'all' && dateRange !== selectedWeek) {
        return false;
      }

      // Filter by Month
      if (selectedMonth !== 'all' && String(r.month) !== selectedMonth) {
        return false;
      }

      // Filter by Year
      if (selectedYear !== 'all' && String(r.nam) !== selectedYear) {
        return false;
      }

      // Filter by Team
      if (selectedTeam !== 'all' && teamPart !== selectedTeam) {
        return false;
      }

      // Filter by Personnel
      if (selectedPersonnel !== 'all' && personPart !== selectedPersonnel) {
        return false;
      }

      // Filter by Status
      if (selectedStatus === 'completed' && !r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        return false;
      }
      if (selectedStatus === 'pending' && r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        return false;
      }
      if (selectedStatus === 'defect') {
        const hasDefect = r.tinhTrang !== 'Hoạt động bình thường' || r.chiNiem === 'Không';
        if (!hasDefect) return false;
      }

      // Filter by Selected Group Card (Click on summary card)
      if (selectedGroupCard && rawGroup !== selectedGroupCard) {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchSearch =
          r.maKhachHang.toLowerCase().includes(q) ||
          r.tenKhachHang.toLowerCase().includes(q) ||
          r.diaChiDiemDo.toLowerCase().includes(q) ||
          r.soNo.toLowerCase().includes(q) ||
          rawGroup.toLowerCase().includes(q);
        if (!matchSearch) return false;
      }

      return true;
    });
  }, [
    records,
    selectedWeek,
    selectedMonth,
    selectedYear,
    selectedTeam,
    selectedPersonnel,
    selectedStatus,
    selectedGroupCard,
    searchQuery
  ]);

  // 3. Group summary statistics by Field Inspection Team & Personnel
  const teamAssignmentSummary = useMemo(() => {
    const map: Record<string, {
      id: string;
      fullName: string;
      teamName: string;
      personnel: string;
      dateRange: string;
      total: number;
      completed: number;
      pending: number;
      defectCount: number;
      records: MeterRecord[];
    }> = {};

    filteredRecords.forEach(r => {
      const raw = (r.phanNhomCongTacHienTruong || 'Chưa phân nhóm').trim();
      if (!map[raw]) {
        let teamName = raw;
        let personnel = 'Kỹ thuật viên';
        let dateRange = 'Toàn kỳ';

        const match = raw.match(/\((.*?)\)/);
        if (match) {
          dateRange = match[1].trim();
        }

        if (raw.includes(':')) {
          teamName = raw.split(':')[0].trim();
          const afterColon = raw.split(':')[1] || '';
          personnel = afterColon.replace(/\(.*?\)/, '').trim();
        }

        map[raw] = {
          id: raw,
          fullName: raw,
          teamName,
          personnel,
          dateRange,
          total: 0,
          completed: 0,
          pending: 0,
          defectCount: 0,
          records: []
        };
      }

      map[raw].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        map[raw].completed += 1;
      } else {
        map[raw].pending += 1;
      }
      if (r.tinhTrang !== 'Hoạt động bình thường' || r.chiNiem === 'Không') {
        map[raw].defectCount += 1;
      }
      map[raw].records.push(r);
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filteredRecords]);

  // Overall totals for filtered set
  const totalAssigned = filteredRecords.length;
  const totalCompleted = filteredRecords.filter(r => r.ketQuaXuLy.toLowerCase().includes('đã xử lý')).length;
  const totalPending = totalAssigned - totalCompleted;
  const completionRate = totalAssigned > 0 ? Number(((totalCompleted / totalAssigned) * 100).toFixed(1)) : 0;
  const totalDefects = filteredRecords.filter(r => r.tinhTrang !== 'Hoạt động bình thường' || r.chiNiem === 'Không').length;

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedWeek('all');
    setSelectedMonth('all');
    setSelectedYear('all');
    setSelectedTeam('all');
    setSelectedPersonnel('all');
    setSelectedStatus('all');
    setSearchQuery('');
    setSelectedGroupCard(null);
    setTimeViewMode('all');
  };

  const hasActiveFilter = 
    selectedWeek !== 'all' || 
    selectedMonth !== 'all' || 
    selectedYear !== 'all' || 
    selectedTeam !== 'all' || 
    selectedPersonnel !== 'all' || 
    selectedStatus !== 'all' || 
    selectedGroupCard !== null || 
    searchQuery !== '';

  return (
    <div className="space-y-5 mb-8">
      {/* 1. DEDICATED FIELD ASSIGNMENT FILTER PANEL */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        {/* Header and Time Mode Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Tiêu Chí Lọc Phân Nhóm Công Tác Hiện Trường
              </h2>
              <p className="text-xs text-slate-500">
                Theo dõi ngày phân công, nhân sự được giao việc và khối lượng đi theo Tuần, Tháng, Năm
              </p>
            </div>
          </div>

          {/* Quick Time View Toggle */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start sm:self-auto">
            <button
              onClick={() => { setTimeViewMode('all'); setSelectedWeek('all'); setSelectedMonth('all'); setSelectedYear('all'); }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                timeViewMode === 'all' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất Cả
            </button>
            <button
              onClick={() => { setTimeViewMode('week'); }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                timeViewMode === 'week' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Theo Tuần
            </button>
            <button
              onClick={() => { setTimeViewMode('month'); }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                timeViewMode === 'month' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Theo Tháng
            </button>
            <button
              onClick={() => { setTimeViewMode('year'); }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                timeViewMode === 'year' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Theo Năm
            </button>
          </div>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3.5">
          {/* Criterion 1: Ngày phân công / Tuần công tác */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
              🗓️ Ngày / Tuần Phân Công
            </label>
            <select
              value={selectedWeek}
              onChange={(e) => { setSelectedWeek(e.target.value); setSelectedGroupCard(null); }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition"
            >
              <option value="all">Tất cả các tuần / đợt ({weekOptions.length})</option>
              {weekOptions.map(w => (
                <option key={w} value={w}>Đợt: {w}</option>
              ))}
            </select>
          </div>

          {/* Criterion 2: Phân Nhóm Công Tác Hiện Trường */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
              👥 Phân Nhóm Hiện Trường
            </label>
            <select
              value={selectedTeam}
              onChange={(e) => { setSelectedTeam(e.target.value); setSelectedGroupCard(null); }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition"
            >
              <option value="all">Tất cả nhóm hiện trường ({teamOptions.length})</option>
              {teamOptions.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Criterion 3: Ai Được Phân Công (Nhân sự / KTV) */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
              👤 Nhân Sự Được Phân Công
            </label>
            <select
              value={selectedPersonnel}
              onChange={(e) => { setSelectedPersonnel(e.target.value); setSelectedGroupCard(null); }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition"
            >
              <option value="all">Tất cả nhân sự KTV ({personnelOptions.length})</option>
              {personnelOptions.map(p => (
                <option key={p} value={p}>KTV: {p}</option>
              ))}
            </select>
          </div>

          {/* Criterion 4: Tháng & Năm Phân Công */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Tháng
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => { setSelectedMonth(e.target.value); setSelectedGroupCard(null); }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2 py-2 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition"
              >
                <option value="all">Tất cả</option>
                {monthOptions.map(m => (
                  <option key={m} value={String(m)}>Tháng {m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Năm
              </label>
              <select
                value={selectedYear}
                onChange={(e) => { setSelectedYear(e.target.value); setSelectedGroupCard(null); }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2 py-2 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition"
              >
                <option value="all">Tất cả</option>
                {yearOptions.map(y => (
                  <option key={y} value={String(y)}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Secondary Row: Quick Search, Status Filter & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-slate-100">
          {/* Quick Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo Mã KH, Tên KH, Địa chỉ, hoặc Tên KTV..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition"
            />
          </div>

          {/* Quick Status Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 font-medium text-[11px] mr-1">Tiến độ:</span>
            <button
              onClick={() => setSelectedStatus('all')}
              className={`px-2.5 py-1 rounded-md font-semibold transition ${
                selectedStatus === 'all'
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tất cả ({totalAssigned})
            </button>
            <button
              onClick={() => setSelectedStatus('completed')}
              className={`px-2.5 py-1 rounded-md font-semibold transition ${
                selectedStatus === 'completed'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              Đã xong ({totalCompleted})
            </button>
            <button
              onClick={() => setSelectedStatus('pending')}
              className={`px-2.5 py-1 rounded-md font-semibold transition ${
                selectedStatus === 'pending'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              Tồn đọng ({totalPending})
            </button>
            <button
              onClick={() => setSelectedStatus('defect')}
              className={`px-2.5 py-1 rounded-md font-semibold transition ${
                selectedStatus === 'defect'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
              }`}
            >
              Bất thường ({totalDefects})
            </button>

            {hasActiveFilter && (
              <button
                onClick={handleResetFilters}
                className="flex items-center space-x-1 px-2.5 py-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition font-medium text-xs ml-1"
                title="Xóa toàn bộ bộ lọc"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. SUMMARY WORKLOAD METRICS (SỐ LƯỢNG ĐI THEO KỲ PHÂN CÔNG ĐÃ CHỌN) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Khối Lượng Giao Đi</span>
            <CalendarDays className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {totalAssigned.toLocaleString()} <span className="text-xs font-normal text-slate-500">điểm đo</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 truncate">
            {teamAssignmentSummary.length} nhóm & nhân sự nhận việc
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-emerald-700 text-xs font-semibold uppercase">
            <span>Đã Kiểm Tra Xong</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600">
            {totalCompleted.toLocaleString()} <span className="text-xs font-normal text-emerald-700">({completionRate}%)</span>
          </div>
          <div className="mt-1 w-full bg-emerald-100 rounded-full h-1.5 overflow-hidden">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${completionRate}%` }}></div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-amber-700 text-xs font-semibold uppercase">
            <span>Tồn Đọng Cần Đi</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-amber-600">
            {totalPending.toLocaleString()} <span className="text-xs font-normal text-amber-700">điểm đo</span>
          </div>
          <div className="mt-1 text-[11px] text-amber-700 font-medium">
            {totalAssigned > 0 ? `${((totalPending / totalAssigned) * 100).toFixed(1)}% khối lượng` : '0%'}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-rose-700 text-xs font-semibold uppercase">
            <span>Sự Cố / Bất Thường</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-rose-600">
            {totalDefects.toLocaleString()} <span className="text-xs font-normal text-rose-700">điểm đo</span>
          </div>
          <div className="mt-1 text-[11px] text-rose-700 font-medium">
            Cần lập biên bản & xử lý kỹ thuật
          </div>
        </div>
      </div>

      {/* 3. ASSIGNMENT CARDS: WHO IS ASSIGNED, WHEN & QUANTITY */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-800">
              Chi Tiết Phân Công: Nhân Sự Phụ Trách & Khối Lượng Đi Theo Đợt
            </h3>
          </div>
          {selectedGroupCard && (
            <button
              onClick={() => setSelectedGroupCard(null)}
              className="text-xs text-blue-600 font-semibold hover:underline"
            >
              Hiển thị toàn bộ nhóm
            </button>
          )}
        </div>

        {teamAssignmentSummary.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            Không tìm thấy phân nhóm hoặc nhân sự nào phù hợp với bộ lọc đã chọn.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {teamAssignmentSummary.map(item => {
              const rate = Number(((item.completed / (item.total || 1)) * 100).toFixed(1));
              const isSelected = selectedGroupCard === item.fullName;

              return (
                <div
                  key={item.fullName}
                  onClick={() => setSelectedGroupCard(isSelected ? null : item.fullName)}
                  className={`p-4 rounded-xl border transition cursor-pointer relative ${
                    isSelected
                      ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/20'
                      : 'border-slate-200 bg-slate-50/40 hover:bg-white hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center space-x-1.5 mb-1">
                        <span className="text-[11px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                          {item.teamName}
                        </span>
                        <span className="text-[11px] font-medium text-slate-600 bg-slate-200/80 px-2 py-0.5 rounded-full">
                          📅 {item.dateRange}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-slate-900 line-clamp-1" title={item.personnel}>
                        👤 KTV: {item.personnel}
                      </h4>
                    </div>
                    <span className="text-sm font-extrabold text-slate-800 shrink-0">
                      {rate}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden my-2.5">
                    <div 
                      className={`h-2 rounded-full transition-all duration-500 ${
                        rate >= 90 ? 'bg-emerald-500' : 'bg-blue-600'
                      }`} 
                      style={{ width: `${rate}%` }}
                    ></div>
                  </div>

                  {/* Workload Breakdown */}
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                    <span className="text-slate-600">
                      Được giao: <strong className="text-slate-900 font-bold">{item.total}</strong> điểm
                    </span>
                    <div className="flex items-center space-x-2.5">
                      <span className="text-emerald-700 font-bold">
                        ✓ {item.completed}
                      </span>
                      <span className="text-amber-700 font-bold">
                        ⏳ {item.pending}
                      </span>
                      {item.defectCount > 0 && (
                        <span className="text-rose-700 font-bold" title="Có điểm đo bất thường">
                          ⚠️ {item.defectCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. DETAILED LIST OF ASSIGNED INSPECTION POINTS */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Danh Sách Điểm Đo Phân Công Chi Tiết ({filteredRecords.length} điểm đo)
            </h3>
            <p className="text-xs text-slate-500">
              {selectedGroupCard ? `Đang lọc riêng cho: ${selectedGroupCard}` : 'Toàn bộ danh sách điểm đo theo các tiêu chí đã chọn'}
            </p>
          </div>
          {selectedGroupCard && (
            <button
              onClick={() => setSelectedGroupCard(null)}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-2.5 py-1.5 rounded-lg transition"
            >
              Bỏ lọc nhóm này
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                <th className="p-2.5">STT</th>
                <th className="p-2.5">Mã & Tên Khách Hàng</th>
                <th className="p-2.5">Địa Chỉ Điểm Đo</th>
                <th className="p-2.5">Phân Nhóm & KTV Phụ Trách</th>
                <th className="p-2.5">Số No / TI</th>
                <th className="p-2.5">Tình Trạng</th>
                <th className="p-2.5">Tiến Độ</th>
                <th className="p-2.5 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {filteredRecords.slice(0, 100).map((r, i) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-2.5 font-mono text-slate-500">{i + 1}</td>
                  <td className="p-2.5">
                    <div className="font-bold text-slate-900">{r.tenKhachHang}</div>
                    <div className="font-mono text-[11px] text-slate-500">{r.maKhachHang}</div>
                  </td>
                  <td className="p-2.5 max-w-[220px] truncate" title={r.diaChiDiemDo}>
                    {r.diaChiDiemDo}
                  </td>
                  <td className="p-2.5">
                    <div className="font-semibold text-blue-900">
                      {r.phanNhomCongTacHienTruong || 'Chưa phân nhóm'}
                    </div>
                  </td>
                  <td className="p-2.5 font-mono">
                    <div>{r.soNo}</div>
                    <div className="text-[11px] text-slate-400">TI: {r.tiSoTI}</div>
                  </td>
                  <td className="p-2.5">
                    <span className={`text-[11px] font-medium ${
                      r.tinhTrang === 'Hoạt động bình thường' ? 'text-emerald-700' : 'text-rose-700 font-semibold'
                    }`}>
                      {r.tinhTrang}
                    </span>
                  </td>
                  <td className="p-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.ketQuaXuLy.toLowerCase().includes('đã xử lý') 
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}>
                      {r.ketQuaXuLy}
                    </span>
                  </td>
                  <td className="p-2.5 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <button
                        onClick={() => onViewDetail(r)}
                        className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                        title="Xem chi tiết điểm đo"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => onEditRecord(r)}
                          className="p-1 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded transition"
                          title="Chỉnh sửa phân công"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredRecords.length > 100 && (
            <div className="text-center py-2.5 text-xs text-slate-500 bg-slate-50 border-t border-slate-100">
              Đang hiển thị 100 / {filteredRecords.length} điểm đo. Hãy sử dụng bộ lọc nhóm hoặc nhân sự phía trên để thu hẹp danh sách.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

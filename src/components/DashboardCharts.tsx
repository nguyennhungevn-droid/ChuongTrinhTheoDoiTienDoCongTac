import React, { useMemo, useState } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  CartesianGrid,
  ComposedChart,
  Area
} from 'recharts';
import { MeterRecord, StatsSummary } from '../types';
import { 
  TrendingUp, 
  PieChart as PieIcon, 
  BarChart3, 
  Zap, 
  ShieldCheck, 
  AlertCircle,
  Clock,
  Calendar,
  Building2,
  MapPin,
  Layers
} from 'lucide-react';

interface DashboardChartsProps {
  records: MeterRecord[];
  stats: StatsSummary;
}

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];
const STATUS_COLORS: Record<string, string> = {
  'Đã xử lý': '#10b981',
  'Đang xử lý': '#f59e0b',
  'Chưa xử lý': '#ef4444',
  'Đã đề xuất xử lý': '#06b6d4'
};

export const DashboardCharts: React.FC<DashboardChartsProps> = ({ records, stats }) => {
  // 1. Chart: Progress by Week / Date Range
  const weeklyData = useMemo(() => {
    const groupMap: Record<string, { name: string; total: number; completed: number; pending: number; rate: number }> = {};

    records.forEach(r => {
      // Extract clean group/week label
      let weekLabel = 'Chưa phân kỳ';
      if (r.phanNhomCongTacHienTruong) {
        const match = r.phanNhomCongTacHienTruong.match(/\((.*?)\)/);
        if (match) {
          weekLabel = match[1].replace('đi ngày ', '');
        } else {
          weekLabel = r.phanNhomCongTacHienTruong.split(':')[0] || 'Kỳ kiểm tra';
        }
      }

      if (!groupMap[weekLabel]) {
        groupMap[weekLabel] = { name: weekLabel, total: 0, completed: 0, pending: 0, rate: 0 };
      }
      groupMap[weekLabel].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        groupMap[weekLabel].completed += 1;
      } else {
        groupMap[weekLabel].pending += 1;
      }
    });

    return Object.values(groupMap).map(item => ({
      ...item,
      rate: Number(((item.completed / (item.total || 1)) * 100).toFixed(1))
    })).sort((a, b) => b.total - a.total);
  }, [records]);

  // 2. Chart: By Meter Type (Loại điện kế)
  const meterTypeData = useMemo(() => {
    const typeMap: Record<string, { name: string; total: number; completed: number; pending: number }> = {};
    records.forEach(r => {
      const type = r.loaiDienKe === 'Gian tiep' ? 'Gián tiếp (3 pha)' : r.loaiDienKe === 'Truc tiep' ? 'Trực tiếp (3 pha)' : r.loaiDienKe || 'Khác';
      if (!typeMap[type]) {
        typeMap[type] = { name: type, total: 0, completed: 0, pending: 0 };
      }
      typeMap[type].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        typeMap[type].completed += 1;
      } else {
        typeMap[type].pending += 1;
      }
    });

    return Object.values(typeMap);
  }, [records]);

  // State to toggle between Station Type (Loại trạm) and Area (Khu vực)
  const [stationViewMode, setStationViewMode] = useState<'loaiTram' | 'khuVuc'>('loaiTram');

  // 3. Data: Thống kê Theo Loại Trạm từ Google Sheet (100% Trạm CD)
  const stationTypeData = useMemo(() => {
    const totalAll = records.length || 1;
    const map: Record<string, { name: string; shortName: string; total: number; pending: number; completed: number }> = {};

    records.forEach(r => {
      const rawCode = (r.loaiTram || 'CD').trim();
      let name = rawCode === 'CD' ? 'Trạm Chuyên Dùng (CD)' : `Trạm ${rawCode}`;
      let shortName = rawCode;

      if (!map[name]) {
        map[name] = { name, shortName, total: 0, pending: 0, completed: 0 };
      }
      map[name].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        map[name].completed += 1;
      } else {
        map[name].pending += 1;
      }
    });

    return Object.values(map).map(item => ({
      ...item,
      shareOfTotal: Number(((item.total / totalAll) * 100).toFixed(1)),
      pendingRate: item.total > 0 ? Number(((item.pending / item.total) * 100).toFixed(1)) : 0,
      completionRate: item.total > 0 ? Number(((item.completed / item.total) * 100).toFixed(1)) : 0
    })).sort((a, b) => b.total - a.total);
  }, [records]);

  // Data: Thống kê Theo Khu Vực từ Google Sheet (Khu vực Phú Mỹ)
  const areaData = useMemo(() => {
    const totalAll = records.length || 1;
    const map: Record<string, { name: string; shortName: string; total: number; pending: number; completed: number }> = {};

    records.forEach(r => {
      const rawArea = (r.khuVuc || 'Phú Mỹ').trim();
      const name = `Khu vực ${rawArea}`;
      const shortName = rawArea;

      if (!map[name]) {
        map[name] = { name, shortName, total: 0, pending: 0, completed: 0 };
      }
      map[name].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        map[name].completed += 1;
      } else {
        map[name].pending += 1;
      }
    });

    return Object.values(map).map(item => ({
      ...item,
      shareOfTotal: Number(((item.total / totalAll) * 100).toFixed(1)),
      pendingRate: item.total > 0 ? Number(((item.pending / item.total) * 100).toFixed(1)) : 0,
      completionRate: item.total > 0 ? Number(((item.completed / item.total) * 100).toFixed(1)) : 0
    })).sort((a, b) => b.total - a.total);
  }, [records]);

  // 4. Chart: By Appendix V (Loại điểm đo theo Phụ lục V - Thứ tự chuẩn Nhóm 1 -> 2 -> 3 -> 4)
  const phuLucVData = useMemo(() => {
    const totalAll = records.length || 1;

    const groupDefinitions = [
      {
        id: 'nhom-1',
        order: 1,
        groupCode: 'Nhóm 1',
        groupName: 'Nhóm 1: Gián tiếp trung thế',
        shortName: 'N.1 Trung thế',
        fullName: 'Nhóm 1 - Công tơ gián tiếp trung thế',
        color: '#2563eb',
        badgeBg: 'bg-blue-100 text-blue-800 border-blue-200'
      },
      {
        id: 'nhom-2',
        order: 2,
        groupCode: 'Nhóm 2',
        groupName: 'Nhóm 2: Gián tiếp hạ thế',
        shortName: 'N.2 Gián tiếp HT',
        fullName: 'Nhóm 2 - Công tơ gián tiếp hạ thế',
        color: '#8b5cf6',
        badgeBg: 'bg-purple-100 text-purple-800 border-purple-200'
      },
      {
        id: 'nhom-3',
        order: 3,
        groupCode: 'Nhóm 3',
        groupName: 'Nhóm 3: 3 pha trực tiếp',
        shortName: 'N.3 Trực tiếp 3P',
        fullName: 'Nhóm 3 - Công tơ 3 pha trực tiếp',
        color: '#06b6d4',
        badgeBg: 'bg-cyan-100 text-cyan-800 border-cyan-200'
      },
      {
        id: 'nhom-4',
        order: 4,
        groupCode: 'Nhóm 4',
        groupName: 'Nhóm 4: 1 pha',
        shortName: 'N.4 1 Pha',
        fullName: 'Nhóm 4 - Công tơ 1 pha',
        color: '#f59e0b',
        badgeBg: 'bg-amber-100 text-amber-800 border-amber-200'
      }
    ];

    const counts: Record<number, { total: number; completed: number; pending: number }> = {
      1: { total: 0, completed: 0, pending: 0 },
      2: { total: 0, completed: 0, pending: 0 },
      3: { total: 0, completed: 0, pending: 0 },
      4: { total: 0, completed: 0, pending: 0 }
    };

    records.forEach(r => {
      const pl = (r.loaiDiemDoPhuLucV || '').toLowerCase();
      let grp = 2; // Default fallback to N.2
      if (pl.includes('nhóm 1') || pl.includes('n.1') || pl.includes('n_1') || pl.includes('trung thế')) {
        grp = 1;
      } else if (pl.includes('nhóm 2') || pl.includes('n.2') || pl.includes('n_2') || pl.includes('gián tiếp hạ thế')) {
        grp = 2;
      } else if (pl.includes('nhóm 3') || pl.includes('n.3') || pl.includes('n_3') || pl.includes('3 pha trực tiếp')) {
        grp = 3;
      } else if (pl.includes('nhóm 4') || pl.includes('n.4') || pl.includes('n_4') || pl.includes('1 pha')) {
        grp = 4;
      }

      counts[grp].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        counts[grp].completed += 1;
      } else {
        counts[grp].pending += 1;
      }
    });

    return groupDefinitions.map(def => {
      const c = counts[def.order];
      const phanBoRate = Number(((c.total / totalAll) * 100).toFixed(1));
      const hoanThanhRate = c.total > 0 ? Number(((c.completed / c.total) * 100).toFixed(1)) : 0;
      return {
        ...def,
        total: c.total,
        completed: c.completed,
        pending: c.pending,
        phanBoRate, // Tỷ lệ phân bổ trong tổng danh sách
        hoanThanhRate // Tỷ lệ hoàn thành kiểm tra
      };
    });
  }, [records]);

  // 5. Chart: By Inspection Teams (Nhóm công tác hiện trường)
  const teamData = useMemo(() => {
    const teamMap: Record<string, { team: string; completed: number; pending: number; total: number; rate: number }> = {};
    records.forEach(r => {
      const team = (r.phanNhomCongTacHienTruong || 'Chưa phân nhóm').split('(')[0].trim();
      if (!teamMap[team]) {
        teamMap[team] = { team, completed: 0, pending: 0, total: 0, rate: 0 };
      }
      teamMap[team].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        teamMap[team].completed += 1;
      } else {
        teamMap[team].pending += 1;
      }
    });

    return Object.values(teamMap).map(t => ({
      ...t,
      rate: Number(((t.completed / (t.total || 1)) * 100).toFixed(1))
    })).sort((a, b) => b.total - a.total);
  }, [records]);

  // 6. Chart: Defects / Abnormalities Breakdown
  const defectData = useMemo(() => {
    const dMap: Record<string, { name: string; fullName: string; count: number }> = {};
    records.forEach(r => {
      if (r.tinhTrang && r.tinhTrang !== 'Hoạt động bình thường') {
        const full = r.tinhTrang.trim();
        const shortStatus = full.length > 30 ? full.slice(0, 30) + '...' : full;
        if (!dMap[full]) {
          dMap[full] = { name: shortStatus, fullName: full, count: 0 };
        }
        dMap[full].count += 1;
      }
    });

    return Object.values(dMap)
      .map(item => ({ name: item.name, fullName: item.fullName, value: item.count }))
      .sort((a, b) => b.value - a.value);
  }, [records]);

  // Total abnormal count and percentage
  const totalDefects = useMemo(() => {
    return defectData.reduce((acc, curr) => acc + curr.value, 0);
  }, [defectData]);

  const defectPercentage = useMemo(() => {
    const totalAll = records.length || 1;
    return ((totalDefects / totalAll) * 100).toFixed(1);
  }, [totalDefects, records.length]);

  return (
    <div className="space-y-6 mb-8">
      {/* Row 1: Tiến độ tuần/kỳ & Phân bổ loại điện kế */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Weekly Progress Bar + Trend Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Tiến Độ Kiểm Tra Theo Đợt & Khoảng Thời Gian
                </h3>
                <p className="text-xs text-slate-500">
                  Khối lượng đã xử lý vs còn lại theo từng kỳ công tác
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
              Tổng: {stats.tongSoQuanLy} điểm
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={weeklyData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 11, fill: '#64748b' }} 
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#10b981' }} unit="%" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} 
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar yAxisId="left" dataKey="completed" name="Đã xử lý (Điểm)" fill="#10b981" radius={[4, 4, 0, 0]} stackId="a" />
                <Bar yAxisId="left" dataKey="pending" name="Chưa xử lý (Điểm)" fill="#cbd5e1" radius={[4, 4, 0, 0]} stackId="a" />
                <Line yAxisId="right" type="monotone" dataKey="rate" name="Tỷ lệ hoàn thành (%)" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Donut Meter Type Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                <PieIcon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                Cơ Cấu Loại Điện Kế
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">3 PHA</span>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={meterTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="total"
                >
                  {meterTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-1 pt-2 border-t border-slate-100 text-xs">
            {meterTypeData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="text-slate-600 font-medium">{item.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-800">{item.total} điểm</span>
                  <span className="text-[11px] text-emerald-600 font-semibold">
                    ({((item.completed / item.total) * 100).toFixed(0)}% xong)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Thống Kê Theo Phụ Lục V (Nhóm 1, 2, 3, 4) & Tỉ Số TI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stats: Phụ Lục V */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Thống Kê Điểm Đo Theo Phụ Lục V (Nhóm 1, 2, 3, 4)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Số lượng công tơ, tỷ lệ phân bổ trong tổng danh sách & tiến độ
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                4 Nhóm chuẩn EVN
              </span>
            </div>

            {/* Visual Multi-Segment Distribution Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 font-medium">
                <span>Tỷ lệ phân bổ tổng thể (100%):</span>
                <span>{records.length} công tơ</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex p-0.5 border border-slate-200">
                {phuLucVData.map((item) => (
                  <div
                    key={item.id}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500 relative group cursor-pointer"
                    style={{ width: `${item.phanBoRate}%`, backgroundColor: item.color }}
                    title={`${item.groupCode} (${item.shortName}): ${item.total} công tơ (${item.phanBoRate}%)`}
                  />
                ))}
              </div>
            </div>

            {/* 4 Group Stat Summary Grid (Order: 1 -> 2 -> 3 -> 4) */}
            <div className="space-y-2.5">
              {phuLucVData.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-slate-50 border border-slate-200/90 rounded-xl p-3 flex flex-col justify-between hover:bg-slate-100/70 transition"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2 truncate">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${item.badgeBg}`}>
                        {item.groupCode}
                      </span>
                      <span className="text-xs font-bold text-slate-800 truncate" title={item.fullName}>
                        {item.fullName}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md" title="Tỷ lệ phân bổ trong tổng danh sách">
                        Chiếm {item.phanBoRate}%
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs py-1.5 px-2 bg-white rounded-lg border border-slate-200/60 mb-2">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Số lượng</span>
                      <strong className="text-slate-900 font-bold">{item.total}</strong> công tơ
                    </div>
                    <div>
                      <span className="text-[11px] text-emerald-600 block">Đã hoàn thành</span>
                      <strong className="text-emerald-700 font-bold">{item.completed}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-amber-600 block">Chưa xử lý</span>
                      <strong className="text-amber-700 font-bold">{item.pending}</strong>
                    </div>
                  </div>

                  {/* Micro Progress Bar: % Hoàn thành */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">Tiến độ kiểm tra:</span>
                      <span className="font-bold text-emerald-600">{item.hoanThanhRate}% xong</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="h-1.5 rounded-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${item.hoanThanhRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card: Thống Kê Nhóm Loại Trạm & Nhóm Khu Vực Cần Kiểm Tra */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                  {stationViewMode === 'loaiTram' ? (
                    <Building2 className="w-5 h-5" />
                  ) : (
                    <MapPin className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    {stationViewMode === 'loaiTram'
                      ? 'Thống Kê Theo Loại Trạm Cần Kiểm Tra'
                      : 'Thống Kê Theo Khu Vực Quản Lý'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Số lượng công tơ, tỷ lệ phân bổ % & khối lượng cần xử lý
                  </p>
                </div>
              </div>

              {/* View Mode Toggle Button */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                <button
                  onClick={() => setStationViewMode('loaiTram')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                    stationViewMode === 'loaiTram'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Loại Trạm</span>
                </button>
                <button
                  onClick={() => setStationViewMode('khuVuc')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                    stationViewMode === 'khuVuc'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Khu Vực</span>
                </button>
              </div>
            </div>

            {/* List of Station Types or Areas with Detailed Numbers & Percentages (Tự động mở rộng, không thanh cuộn dọc) */}
            <div className="space-y-2.5">
              {(stationViewMode === 'loaiTram' ? stationTypeData : areaData).map((item, idx) => (
                <div
                  key={item.name}
                  className="bg-slate-50 border border-slate-200/90 rounded-xl p-3 hover:bg-slate-100/70 transition"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2 truncate">
                      <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-800 truncate" title={item.name}>
                        {item.name}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md" title="Tỷ lệ phân bổ trong tổng số công tơ">
                        Chiếm {item.shareOfTotal}%
                      </span>
                    </div>
                  </div>

                  {/* Detailed 3-Box Stats */}
                  <div className="grid grid-cols-3 gap-2 text-xs py-1.5 px-2 bg-white rounded-lg border border-slate-200/60 mb-2">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Tổng số</span>
                      <strong className="text-slate-900 font-bold">{item.total}</strong> điểm
                    </div>
                    <div>
                      <span className="text-[11px] text-amber-600 block">Cần kiểm tra</span>
                      <strong className="text-amber-700 font-bold">{item.pending}</strong> ({item.pendingRate}%)
                    </div>
                    <div>
                      <span className="text-[11px] text-emerald-600 block">Đã xử lý</span>
                      <strong className="text-emerald-700 font-bold">{item.completed}</strong> ({item.completionRate}%)
                    </div>
                  </div>

                  {/* Progress Bar: Completed vs Pending */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">
                        Đang cần kiểm tra: <strong className="text-amber-700">{item.pending}</strong> công tơ
                      </span>
                      <span className="font-semibold text-emerald-600">
                        Đã xong {item.completionRate}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden flex">
                      <div
                        className="h-1.5 bg-emerald-500 transition-all duration-300"
                        style={{ width: `${item.completionRate}%` }}
                        title={`Đã hoàn thành: ${item.completed} (${item.completionRate}%)`}
                      />
                      <div
                        className="h-1.5 bg-amber-500 transition-all duration-300"
                        style={{ width: `${item.pendingRate}%` }}
                        title={`Đang cần kiểm tra: ${item.pending} (${item.pendingRate}%)`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Phân Tích Bất Thường Kỹ Thuật (Nếu có) */}
      {defectData.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Phân Loại Điểm Bất Thường & Sự Cố Kỹ Thuật
                </h3>
                <p className="text-xs text-slate-500">Các điểm đo phát hiện sai lệch, hư hỏng cần khắc phục</p>
              </div>
            </div>

            {/* Total Badge in Header */}
            <div className="flex items-center space-x-2 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg">
              <span className="text-xs text-rose-800 font-semibold">Tổng cộng bất thường:</span>
              <span className="text-sm font-extrabold text-rose-700">{totalDefects} điểm</span>
              <span className="text-[11px] text-rose-600 font-medium">({defectPercentage}%)</span>
            </div>
          </div>

          {/* Prominent Summary Banner Before Specific Analysis */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-gradient-to-r from-rose-50 to-amber-50/60 border border-rose-200/80 rounded-xl mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-extrabold text-lg shadow-sm">
                {totalDefects}
              </div>
              <div>
                <div className="text-xs font-bold text-rose-950">Tổng Điểm Đo Bất Thường</div>
                <div className="text-[11px] text-rose-700 font-medium">Cần xử lý & khắc phục kỹ thuật</div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-rose-200/70 pt-2 sm:pt-0 sm:px-4">
              <div>
                <div className="text-[11px] text-slate-500">Tỷ lệ trên toàn danh sách</div>
                <div className="text-sm font-bold text-slate-800">{defectPercentage}% tổng điểm đo ({totalDefects}/{records.length})</div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end border-t sm:border-t-0 sm:border-l border-rose-200/70 pt-2 sm:pt-0 sm:pl-4">
              <div className="sm:text-right">
                <div className="text-[11px] text-slate-500">Phân loại theo dạng lỗi</div>
                <div className="text-sm font-bold text-rose-700">{defectData.length} danh mục sự cố</div>
              </div>
            </div>
          </div>

          {/* Specific Itemized Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {defectData.map(item => (
              <div
                key={item.fullName}
                className="flex items-center justify-between p-2.5 rounded-lg bg-rose-50/50 hover:bg-rose-100/60 border border-rose-100 transition"
              >
                <span className="text-rose-950 font-medium truncate mr-2" title={item.fullName}>
                  {item.fullName}
                </span>
                <span className="font-bold bg-rose-200 text-rose-800 px-2.5 py-0.5 rounded-full text-[11px] shrink-0">
                  {item.value} điểm
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

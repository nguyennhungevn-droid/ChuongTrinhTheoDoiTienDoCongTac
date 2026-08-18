import React, { useMemo } from 'react';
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
  Calendar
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

  // 3. Chart: By Current Transformer Ratio (Tỉ số TI)
  const tiRatioData = useMemo(() => {
    const tiMap: Record<string, { ratio: string; total: number; completed: number; pending: number }> = {};
    records.forEach(r => {
      const ti = r.tiSoTI || '1/1';
      if (!tiMap[ti]) {
        tiMap[ti] = { ratio: ti, total: 0, completed: 0, pending: 0 };
      }
      tiMap[ti].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        tiMap[ti].completed += 1;
      } else {
        tiMap[ti].pending += 1;
      }
    });

    return Object.values(tiMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10); // Top 10 TI ratios
  }, [records]);

  // 4. Chart: By Appendix V (Loại điểm đo theo Phụ lục V)
  const phuLucVData = useMemo(() => {
    const plMap: Record<string, { name: string; shortName: string; total: number; completed: number; pending: number }> = {};
    records.forEach(r => {
      const name = r.loaiDiemDoPhuLucV || 'Khác';
      const shortName = name.replace('Nhóm ', 'N.').replace('Công tơ ', '');
      if (!plMap[name]) {
        plMap[name] = { name, shortName, total: 0, completed: 0, pending: 0 };
      }
      plMap[name].total += 1;
      if (r.ketQuaXuLy.toLowerCase().includes('đã xử lý')) {
        plMap[name].completed += 1;
      } else {
        plMap[name].pending += 1;
      }
    });

    return Object.values(plMap);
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
    const dMap: Record<string, number> = {};
    records.forEach(r => {
      if (r.tinhTrang && r.tinhTrang !== 'Hoạt động bình thường') {
        const shortStatus = r.tinhTrang.length > 25 ? r.tinhTrang.slice(0, 25) + '...' : r.tinhTrang;
        dMap[shortStatus] = (dMap[shortStatus] || 0) + 1;
      }
    });

    return Object.entries(dMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [records]);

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

      {/* Row 2: Phụ Lục V & Tỉ Số TI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart: Phụ Lục V */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Phân Loại Theo Phụ Lục V
                </h3>
                <p className="text-xs text-slate-500">Gián tiếp hạ thế, trung thế & trực tiếp</p>
              </div>
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phuLucVData} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis dataKey="shortName" type="category" tick={{ fontSize: 11, fill: '#334155' }} width={80} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="completed" name="Đã hoàn thành" fill="#10b981" stackId="a" />
                <Bar dataKey="pending" name="Chưa xử lý" fill="#f59e0b" stackId="a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart: Tỉ Số Biến Dòng TI */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Top 10 Tỉ Số Biến Dòng (TI) Phổ Biến
                </h3>
                <p className="text-xs text-slate-500">100/5, 150/5, 200/5, 400/5, 1/1...</p>
              </div>
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tiRatioData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="ratio" tick={{ fontSize: 10, fill: '#64748b' }} angle={-25} textAnchor="end" />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="total" name="Số lượng điểm đo" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {tiRatioData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#1d4ed8' : '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Hiệu Suất Nhóm Công Tác & Phân Tích Bất Thường */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Nhóm Công Tác */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                Hiệu Suất Thực Hiện Theo Nhóm Công Tác Hiện Trường
              </h3>
            </div>
          </div>

          <div className="space-y-3">
            {teamData.slice(0, 5).map(team => (
              <div key={team.team} className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-slate-800">{team.team}</span>
                  <div className="flex items-center space-x-3">
                    <span className="text-slate-500">
                      <strong>{team.completed}</strong> / {team.total} điểm
                    </span>
                    <span className={`font-bold px-2 py-0.5 rounded-full text-[11px] ${
                      team.rate >= 90 ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {team.rate}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      team.rate >= 90 ? 'bg-emerald-500' : 'bg-blue-600'
                    }`} 
                    style={{ width: `${team.rate}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bất Thường Kỹ Thuật */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                Phân Loại Điểm Bất Thường
              </h3>
            </div>
          </div>

          {defectData.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              Không có bất thường nào được ghi nhận
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              {defectData.map(item => (
                <div key={item.name} className="flex items-center justify-between p-2 rounded-lg bg-rose-50/50 border border-rose-100">
                  <span className="text-rose-900 font-medium truncate max-w-[200px]" title={item.name}>
                    {item.name}
                  </span>
                  <span className="font-bold bg-rose-200 text-rose-800 px-2 py-0.5 rounded-full text-[11px]">
                    {item.value} điểm
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

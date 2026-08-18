import React, { useState } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Filter, 
  Layers, 
  CheckCircle2,
  Calendar,
  Sparkles
} from 'lucide-react';
import { MeterRecord, StatsSummary } from '../types';
import { exportInspectionToExcel } from '../utils/excelExport';
import { exportInspectionReportPDF } from '../utils/pdfExport';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: MeterRecord[];
  filteredRecords: MeterRecord[];
  stats: StatsSummary;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  records,
  filteredRecords,
  stats
}) => {
  const [exportScope, setExportScope] = useState<'all' | 'filtered'>('filtered');
  const [reportTitle, setReportTitle] = useState('BÁO CÁO TIẾN ĐỘ KIỂM TRA CÔNG TƠ & CHÌ NIÊM');
  const [includeAbnormalOnly, setIncludeAbnormalOnly] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const targetRecords = exportScope === 'filtered' ? filteredRecords : records;
  const finalRecords = includeAbnormalOnly 
    ? targetRecords.filter(r => r.tinhTrang !== 'Hoạt động bình thường' || r.chiNiem === 'Không')
    : targetRecords;

  const handleExportExcel = () => {
    setIsExporting(true);
    try {
      exportInspectionToExcel(finalRecords, stats);
      setTimeout(() => {
        setIsExporting(false);
        onClose();
      }, 500);
    } catch (e) {
      console.error(e);
      setIsExporting(false);
    }
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    try {
      exportInspectionReportPDF(finalRecords, stats, reportTitle);
      setTimeout(() => {
        setIsExporting(false);
        onClose();
      }, 500);
    } catch (e) {
      console.error(e);
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-xl text-white">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold bg-blue-900 text-blue-300 px-2 py-0.5 rounded">
                BÁO CÁO ĐỊNH KỲ
              </span>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mt-0.5">
                Xuất Báo Cáo Định Kỳ (Excel / PDF)
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-xs">
          {/* Title input */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Tiêu Đề Báo Cáo
            </label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium focus:bg-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Scope selection */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
            <span className="font-bold text-slate-700 block">Phạm Vi Dữ Liệu Xuất:</span>
            
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="scope"
                value="filtered"
                checked={exportScope === 'filtered'}
                onChange={() => setExportScope('filtered')}
                className="text-blue-600"
              />
              <span className="text-slate-800">
                Dữ liệu theo bộ lọc hiện tại (<strong>{filteredRecords.length}</strong> điểm đo)
              </span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="scope"
                value="all"
                checked={exportScope === 'all'}
                onChange={() => setExportScope('all')}
                className="text-blue-600"
              />
              <span className="text-slate-800">
                Toàn bộ dữ liệu quản lý (<strong>{records.length}</strong> điểm đo)
              </span>
            </label>

            <div className="pt-2 border-t border-slate-200">
              <label className="flex items-center space-x-2 cursor-pointer text-rose-700 font-semibold">
                <input
                  type="checkbox"
                  checked={includeAbnormalOnly}
                  onChange={(e) => setIncludeAbnormalOnly(e.target.checked)}
                  className="text-rose-600 rounded"
                />
                <span>Chỉ xuất danh mục công tơ bất thường / không chì niêm ({stats.batThuongCount} điểm)</span>
              </label>
            </div>
          </div>

          {/* Export Options Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {/* Excel Export Button */}
            <button
              onClick={handleExportExcel}
              disabled={isExporting}
              className="p-4 rounded-xl border border-emerald-300 bg-emerald-50/60 hover:bg-emerald-100 hover:border-emerald-400 transition flex flex-col items-center text-center space-y-2 group disabled:opacity-50"
            >
              <div className="p-3 bg-emerald-600 text-white rounded-xl shadow-xs group-hover:scale-105 transition">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <strong className="text-emerald-950 font-bold text-sm block">Xuất File Excel (.xlsx)</strong>
                <span className="text-emerald-700 text-[11px]">Đa Sheet: Tổng hợp, Chi tiết, Bất thường, Nhóm</span>
              </div>
            </button>

            {/* PDF Export Button */}
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="p-4 rounded-xl border border-rose-300 bg-rose-50/60 hover:bg-rose-100 hover:border-rose-400 transition flex flex-col items-center text-center space-y-2 group disabled:opacity-50"
            >
              <div className="p-3 bg-rose-600 text-white rounded-xl shadow-xs group-hover:scale-105 transition">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <strong className="text-rose-950 font-bold text-sm block">Xuất Báo Cáo PDF</strong>
                <span className="text-rose-700 text-[11px]">Trang bìa, KPI, Biểu đồ & Chữ ký xác nhận</span>
              </div>
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-lg transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

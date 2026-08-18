import React, { useState } from 'react';
import { 
  X, 
  Save, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  UserCheck, 
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import { MeterRecord } from '../types';

interface EditModalProps {
  record: MeterRecord | null;
  onClose: () => void;
  onSave: (updatedRecord: MeterRecord, syncImmediately: boolean) => Promise<void>;
  existingGroups: string[];
}

export const EditModal: React.FC<EditModalProps> = ({
  record,
  onClose,
  onSave,
  existingGroups
}) => {
  if (!record) return null;

  const [formData, setFormData] = useState<MeterRecord>({ ...record });
  const [isSaving, setIsSaving] = useState(false);
  const [syncToSheet, setSyncToSheet] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const now = new Date();
      const updated: MeterRecord = {
        ...formData,
        syncStatus: 'modified',
        lastEditedAt: now.toISOString(),
        thoiGian: formData.thoiGian || `${now.toLocaleDateString('vi-VN')} ${now.toLocaleTimeString('vi-VN')}`
      };
      await onSave(updated, syncToSheet);
      onClose();
    } catch (err) {
      console.error('Error saving record:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500 rounded-xl text-slate-950 font-bold">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                PHÂN CÔNG & CẬP NHẬT TIẾN ĐỘ
              </span>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mt-0.5">
                {record.tenKhachHang} ({record.maKhachHang})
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          {/* Quick Info Box */}
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-slate-500 block">Địa chỉ điểm đo:</span>
              <strong className="text-slate-800">{record.diaChiDiemDo}</strong>
            </div>
            <div className="text-right font-mono">
              <span className="text-slate-500 block">TI / TU / HSN:</span>
              <strong className="text-blue-600">{record.tiSoTI} • {record.tiSoTU} • {record.hsn}</strong>
            </div>
          </div>

          {/* Group 1: Phân Nhóm Công Tác & Người Kiểm Tra */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Phân Nhóm Công Tác Hiện Trường
              </label>
              <input
                type="text"
                list="group-list"
                value={formData.phanNhomCongTacHienTruong}
                onChange={(e) => setFormData(prev => ({ ...prev, phanNhomCongTacHienTruong: e.target.value }))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
                placeholder="Nhập hoặc chọn nhóm..."
                required
              />
              <datalist id="group-list">
                {existingGroups.map(g => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Kỹ Thuật Viên Phụ Trách / Cập Nhật
              </label>
              <input
                type="text"
                value={formData.nguoiCapNhat || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, nguoiCapNhat: e.target.value }))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
                placeholder="VD: ngothanhhai, truongxuanhai..."
              />
            </div>
          </div>

          {/* Group 2: Trạng Thái Tiến Độ & Kết Quả Xử Lý */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Kết Quả Xử Lý / Tiến Độ
              </label>
              <select
                value={formData.ketQuaXuLy}
                onChange={(e) => setFormData(prev => ({ ...prev, ketQuaXuLy: e.target.value }))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
              >
                <option value="Đã xử lý">✓ Đã xử lý (Hoàn thành)</option>
                <option value="Đã đề xuất xử lý">⏳ Đang xử lý / Đề xuất</option>
                <option value="Chưa xử lý">⚠️ Chưa kiểm tra / Tồn đọng</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Chì Niêm Phong
              </label>
              <select
                value={formData.chiNiem}
                onChange={(e) => setFormData(prev => ({ ...prev, chiNiem: e.target.value }))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
              >
                <option value="Có">Có chì niêm đầy đủ</option>
                <option value="Không">Không chì / Đứt niêm phong</option>
                <option value="Không kiểm tra được do nhiều lý do (khóa cửa, kh vắng nhà, ...)">
                  Không kiểm tra được (Khoá cửa/Vắng)
                </option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Tình Trạng Kỹ Thuật
              </label>
              <select
                value={formData.tinhTrang}
                onChange={(e) => setFormData(prev => ({ ...prev, tinhTrang: e.target.value }))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
              >
                <option value="Hoạt động bình thường">Hoạt động bình thường</option>
                <option value="Điện kế mờ, đen màn hình">Điện kế mờ, đen màn hình</option>
                <option value="Điện kế quá hạn kiểm định">Điện kế quá hạn kiểm định</option>
                <option value="Điện kế hư, hỏng">Điện kế hư, hỏng</option>
                <option value="Mất dòng, mất áp">Mất dòng, mất áp</option>
                <option value="Thùng điện kế, CB,... bị mục đáy, khe hở lớn, ....">Thùng, CB bị mục đáy/hở</option>
                <option value="Không kiểm tra được do nhiều lý do (khóa cửa, kh vắng nhà, ...)">Không kiểm tra được</option>
                <option value="Đã cô lập hoặc đã thu hồi">Đã cô lập / Thu hồi</option>
              </select>
            </div>
          </div>

          {/* Group 3: Thời Gian Kiểm Tra & Ghi Chú */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Thời Gian Kiểm Tra
              </label>
              <input
                type="text"
                value={formData.thoiGian || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, thoiGian: e.target.value }))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
                placeholder="VD: 18/08/2026 14:30:00"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Ngày
              </label>
              <input
                type="number"
                value={formData.ngay || 1}
                onChange={(e) => setFormData(prev => ({ ...prev, ngay: Number(e.target.value) }))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Tháng
              </label>
              <input
                type="number"
                value={formData.month || 8}
                onChange={(e) => setFormData(prev => ({ ...prev, month: Number(e.target.value) }))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
              />
            </div>
          </div>

          {/* Ghi chú */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Ghi Chú Xử Lý Hiện Trường
            </label>
            <textarea
              rows={2}
              value={formData.ghiChu || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, ghiChu: e.target.value }))}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
              placeholder="Ghi nhận hiện trường, hiện tượng kỹ thuật..."
            />
          </div>

          {/* Sync Back to Google Sheet Option */}
          <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="sync-to-sheet-check"
                checked={syncToSheet}
                onChange={(e) => setSyncToSheet(e.target.checked)}
                className="rounded border-blue-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
              <label htmlFor="sync-to-sheet-check" className="font-semibold text-blue-950 cursor-pointer">
                Tự động đồng bộ ngay lên Google Sheets (Apps Script)
              </label>
            </div>
            <span className="text-[11px] text-blue-700 font-medium">Bảo mật & Tức thì</span>
          </div>

          {/* Modal Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold flex items-center space-x-1.5 shadow-sm transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

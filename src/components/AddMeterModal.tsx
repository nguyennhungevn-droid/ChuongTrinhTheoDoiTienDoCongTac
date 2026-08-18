import React, { useState } from 'react';
import { X, Plus, Save, Zap } from 'lucide-react';
import { MeterRecord } from '../types';

interface AddMeterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newRecord: MeterRecord) => void;
  existingGroups: string[];
}

export const AddMeterModal: React.FC<AddMeterModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  existingGroups
}) => {
  const [formData, setFormData] = useState<Partial<MeterRecord>>({
    maKhachHang: '',
    tenKhachHang: '',
    diaChiDiemDo: '',
    diaChiKhachHang: '',
    khuVuc: 'Phú Mỹ',
    loaiDienKe: 'Gian tiep',
    tiSoTI: '100/5',
    tiSoTU: '1/1',
    hsn: '20',
    soNo: '',
    loaiDiemDoPhuLucV: 'Nhóm 2_Công tơ gián tiếp hạ thế',
    loaiTramChiTiet: 'Trạm Gián tiếp hạ thế',
    phanNhomCongTacHienTruong: existingGroups[0] || 'Nhóm 1',
    chiNiem: 'Có',
    tinhTrang: 'Hoạt động bình thường',
    ketQuaXuLy: 'Chưa xử lý',
    soDienThoai: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.maKhachHang || !formData.tenKhachHang) return;

    const newRecord: MeterRecord = {
      id: `meter_manual_${Date.now()}`,
      stt: Date.now(),
      maKhachHang: formData.maKhachHang || '',
      tenKhachHang: formData.tenKhachHang || '',
      diaChiDiemDo: formData.diaChiDiemDo || '',
      diaChiKhachHang: formData.diaChiKhachHang || formData.diaChiDiemDo || '',
      danhSo: formData.danhSo || '',
      khuVuc: formData.khuVuc || 'Phú Mỹ',
      loaiDienKe: formData.loaiDienKe || 'Gian tiep',
      tiSoTI: formData.tiSoTI || '100/5',
      tiSoTU: formData.tiSoTU || '1/1',
      hsn: formData.hsn || '20',
      soNo: formData.soNo || '',
      loaiDiemDoPhuLucV: formData.loaiDiemDoPhuLucV || 'Nhóm 2_Công tơ gián tiếp hạ thế',
      loaiTram: 'CD',
      loaiTramChiTiet: formData.loaiTramChiTiet || 'Trạm Gián tiếp hạ thế',
      phanNhomCongTacHienTruong: formData.phanNhomCongTacHienTruong || '',
      chiNiem: formData.chiNiem || 'Có',
      tinhTrang: formData.tinhTrang || 'Hoạt động bình thường',
      ketQuaXuLy: formData.ketQuaXuLy || 'Chưa xử lý',
      soDienThoai: formData.soDienThoai || '',
      syncStatus: 'modified',
      lastEditedAt: new Date().toISOString()
    };

    onAdd(newRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-xl text-white">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold bg-blue-900 text-blue-300 px-2 py-0.5 rounded">
                THÊM ĐIỂM ĐO MỚI
              </span>
              <h2 className="text-base font-bold text-white tracking-tight mt-0.5">
                Thêm Công Tơ / Khách Hàng Vào Danh Sách
              </h2>
            </div>
          </div>

          <button onClick={onClose} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Mã Khách Hàng *</label>
              <input
                type="text"
                required
                value={formData.maKhachHang}
                onChange={e => setFormData({ ...formData, maKhachHang: e.target.value })}
                placeholder="VD: PK01000..."
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tên Khách Hàng *</label>
              <input
                type="text"
                required
                value={formData.tenKhachHang}
                onChange={e => setFormData({ ...formData, tenKhachHang: e.target.value })}
                placeholder="VD: CÔNG TY TNHH..."
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Địa Chỉ Điểm Đo</label>
              <input
                type="text"
                value={formData.diaChiDiemDo}
                onChange={e => setFormData({ ...formData, diaChiDiemDo: e.target.value })}
                placeholder="Số nhà, đường, ấp..."
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Số Điện Thoại</label>
              <input
                type="text"
                value={formData.soDienThoai}
                onChange={e => setFormData({ ...formData, soDienThoai: e.target.value })}
                placeholder="090..."
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Loại Điện Kế</label>
              <select
                value={formData.loaiDienKe}
                onChange={e => setFormData({ ...formData, loaiDienKe: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
              >
                <option value="Gian tiep">Gián tiếp</option>
                <option value="Truc tiep">Trực tiếp</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tỉ Số TI</label>
              <input
                type="text"
                value={formData.tiSoTI}
                onChange={e => setFormData({ ...formData, tiSoTI: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tỉ Số TU</label>
              <input
                type="text"
                value={formData.tiSoTU}
                onChange={e => setFormData({ ...formData, tiSoTU: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Số No Công Tơ</label>
              <input
                type="text"
                value={formData.soNo}
                onChange={e => setFormData({ ...formData, soNo: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Phân Nhóm Công Tác</label>
              <input
                type="text"
                list="add-group-list"
                value={formData.phanNhomCongTacHienTruong}
                onChange={e => setFormData({ ...formData, phanNhomCongTacHienTruong: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
              />
              <datalist id="add-group-list">
                {existingGroups.map(g => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-sm"
            >
              Thêm Điểm Đo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  X, 
  Phone, 
  MapPin, 
  Printer, 
  Edit3, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  User,
  Zap,
  Calendar,
  ExternalLink,
  Maximize2
} from 'lucide-react';
import { MeterRecord } from '../types';

interface DetailModalProps {
  record: MeterRecord | null;
  onClose: () => void;
  onEdit: (record: MeterRecord) => void;
  onPrint: (record: MeterRecord) => void;
  isAdmin: boolean;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  record,
  onClose,
  onEdit,
  onPrint,
  isAdmin
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  if (!record) return null;

  const isCompleted = record.ketQuaXuLy.toLowerCase().includes('đã xử lý');
  const hasDefect = record.tinhTrang !== 'Hoạt động bình thường' || record.chiNiem === 'Không';

  const photoBefore = record.linkHinhAnh || (record.hinhAnh ? `https://www.appsheet.com/image/getimageurl?appName=T%E1%BB%94NGKI%E1%BB%82MTRACH%C3%8CNI%C3%8AM-539091606-26-04-06&tableName=TR%E1%BA%A0M%20CHUY%C3%8AN%20D%C3%99NG&fileName=${encodeURIComponent(record.hinhAnh)}` : '');
  const photoAfter = record.linkHinhAnhSauXuLy || (record.hinhAnhSauXuLy ? `https://www.appsheet.com/image/getimageurl?appName=T%E1%BB%94NGKI%E1%BB%82MTRACH%C3%8CNI%C3%8AM-539091606-26-04-06&tableName=TR%E1%BA%A0M%20CHUY%C3%8AN%20D%C3%99NG&fileName=${encodeURIComponent(record.hinhAnhSauXuLy)}` : '');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-xl text-white">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold bg-blue-900 text-blue-300 px-2 py-0.5 rounded">
                  {record.maKhachHang}
                </span>
                <span className="text-xs text-slate-400">STT #{record.stt}</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mt-0.5">
                {record.tenKhachHang}
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPrint(record)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
              title="In phiếu kiểm tra hiện trường"
            >
              <Printer className="w-4 h-4" />
            </button>

            {isAdmin && (
              <button
                onClick={() => {
                  onClose();
                  onEdit(record);
                }}
                className="p-2 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 transition"
                title="Chỉnh sửa thông tin"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Status & Assignment Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Tiến Độ Xử Lý</div>
              <div className="mt-1 flex items-center space-x-2">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {isCompleted ? '✓ Đã kiểm tra hoàn thành' : '⏳ Tồn đọng chưa xử lý'}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Chì Niêm Phong</div>
              <div className="mt-1 flex items-center space-x-2">
                {record.chiNiem === 'Có' ? (
                  <span className="inline-flex items-center text-emerald-700 text-xs font-bold">
                    <ShieldCheck className="w-4 h-4 mr-1 text-emerald-600" />
                    Có chì niêm an toàn
                  </span>
                ) : (
                  <span className="inline-flex items-center text-rose-700 text-xs font-bold">
                    <ShieldAlert className="w-4 h-4 mr-1 text-rose-600" />
                    Không chì / Cần kiểm tra
                  </span>
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Tình Trạng Kỹ Thuật</div>
              <div className="mt-1 text-xs font-semibold text-slate-800 truncate" title={record.tinhTrang}>
                {hasDefect ? (
                  <span className="text-rose-700 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {record.tinhTrang}
                  </span>
                ) : (
                  <span className="text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Hoạt động bình thường
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Section 1: Customer & Address Information */}
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-3 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-blue-600" />
              Thông Tin Khách Hàng & Vị Trí Điểm Đo
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Địa chỉ điểm đo / Trạm:</span>
                <span className="font-semibold text-slate-900 block mt-0.5">{record.diaChiDiemDo}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Địa chỉ khách hàng:</span>
                <span className="font-semibold text-slate-900 block mt-0.5">{record.diaChiKhachHang}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Danh số / Mã KV:</span>
                <span className="font-mono font-semibold text-slate-900 mt-0.5 block">
                  {record.danhSo} • {record.maKV} ({record.khuVuc})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Số điện thoại liên hệ:</span>
                {record.soDienThoai ? (
                  <a 
                    href={`tel:${record.soDienThoai}`} 
                    className="inline-flex items-center text-blue-600 hover:underline font-semibold mt-0.5"
                  >
                    <Phone className="w-3 h-3 mr-1" />
                    {record.soDienThoai}
                  </a>
                ) : (
                  <span className="text-slate-400 font-medium mt-0.5 block">Chưa có số ĐT</span>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Technical Metering Specifications */}
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-3 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-blue-600" />
              Thông Số Kỹ Thuật Hệ Thống Đo Đếm
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 block font-sans">Số No Công Tơ</span>
                <strong className="text-slate-900 text-sm mt-0.5 block">{record.soNo}</strong>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 block font-sans">Loại Điện Kế</span>
                <strong className="text-slate-900 text-sm mt-0.5 block">{record.loaiDienKe}</strong>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 block font-sans">Tỉ Số TI / TU</span>
                <strong className="text-slate-900 text-sm mt-0.5 block">{record.tiSoTI} • {record.tiSoTU}</strong>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 block font-sans">Hệ Số Nhân (HSN)</span>
                <strong className="text-blue-600 text-sm mt-0.5 block">{record.hsn}</strong>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500">Phụ Lục V: </span>
                <strong className="text-slate-800">{record.loaiDiemDoPhuLucV}</strong>
              </div>
              <div>
                <span className="text-slate-500">Loại Trạm Chi Tiết: </span>
                <strong className="text-slate-800">{record.loaiTramChiTiet || record.loaiTram}</strong>
              </div>
            </div>
          </div>

          {/* Section 3: Inspection Assignment & Timestamps */}
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-3 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-blue-600" />
              Phân Công Công Tác & Nhật Ký Hiện Trường
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Nhóm công tác hiện trường:</span>
                <span className="font-semibold text-slate-900 block mt-0.5">
                  {record.phanNhomCongTacHienTruong || 'Chưa phân nhóm'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Người kiểm tra / KTV:</span>
                <span className="font-semibold text-slate-900 block mt-0.5">
                  {record.nguoiCapNhat || 'Chưa có KTV'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Thời gian thực hiện:</span>
                <span className="font-semibold text-slate-900 block mt-0.5">
                  {record.thoiGian || `Ngày ${record.ngay}/${record.month}/${record.nam}`}
                </span>
              </div>
            </div>

            {record.ghiChu && (
              <div className="mt-3 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs">
                <span className="font-bold text-amber-900">Ghi chú hiện trường: </span>
                <span className="text-amber-800">{record.ghiChu}</span>
              </div>
            )}
          </div>

          {/* Section 4: Inspection Photos (Before & After) */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
              Hình Ảnh Minh Chứng Hiện Trường
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Photo Before */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 text-center">
                <div className="text-xs font-semibold text-slate-700 mb-2">Ảnh hiện trường trước kiểm tra</div>
                {photoBefore ? (
                  <div className="relative group cursor-pointer" onClick={() => setSelectedPhoto(photoBefore)}>
                    <img 
                      src={photoBefore} 
                      alt="Ảnh trước" 
                      className="w-full h-44 object-cover rounded-lg bg-slate-200" 
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition rounded-lg flex items-center justify-center text-white text-xs font-medium">
                      <Maximize2 className="w-4 h-4 mr-1" /> Bấm để phóng to
                    </div>
                  </div>
                ) : (
                  <div className="h-44 bg-slate-100 rounded-lg flex items-center justify-center text-xs text-slate-400">
                    Không có ảnh trước
                  </div>
                )}
              </div>

              {/* Photo After */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 text-center">
                <div className="text-xs font-semibold text-slate-700 mb-2">Ảnh sau khi xử lý / niêm chì</div>
                {photoAfter ? (
                  <div className="relative group cursor-pointer" onClick={() => setSelectedPhoto(photoAfter)}>
                    <img 
                      src={photoAfter} 
                      alt="Ảnh sau" 
                      className="w-full h-44 object-cover rounded-lg bg-slate-200"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition rounded-lg flex items-center justify-center text-white text-xs font-medium">
                      <Maximize2 className="w-4 h-4 mr-1" /> Bấm để phóng to
                    </div>
                  </div>
                ) : (
                  <div className="h-44 bg-slate-100 rounded-lg flex items-center justify-center text-xs text-slate-400">
                    Không có ảnh sau
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-mono">ID: {record.id}</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPrint(record)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 transition flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In Phiếu Kiểm Tra</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 transition"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Photo Lightbox */}
      {selectedPhoto && (
        <div 
          className="fixed inset-0 z-60 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img src={selectedPhoto} alt="Full view" className="max-w-full max-h-[85vh] rounded-lg shadow-2xl" />
            <button 
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-2 right-2 p-2 bg-slate-900/80 text-white rounded-full hover:bg-slate-800"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

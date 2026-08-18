import * as XLSX from 'xlsx';
import { MeterRecord, StatsSummary } from '../types';

export function exportMeterInspectionExcel(
  records: MeterRecord[],
  stats: StatsSummary,
  fileNamePrefix: string = 'Bao_Cao_Kiem_Tra_Cong_To'
) {
  const wb = XLSX.utils.book_new();

  // 1. Sheet: Báo cáo Tổng hợp (Executive Summary)
  const summaryData = [
    ['TỔNG CÔNG TY ĐIỆN LỰC - CÔNG TY ĐIỆN LỰC'],
    ['BÁO CÁO TỔNG HỢP TIẾN ĐỘ HOÀN THÀNH CÔNG TÁC KIỂM TRA CÔNG TƠ'],
    [`Ngày xuất báo cáo: ${new Date().toLocaleDateString('vi-VN')} ${new Date().toLocaleTimeString('vi-VN')}`],
    [],
    ['I. CHỈ SỐ TỔNG QUAN', 'SỐ LƯỢNG', 'TỶ LỆ (%)', 'GHI CHÚ'],
    ['Tổng số công tơ quản lý', stats.tongSoQuanLy, '100%', 'Số lượng theo dữ liệu'],
    ['Đã kiểm tra hoàn thành', stats.daKiemTra, `${stats.tiLeHoanThanh}%`, 'Đã xử lý tại hiện trường'],
    ['Đang kiểm tra / Đề xuất xử lý', stats.dangXuLy, `${((stats.dangXuLy / (stats.tongSoQuanLy || 1)) * 100).toFixed(1)}%`, 'Đang trong tiến trình'],
    ['Chưa kiểm tra / Tồn đọng', stats.chuaKiemTra, `${((stats.chuaKiemTra / (stats.tongSoQuanLy || 1)) * 100).toFixed(1)}%`, 'Cần thực hiện'],
    ['Có chì niêm đầy đủ', stats.coChiNiem, `${((stats.coChiNiem / (stats.tongSoQuanLy || 1)) * 100).toFixed(1)}%`, 'Bảo đảm an toàn niêm phong'],
    ['Không có chì niêm / Bất thường', stats.khongChiNiem, `${((stats.khongChiNiem / (stats.tongSoQuanLy || 1)) * 100).toFixed(1)}%`, 'Cần niêm chì bổ sung'],
    ['Tổng điểm đo phát hiện bất thường', stats.batThuongCount, `${((stats.batThuongCount / (stats.tongSoQuanLy || 1)) * 100).toFixed(1)}%`, 'Mờ đen, hư hỏng, quá hạn...'],
    [],
    ['II. PHÂN LOẠI CHI TIẾT BẤT THƯỜNG'],
    ['Loại bất thường', 'Số lượng', 'Tỷ lệ trên tổng bất thường'],
    ['Điện kế mờ / đen màn hình', stats.dienKeMoDen, `${((stats.dienKeMoDen / (stats.batThuongCount || 1)) * 100).toFixed(1)}%`],
    ['Điện kế quá hạn kiểm định', stats.dienKeQuaHan, `${((stats.dienKeQuaHan / (stats.batThuongCount || 1)) * 100).toFixed(1)}%`],
    ['Điện kế hư, hỏng', stats.dienKeHuHong, `${((stats.dienKeHuHong / (stats.batThuongCount || 1)) * 100).toFixed(1)}%`],
    ['Mất dòng, mất áp', stats.matDongMatAp, `${((stats.matDongMatAp / (stats.batThuongCount || 1)) * 100).toFixed(1)}%`],
    ['Không kiểm tra được (khoá cửa, vắng nhà...)', stats.khongKiemTraDuoc, `${((stats.khongKiemTraDuoc / (stats.batThuongCount || 1)) * 100).toFixed(1)}%`]
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Tổng Hợp Tiến Độ');

  // 2. Sheet: Chi tiết công tác kiểm tra
  const detailHeaders = [
    'STT',
    'Mã KH',
    'Tên Khách Hàng',
    'Địa Chỉ Khách Hàng',
    'Địa Chỉ Điểm Đo',
    'Danh Số',
    'Số Điện Thoại',
    'Số No Công Tơ',
    'Loại Điện Kế',
    'Tỉ Số TI',
    'Tỉ Số TU',
    'HSN',
    'Loại Điểm Đo (Phụ Lục V)',
    'Loại Trạm',
    'Khu Vực',
    'Tình Trạng Kỹ Thuật',
    'Chì Niêm',
    'Ghi Chú',
    'Người Kiểm Tra / Cập Nhật',
    'Thời Gian Kiểm Tra',
    'Kết Quả Xử Lý',
    'Ngày',
    'Tháng',
    'Năm',
    'Phân Nhóm Công Tác Hiện Trường',
    'Mã KV',
    'Loại Trạm Chi Tiết'
  ];

  const detailRows = records.map((r, idx) => [
    idx + 1,
    r.maKhachHang,
    r.tenKhachHang,
    r.diaChiKhachHang,
    r.diaChiDiemDo,
    r.danhSo,
    r.soDienThoai,
    r.soNo,
    r.loaiDienKe,
    r.tiSoTI,
    r.tiSoTU,
    r.hsn,
    r.loaiDiemDoPhuLucV,
    r.loaiTram,
    r.khuVuc,
    r.tinhTrang,
    r.chiNiem,
    r.ghiChu,
    r.nguoiCapNhat,
    r.thoiGian,
    r.ketQuaXuLy,
    r.ngay,
    r.month,
    r.nam,
    r.phanNhomCongTacHienTruong,
    r.maKV,
    r.loaiTramChiTiet
  ]);

  const wsDetail = XLSX.utils.aoa_to_sheet([detailHeaders, ...detailRows]);
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Chi Tiết Kiểm Tra');

  // 3. Sheet: Danh sách công tơ bất thường & tồn đọng
  const abnormalRecords = records.filter(r => 
    r.tinhTrang !== 'Hoạt động bình thường' || 
    r.chiNiem === 'Không' || 
    r.ketQuaXuLy === 'Chưa xử lý' ||
    r.tinhTrang.includes('quá hạn') ||
    r.tinhTrang.includes('mờ') ||
    r.tinhTrang.includes('hư')
  );

  const abnormalRows = abnormalRecords.map((r, idx) => [
    idx + 1,
    r.maKhachHang,
    r.tenKhachHang,
    r.diaChiDiemDo,
    r.soNo,
    r.loaiDienKe,
    r.tiSoTI,
    r.tiSoTU,
    r.tinhTrang,
    r.chiNiem,
    r.ketQuaXuLy,
    r.phanNhomCongTacHienTruong,
    r.ghiChu
  ]);

  const abnormalHeaders = [
    'STT',
    'Mã KH',
    'Tên Khách Hàng',
    'Địa Chỉ Điểm Đo',
    'Số No',
    'Loại Điện Kế',
    'Tỉ Số TI',
    'Tỉ Số TU',
    'Tình Trạng Bất Thường',
    'Chì Niêm',
    'Trạng Thái',
    'Phân Nhóm Phụ Trách',
    'Ghi Chú Xử Lý'
  ];

  const wsAbnormal = XLSX.utils.aoa_to_sheet([abnormalHeaders, ...abnormalRows]);
  XLSX.utils.book_append_sheet(wb, wsAbnormal, 'Tồn Đọng & Bất Thường');

  // Auto-fit column widths
  const autoFitColumns = (ws: XLSX.WorkSheet) => {
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
    const colWidths: any[] = [];
    for (let C = range.s.c; C <= range.e.c; ++C) {
      colWidths.push({ wch: 18 });
    }
    ws['!cols'] = colWidths;
  };

  autoFitColumns(wsSummary);
  autoFitColumns(wsDetail);
  autoFitColumns(wsAbnormal);

  // Write and trigger download
  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${fileNamePrefix}_${dateStr}.xlsx`);
}

export const exportInspectionToExcel = exportMeterInspectionExcel;

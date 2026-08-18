import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MeterRecord, StatsSummary } from '../types';

export function exportMeterInspectionPDF(
  records: MeterRecord[],
  stats: StatsSummary,
  periodText: string = 'Tháng 08/2026'
) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header EVN Style
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('TONG CONG TY DIEN LUC', 14, 14);
  doc.setFont('helvetica', 'normal');
  doc.text('CONG TY DIEN LUC - DOI QUAN LY VAN HANH', 14, 19);
  doc.text('So: ....../BC-KTCT', 14, 24);

  doc.setFont('helvetica', 'bold');
  doc.text('CONG HOA XA HOI CHU NGHIA VIET NAM', pageWidth - 14, 14, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text('Doc lap - Tu do - Hanh phuc', pageWidth - 14, 19, { align: 'right' });
  doc.text('-------o0o-------', pageWidth - 14, 23, { align: 'right' });

  // Title
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('BAO CAO TIEN DO HOAN THANH CONG TAC KIEM TRA CONG TO', pageWidth / 2, 33, { align: 'center' });
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'italic');
  doc.text(`Ky bao cao: ${periodText} | Ngay xuat: ${new Date().toLocaleDateString('vi-VN')}`, pageWidth / 2, 39, { align: 'center' });

  // Summary Metrics Box
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('I. BANG TONG HOP CHI SO THUC HIEN', 14, 46);

  const summaryHead = [['Tong so quan ly', 'Da kiem tra', 'Chua kiem tra', 'Ti le hoan thanh', 'Co chi niem', 'Khong co chi niem', 'Bat thuong/Hu hong']];
  const summaryBody = [[
    `${stats.tongSoQuanLy} diem`,
    `${stats.daKiemTra} diem`,
    `${stats.chuaKiemTra} diem`,
    `${stats.tiLeHoanThanh}%`,
    `${stats.coChiNiem} diem`,
    `${stats.khongChiNiem} diem`,
    `${stats.batThuongCount} diem`
  ]];

  autoTable(doc, {
    head: summaryHead,
    body: summaryBody,
    startY: 49,
    theme: 'grid',
    headStyles: { fillColor: [24, 62, 126], textColor: 255, fontStyle: 'bold', halign: 'center' },
    bodyStyles: { halign: 'center', fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });

  // Table of details
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  const afterSummaryY = (doc as any).lastAutoTable.finalY + 8;
  doc.text('II. DANH SACH CHI TIET DIEM DO VA TIEN DO KIEM TRA', 14, afterSummaryY);

  const tableHead = [[
    'STT',
    'Ma KH',
    'Ten Khach Hang',
    'Dia Chi Diem Do',
    'So No',
    'Loai DK',
    'TI',
    'TU',
    'Phu Luc V',
    'Tinh Trang',
    'Chi Niem',
    'Ket Qua',
    'Nhom Cong Tac'
  ]];

  const displayRecords = records.slice(0, 100); // Top records for PDF readability
  const tableBody = displayRecords.map((r, i) => [
    i + 1,
    r.maKhachHang,
    r.tenKhachHang.length > 25 ? r.tenKhachHang.slice(0, 25) + '...' : r.tenKhachHang,
    r.diaChiDiemDo.length > 28 ? r.diaChiDiemDo.slice(0, 28) + '...' : r.diaChiDiemDo,
    r.soNo,
    r.loaiDienKe,
    r.tiSoTI,
    r.tiSoTU,
    r.loaiDiemDoPhuLucV.replace('Nhóm ', 'N'),
    r.tinhTrang.length > 20 ? r.tinhTrang.slice(0, 20) + '...' : r.tinhTrang,
    r.chiNiem,
    r.ketQuaXuLy,
    r.phanNhomCongTacHienTruong.split(':')[0] || 'Nhom'
  ]);

  autoTable(doc, {
    head: tableHead,
    body: tableBody,
    startY: afterSummaryY + 3,
    theme: 'striped',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    headStyles: { fillColor: [40, 80, 140], textColor: 255, halign: 'center' },
    margin: { left: 14, right: 14 }
  });

  // Signatures section at bottom of final page
  const finalY = (doc as any).lastAutoTable.finalY + 12;
  const signatureY = finalY > 175 ? 180 : finalY;
  
  if (finalY > 175) {
    doc.addPage();
  }

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('NGUOI LAP BIEU', 35, signatureY, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.text('(Ky va ghi ro ho ten)', 35, signatureY + 5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.text('TRUONG PHONG KT - KINH DOANH', pageWidth / 2, signatureY, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.text('(Ky va ghi ro ho ten)', pageWidth / 2, signatureY + 5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.text('GIAM DOC DIEN LUC', pageWidth - 35, signatureY, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.text('(Ky, dong dau va ghi ro ho ten)', pageWidth - 35, signatureY + 5, { align: 'center' });

  const dateStr = new Date().toISOString().slice(0, 10);
  doc.save(`Bao_Cao_Kiem_Tra_Cong_To_${dateStr}.pdf`);
}

export function printMeterCard(record: MeterRecord) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Phiếu Kiểm Tra Công Tơ - ${record.maKhachHang}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 25px; color: #1e293b; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f766e; padding-bottom: 12px; margin-bottom: 20px; }
        .evn-title { font-weight: bold; font-size: 14px; text-transform: uppercase; color: #1e3a8a; }
        .doc-title { text-align: center; font-size: 20px; font-weight: bold; color: #0f172a; margin-bottom: 4px; }
        .doc-subtitle { text-align: center; font-size: 13px; color: #64748b; margin-bottom: 20px; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
        .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 14px; background: #f8fafc; }
        .box h3 { margin: 0 0 10px 0; font-size: 14px; color: #1e3a8a; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
        .row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
        .label { color: #64748b; font-weight: 500; }
        .val { font-weight: 600; color: #0f172a; }
        .status-badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: bold; background: #dcfce7; color: #166534; }
        .photos { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 16px; }
        .photo-card { border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px; text-align: center; }
        .photo-card img { max-width: 100%; height: 180px; object-fit: contain; background: #f1f5f9; border-radius: 4px; }
        .photo-title { font-size: 12px; font-weight: 600; margin-top: 6px; color: #475569; }
        .signatures { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-top: 40px; text-align: center; }
        .sig-title { font-weight: bold; font-size: 13px; }
        .sig-sub { font-size: 11px; color: #64748b; margin-top: 2px; }
        .sig-space { height: 60px; }
        @media print {
          body { padding: 0; }
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="evn-title">TẬP ĐOÀN ĐIỆN LỰC VIỆT NAM</div>
          <div style="font-size: 12px; color: #475569;">CÔNG TY ĐIỆN LỰC - ĐỘI QUẢN LÝ VẬN HÀNH</div>
          <div style="font-size: 11px; color: #64748b;">Mã đơn vị: ${record.maKV || 'PB1504'}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-weight: bold; font-size: 12px;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
          <div style="font-size: 11px; color: #475569;">Độc lập - Tự do - Hạnh phúc</div>
          <div style="font-size: 11px; color: #64748b;">Ngày kiểm tra: ${record.thoiGian || new Date().toLocaleDateString('vi-VN')}</div>
        </div>
      </div>

      <div class="doc-title">PHIẾU KẾT QUẢ KIỂM TRA ĐIỂM ĐO CÔNG TƠ</div>
      <div class="doc-subtitle">Số phiếu: PKT-${record.maKhachHang}-${record.stt} | Nhóm: ${record.phanNhomCongTacHienTruong}</div>

      <div class="grid-2">
        <div class="box">
          <h3>THÔNG TIN KHÁCH HÀNG & ĐỊA ĐIỂM</h3>
          <div class="row"><span class="label">Mã khách hàng:</span><span class="val">${record.maKhachHang}</span></div>
          <div class="row"><span class="label">Tên khách hàng:</span><span class="val">${record.tenKhachHang}</span></div>
          <div class="row"><span class="label">Địa chỉ KH:</span><span class="val">${record.diaChiKhachHang}</span></div>
          <div class="row"><span class="label">Điểm đo / Trạm:</span><span class="val">${record.diaChiDiemDo}</span></div>
          <div class="row"><span class="label">Số điện thoại:</span><span class="val">${record.soDienThoai || '---'}</span></div>
          <div class="row"><span class="label">Khu vực quản lý:</span><span class="val">${record.khuVuc}</span></div>
        </div>

        <div class="box">
          <h3>THÔNG SỐ KỸ THUẬT HỆ THỐNG ĐO ĐẾM</h3>
          <div class="row"><span class="label">Số No công tơ:</span><span class="val">${record.soNo}</span></div>
          <div class="row"><span class="label">Loại điện kế:</span><span class="val">${record.loaiDienKe}</span></div>
          <div class="row"><span class="label">Tỉ số biến dòng (TI):</span><span class="val">${record.tiSoTI}</span></div>
          <div class="row"><span class="label">Tỉ số biến áp (TU):</span><span class="val">${record.tiSoTU}</span></div>
          <div class="row"><span class="label">Hệ số nhân (HSN):</span><span class="val">${record.hsn}</span></div>
          <div class="row"><span class="label">Phụ lục V:</span><span class="val">${record.loaiDiemDoPhuLucV}</span></div>
          <div class="row"><span class="label">Loại trạm:</span><span class="val">${record.loaiTramChiTiet || record.loaiTram}</span></div>
        </div>
      </div>

      <div class="box" style="margin-bottom: 16px;">
        <h3>KẾT QUẢ KIỂM TRA HIỆN TRƯỜNG</h3>
        <div class="grid-2" style="margin-bottom: 0;">
          <div>
            <div class="row"><span class="label">Tình trạng kỹ thuật:</span><span class="val">${record.tinhTrang}</span></div>
            <div class="row"><span class="label">Tình trạng chì niêm:</span><span class="val">${record.chiNiem}</span></div>
            <div class="row"><span class="label">Người kiểm tra:</span><span class="val">${record.nguoiCapNhat || 'KTV Hiện trường'}</span></div>
          </div>
          <div>
            <div class="row"><span class="label">Kết quả xử lý:</span><span class="val status-badge">${record.ketQuaXuLy}</span></div>
            <div class="row"><span class="label">Ghi chú hiện trường:</span><span class="val">${record.ghiChu || 'Hoạt động bình thường theo quy trình'}</span></div>
            <div class="row"><span class="label">Thời điểm ghi nhận:</span><span class="val">${record.thoiGian || 'Chưa ghi nhận'}</span></div>
          </div>
        </div>
      </div>

      <div class="signatures">
        <div>
          <div class="sig-title">ĐẠI DIỆN KHÁCH HÀNG</div>
          <div class="sig-sub">(Ký và ghi rõ họ tên)</div>
          <div class="sig-space"></div>
        </div>
        <div>
          <div class="sig-title">NHÓM KIỂM TRA HIỆN TRƯỜNG</div>
          <div class="sig-sub">(Ký và ghi rõ họ tên)</div>
          <div class="sig-space"></div>
          <div style="font-size: 12px; font-weight: 600;">${record.nguoiCapNhat || ''}</div>
        </div>
        <div>
          <div class="sig-title">TRƯỞNG ĐƠN VỊ QUẢN LÝ</div>
          <div class="sig-sub">(Ký duyệt và đóng dấu)</div>
          <div class="sig-space"></div>
        </div>
      </div>

      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}

export const exportInspectionReportPDF = exportMeterInspectionPDF;
export const exportSingleMeterInspectionPDF = printMeterCard;

import { MeterRecord, StatsSummary } from '../types';
import seedData from '../data/seedMeters.json';
import * as XLSX from 'xlsx';

export const DEFAULT_SHEET_ID = '1DnNv_pxZ_RHrqUViyk9Mx3F_CF3Rs4hvcT72lBbnQWY';
export const DEFAULT_GID = '132272401';

export function parseCSVToRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      cell += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some(c => c.length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some(c => c.length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

export function parseCSVToMeterRecords(csvText: string): MeterRecord[] {
  const rows = parseCSVToRows(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map(h => h.trim().toLowerCase());
  
  // Find column indexes dynamically
  const findIdx = (names: string[], fallbackIdx: number): number => {
    for (const name of names) {
      const idx = headers.findIndex(h => h.includes(name.toLowerCase()));
      if (idx !== -1) return idx;
    }
    return fallbackIdx;
  };

  const idxStt = findIdx(['stt', 'số thứ tự'], 0);
  const idxMaKH = findIdx(['mã khách hàng', 'mã kh', 'makh'], 1);
  const idxTenKH = findIdx(['tên khách hàng', 'tên kh', 'tenkh'], 2);
  const idxDiaChiKH = findIdx(['địa chỉ khách hàng', 'địa chỉ kh'], 3);
  const idxDiaChiDiemDo = findIdx(['địa chỉ điểm đo', 'điểm đo'], 4);
  const idxDanhSo = findIdx(['danh số', 'danh so'], 5);
  const idxSDT = findIdx(['số điện thoại', 'sđt', 'phone'], 6);
  const idxSoNo = findIdx(['số no', 'no cong to', 'seri', 'số seri'], 7);
  const idxLoaiDK = findIdx(['loại điện kế', 'loại đk', 'loai dien ke'], 8);
  const idxTI = findIdx(['tỉ số ti', 'ti so ti', 'ti'], 9);
  const idxTU = findIdx(['tỉ số tu', 'ti so tu', 'tu'], 10);
  const idxHSN = findIdx(['hsn', 'hệ số nhân'], 11);
  const idxPhuLucV = findIdx(['phụ lục v', 'loại điểm đo theo phụ lục v', 'phulucv'], 12);
  const idxLoaiTram = findIdx(['loại trạm', 'loai tram'], 13);
  const idxKhuVuc = findIdx(['khu vực', 'khuvuc', 'địa bàn'], 14);
  const idxTinhTrang = findIdx(['tình trạng', 'tinhtrang'], 15);
  const idxChiNiem = findIdx(['chì niêm', 'chiniem', 'niêm chì'], 16);
  const idxHinhAnh = findIdx(['hình ảnh', 'hinhanh', 'ảnh trước'], 17);
  const idxGhiChu = findIdx(['ghi chú', 'ghichu'], 18);
  const idxUrl = findIdx(['url'], 19);
  const idxLinkHinhAnh = findIdx(['link hình ảnh', 'linkhinhanh'], 20);
  const idxHinhAnhSau = findIdx(['hình ảnh sau xử lý', 'ảnh sau'], 21);
  const idxUrl1 = findIdx(['url1'], 22);
  const idxLinkHinhAnhSau = findIdx(['link hình ảnh sau xử lý', 'link sau'], 23);
  const idxNguoiCapNhat = findIdx(['người cập nhật', 'ktv', 'nguoicapnhat'], 24);
  const idxThoiGian = findIdx(['thời gian', 'thoigian', 'ngày kiểm tra'], 25);
  const idxCapNhat = findIdx(['cập nhật'], 26);
  const idxKetQua = findIdx(['kết quả xử lý', 'ketquaxuly', 'kết quả'], 27);
  const idxNgay = findIdx(['ngày', 'ngay'], 28);
  const idxMonth = findIdx(['month', 'tháng', 'thang'], 29);
  const idxNam = findIdx(['năm', 'nam', 'year'], 30);
  const idxKhungGio = findIdx(['khung giờ', 'danh sách khung giờ'], 31);
  const idxPhanNhom = findIdx(['phân nhóm công tác', 'nhóm công tác', 'phân nhóm'], 32);
  const idxNhocCu = findIdx(['nhóm cũ'], 33);
  const idxMaKV = findIdx(['mã kv', 'makv'], 34);
  const idxLoaiTramChiTiet = findIdx(['trạm gián tiếp', 'loại trạm chi tiết'], 35);

  return rows.slice(1).map((r, i) => {
    const rawKetQua = r[idxKetQua] || '';
    let normalizedKetQua = rawKetQua;
    if (rawKetQua.toLowerCase().includes('đã xử lý')) {
      normalizedKetQua = 'Đã xử lý';
    } else if (rawKetQua.toLowerCase().includes('đề xuất')) {
      normalizedKetQua = 'Đã đề xuất xử lý';
    } else if (!rawKetQua || rawKetQua.trim() === '') {
      normalizedKetQua = 'Chưa xử lý';
    }

    const rawNgay = parseInt(r[idxNgay]) || 1;
    const rawMonth = parseInt(r[idxMonth]) || 8;
    const rawNam = parseInt(r[idxNam]) || 2026;

    return {
      id: `MTR-${i + 1}`,
      stt: parseInt(r[idxStt]) || (i + 1),
      maKhachHang: r[idxMaKH] || `KH${String(i + 1).padStart(6, '0')}`,
      tenKhachHang: r[idxTenKH] || 'Khách hàng',
      diaChiKhachHang: r[idxDiaChiKH] || '',
      diaChiDiemDo: r[idxDiaChiDiemDo] || '',
      danhSo: r[idxDanhSo] || '',
      soDienThoai: r[idxSDT] || '',
      soNo: r[idxSoNo] || '',
      loaiDienKe: r[idxLoaiDK] || 'Gian tiep',
      tiSoTI: r[idxTI] || '1/1',
      tiSoTU: r[idxTU] || '1/1',
      hsn: r[idxHSN] || '1',
      loaiDiemDoPhuLucV: r[idxPhuLucV] || 'Nhóm 2_Công tơ gián tiếp hạ thế',
      loaiTram: r[idxLoaiTram] || 'CD',
      khuVuc: r[idxKhuVuc] || 'Phú Mỹ',
      tinhTrang: r[idxTinhTrang] || 'Hoạt động bình thường',
      chiNiem: r[idxChiNiem] || 'Có',
      hinhAnh: r[idxHinhAnh] || '',
      linkHinhAnh: r[idxLinkHinhAnh] || '',
      ghiChu: r[idxGhiChu] || '',
      url: r[idxUrl] || '',
      hinhAnhSauXuLy: r[idxHinhAnhSau] || '',
      linkHinhAnhSauXuLy: r[idxLinkHinhAnhSau] || '',
      url1: r[idxUrl1] || '',
      nguoiCapNhat: r[idxNguoiCapNhat] || '',
      thoiGian: r[idxThoiGian] || '',
      capNhat: r[idxCapNhat] || '',
      ketQuaXuLy: normalizedKetQua,
      ngay: rawNgay,
      month: rawMonth,
      nam: rawNam,
      danhSachKhungGio: r[idxKhungGio] || '',
      phanNhomCongTacHienTruong: r[idxPhanNhom] || 'Chưa phân nhóm',
      nhomCu: r[idxNhocCu] || '',
      maKV: r[idxMaKV] || 'PB1504',
      loaiTramChiTiet: r[idxLoaiTramChiTiet] || (r[idxLoaiTram] === 'CD' ? 'Trạm Chuyên Dùng' : 'Trạm Công Cộng'),
      syncStatus: 'synced'
    };
  });
}

export async function fetchGoogleSheetCSV(sheetId: string = DEFAULT_SHEET_ID, gid: string = DEFAULT_GID): Promise<MeterRecord[]> {
  const exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
  
  try {
    const res = await fetch(exportUrl, {
      method: 'GET',
      headers: {
        'Accept': 'text/csv'
      },
      cache: 'no-cache'
    });

    if (!res.ok) {
      throw new Error(`Google Sheets HTTP Error: ${res.status} ${res.statusText}`);
    }

    const text = await res.text();
    if (!text || text.length < 50) {
      throw new Error('Dữ liệu Google Sheets trả về rỗng hoặc chưa được công khai.');
    }

    return parseCSVToMeterRecords(text);
  } catch (error) {
    console.warn('Could not fetch directly from Google Sheets CSV (using initial seed data fallback):', error);
    // Return embedded seed data if network or CORS fails
    return getInitialSeedRecords();
  }
}

export function parseExcelFile(file: File): Promise<MeterRecord[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const csvText = XLSX.utils.sheet_to_csv(worksheet);
        const records = parseCSVToMeterRecords(csvText);
        resolve(records);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

export const parseCSVToRecords = parseCSVToMeterRecords;
export const parseExcelFileToRecords = parseExcelFile;

export function getInitialSeedRecords(): MeterRecord[] {
  return (seedData as unknown as MeterRecord[]).map(item => ({
    ...item,
    syncStatus: 'synced' as const
  }));
}

export function calculateStats(records: MeterRecord[]): StatsSummary {
  let daKiemTra = 0;
  let chuaKiemTra = 0;
  let dangXuLy = 0;
  let coChiNiem = 0;
  let khongChiNiem = 0;
  let batThuongCount = 0;
  let dienKeMoDen = 0;
  let dienKeQuaHan = 0;
  let dienKeHuHong = 0;
  let matDongMatAp = 0;
  let khongKiemTraDuoc = 0;

  const groups = new Set<string>();

  records.forEach(r => {
    const kq = (r.ketQuaXuLy || '').toLowerCase();
    if (kq.includes('đã xử lý') || kq.includes('da xu ly')) {
      daKiemTra++;
    } else if (kq.includes('đang') || kq.includes('đề xuất')) {
      dangXuLy++;
    } else {
      chuaKiemTra++;
    }

    if (r.chiNiem === 'Có') {
      coChiNiem++;
    } else {
      khongChiNiem++;
    }

    if (r.tinhTrang && r.tinhTrang !== 'Hoạt động bình thường') {
      batThuongCount++;
      const tt = r.tinhTrang.toLowerCase();
      if (tt.includes('mờ') || tt.includes('đen')) dienKeMoDen++;
      if (tt.includes('quá hạn') || tt.includes('hạn')) dienKeQuaHan++;
      if (tt.includes('hư') || tt.includes('hỏng')) dienKeHuHong++;
      if (tt.includes('mất dòng') || tt.includes('mất áp')) matDongMatAp++;
      if (tt.includes('không kiểm tra được') || tt.includes('khóa cửa') || tt.includes('vắng')) khongKiemTraDuoc++;
    } else if (r.chiNiem === 'Không') {
      batThuongCount++;
    }

    if (r.phanNhomCongTacHienTruong) {
      groups.add(r.phanNhomCongTacHienTruong);
    }
  });

  const total = records.length;
  const tiLeHoanThanh = total > 0 ? Number(((daKiemTra / total) * 100).toFixed(1)) : 0;

  return {
    tongSoQuanLy: total,
    daKiemTra,
    chuaKiemTra,
    dangXuLy,
    tiLeHoanThanh,
    coChiNiem,
    khongChiNiem,
    batThuongCount,
    dienKeMoDen,
    dienKeQuaHan,
    dienKeHuHong,
    matDongMatAp,
    khongKiemTraDuoc,
    tongNhomCongTac: groups.size || 1
  };
}

export interface MeterRecord {
  id: string;
  stt: number;
  maKhachHang: string;
  tenKhachHang: string;
  diaChiKhachHang: string;
  diaChiDiemDo: string;
  danhSo: string;
  soDienThoai: string;
  soNo: string;
  loaiDienKe: string; // 'Gian tiep' | 'Truc tiep' | '1 pha' | '3 pha'
  tiSoTI: string; // '100/5', '1/1', '200/5', etc.
  tiSoTU: string; // '1/1', '22000/110', etc.
  hsn: string | number; // Hệ số nhân
  loaiDiemDoPhuLucV: string; // 'Nhóm 1_Công tơ gián tiếp trung thế', 'Nhóm 2_Công tơ gián tiếp hạ thế', 'Nhóm 3_Công tơ 3 pha trực tiếp', 'Nhóm 4_Công tơ 1 pha'
  loaiTram: string; // 'CD' | 'CC' | etc.
  khuVuc: string; // 'Phú Mỹ', 'Tân Thành', etc.
  tinhTrang: string; // 'Hoạt động bình thường', 'Điện kế mờ, đen màn hình', 'Chì niêm không có', etc.
  chiNiem: string; // 'Có' | 'Không' | 'Không kiểm tra được'
  hinhAnh?: string;
  linkHinhAnh?: string;
  hinhAnhSauXuLy?: string;
  linkHinhAnhSauXuLy?: string;
  ghiChu?: string;
  url?: string;
  url1?: string;
  nguoiCapNhat?: string;
  thoiGian?: string;
  capNhat?: string;
  ketQuaXuLy: string; // 'Đã xử lý' | 'đã xử lý' | 'Đã đề xuất xử lý' | 'Chưa xử lý' | 'Đang xử lý'
  ngay?: number;
  month?: number;
  nam?: number;
  danhSachKhungGio?: string;
  phanNhomCongTacHienTruong: string; // 'Nhóm 5: Phước-Hải (đi ngày 12-22/08/2026)', etc.
  nhomCu?: string;
  maKV?: string; // 'PB1504'
  loaiTramChiTiet?: string; // 'Trạm Gián tiếp hạ thế', 'Trạm đo đếm trực tiếp', 'Trạm 22KV Trung thế'
  chuoiGia?: string;
  // Sync status metadata
  syncStatus?: 'synced' | 'modified' | 'new';
  lastEditedAt?: string;
  editedBy?: string;
}

export interface FilterState {
  search: string;
  loaiDienKe: string;
  tiSoTI: string;
  tiSoTU: string;
  loaiDiemDoPhuLucV: string;
  loaiTram: string;
  loaiTramChiTiet: string;
  khuVuc: string;
  tinhTrang: string;
  chiNiem: string;
  ketQuaXuLy: string;
  phanNhom: string;
  tuan: string; // 'all' | '1' | '2' | '3' | '4' | custom date range
  month: string; // 'all' | '1' .. '12'
  nam: string; // 'all' | '2026'
  chiHienThiBatThuong: boolean; // only abnormal / defects
}

export interface StatsSummary {
  tongSoQuanLy: number;
  daKiemTra: number;
  chuaKiemTra: number;
  dangXuLy: number;
  tiLeHoanThanh: number;
  coChiNiem: number;
  khongChiNiem: number;
  batThuongCount: number;
  dienKeMoDen: number;
  dienKeQuaHan: number;
  dienKeHuHong: number;
  matDongMatAp: number;
  khongKiemTraDuoc: number;
  tongNhomCongTac: number;
}

export interface InspectionGroup {
  id: string;
  name: string;
  dateRange: string;
  inspectors: string[];
  totalAssigned: number;
  completed: number;
  completionRate: number;
}

export interface SyncConfig {
  sheetId: string;
  gid: string;
  sheetUrl: string;
  webAppUrl?: string; // Google Apps Script URL for 2-way sync
  autoSyncInterval: number; // in seconds (0 = off, 15, 30, 60, 300)
  lastSyncedAt?: Date;
  isSyncing: boolean;
  syncError?: string | null;
  lastSyncTime?: string;
}

export const DEFAULT_SYNC_CONFIG: SyncConfig = {
  sheetId: '1DnNv_pxZ_RHrqUViyk9Mx3F_CF3Rs4hvcT72lBbnQWY',
  gid: '132272401',
  sheetUrl: 'https://docs.google.com/spreadsheets/d/1DnNv_pxZ_RHrqUViyk9Mx3F_CF3Rs4hvcT72lBbnQWY/edit?gid=132272401',
  webAppUrl: '',
  autoSyncInterval: 30,
  isSyncing: false
};

export type ViewTab = 'dashboard' | 'table' | 'kanban' | 'schedule' | 'reports';

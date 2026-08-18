import { MeterRecord } from '../types';

export interface PendingChange {
  id: string;
  stt: number;
  maKhachHang: string;
  tenKhachHang: string;
  field: string;
  oldValue: any;
  newValue: any;
  timestamp: string;
  user: string;
}

export const APPS_SCRIPT_SAMPLE_CODE = `/**
 * =========================================================================
 * GOOGLE APPS SCRIPT ĐỒNG BỘ 2 CHIỀU CHO HỆ THỐNG KIỂM TRA CÔNG TƠ ĐIỆN LỰC
 * =========================================================================
 * Hướng dẫn cài đặt:
 * 1. Mở Google Sheet: Tiện ích mở rộng (Extensions) -> Apps Script
 * 2. Dán toàn bộ mã này vào file Code.gs và bấm Lưu (Ctrl+S)
 * 3. Bấm "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment)
 * 4. Chọn loại "Ứng dụng web" (Web app)
 * 5. Chọn: "Thực thi dưới dạng: Tôi (Me)", "Người có quyền truy cập: Bất kỳ ai (Anyone)"
 * 6. Bấm "Triển khai" và sao chép URL Web App dán vào phần cấu hình Đồng bộ trong chương trình!
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  
  try {
    var contents = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("TRẠM CHUYÊN DÙNG") || SpreadsheetApp.getActiveSheet();
    var action = contents.action;
    
    if (action === "updateRecord") {
      var record = contents.record;
      var data = sheet.getDataRange().getValues();
      var headers = data[0];
      
      // Tìm dòng theo STT hoặc Mã khách hàng
      var targetRow = -1;
      for (var i = 1; i < data.length; i++) {
        if (String(data[i][1]).trim() === String(record.maKhachHang).trim() || 
            parseInt(data[i][0]) === parseInt(record.stt)) {
          targetRow = i + 1;
          break;
        }
      }
      
      if (targetRow !== -1) {
        // Cập nhật các cột tương ứng
        if (record.tinhTrang !== undefined) sheet.getRange(targetRow, 16).setValue(record.tinhTrang);
        if (record.chiNiem !== undefined) sheet.getRange(targetRow, 17).setValue(record.chiNiem);
        if (record.ghiChu !== undefined) sheet.getRange(targetRow, 19).setValue(record.ghiChu);
        if (record.nguoiCapNhat !== undefined) sheet.getRange(targetRow, 25).setValue(record.nguoiCapNhat);
        if (record.thoiGian !== undefined) sheet.getRange(targetRow, 26).setValue(record.thoiGian);
        if (record.ketQuaXuLy !== undefined) sheet.getRange(targetRow, 28).setValue(record.ketQuaXuLy);
        if (record.phanNhomCongTacHienTruong !== undefined) sheet.getRange(targetRow, 33).setValue(record.phanNhomCongTacHienTruong);
        
        return ContentService.createTextOutput(JSON.stringify({
          status: "success",
          message: "Đã cập nhật dòng " + targetRow + " thành công!"
        })).setMimeType(ContentService.MimeType.JSON);
      } else {
        return ContentService.createTextOutput(JSON.stringify({
          status: "not_found",
          message: "Không tìm thấy Mã KH: " + record.maKhachHang
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      status: "unknown_action"
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      error: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("TRẠM CHUYÊN DÙNG") || SpreadsheetApp.getActiveSheet();
  var data = sheet.getDataRange().getValues();
  return ContentService.createTextOutput(JSON.stringify({
    status: "success",
    rowCount: data.length,
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}
`;

export async function syncRecordToGoogleSheet(
  webAppUrl: string,
  record: Partial<MeterRecord>
): Promise<{ success: boolean; message: string }> {
  if (!webAppUrl || !webAppUrl.startsWith('http')) {
    return {
      success: false,
      message: 'Chưa cấu hình URL Google Apps Script Web App.'
    };
  }

  try {
    const res = await fetch(webAppUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action: 'updateRecord',
        record: record
      })
    });

    const result = await res.json();
    if (result.status === 'success') {
      return { success: true, message: result.message || 'Đồng bộ Google Sheet thành công!' };
    } else {
      return { success: false, message: result.message || 'Lỗi từ Google Apps Script' };
    }
  } catch (err: any) {
    return {
      success: false,
      message: `Không thể kết nối đến Web App: ${err.message || err}`
    };
  }
}

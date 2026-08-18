import React, { useState } from 'react';
import { 
  X, 
  RefreshCw, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  ExternalLink, 
  FileCode, 
  ShieldCheck,
  Clock,
  Layers,
  Sparkles
} from 'lucide-react';
import { SyncConfig, MeterRecord } from '../types';
import { APPS_SCRIPT_SAMPLE_CODE, syncRecordToGoogleSheet } from '../utils/googleSheetsSync';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  syncConfig: SyncConfig;
  setSyncConfig: React.Dispatch<React.SetStateAction<SyncConfig>>;
  modifiedRecords: MeterRecord[];
  onSyncAllModified: () => Promise<void>;
  onRefreshFromSheet: () => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  isOpen,
  onClose,
  syncConfig,
  setSyncConfig,
  modifiedRecords,
  onSyncAllModified,
  onRefreshFromSheet
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'config' | 'queue' | 'script'>('config');
  const [testResult, setTestResult] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  if (!isOpen) return null;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_SAMPLE_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleTestConnection = async () => {
    if (!syncConfig.webAppUrl) {
      setTestResult('Vui lòng nhập URL Google Apps Script Web App trước khi kiểm tra.');
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await syncRecordToGoogleSheet(syncConfig.webAppUrl, {
        maKhachHang: 'TEST_PING',
        stt: 0
      });
      setTestResult(res.message || 'Kết nối thành công!');
    } catch (e: any) {
      setTestResult(`Lỗi: ${e.message || e}`);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-600 rounded-xl text-white">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold bg-emerald-900 text-emerald-300 px-2 py-0.5 rounded">
                GOOGLE SHEETS SYNC HUB
              </span>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mt-0.5">
                Cấu Hình Đồng Bộ Dữ Liệu 2 Chiều & Google Sheets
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

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 pt-2 text-xs font-medium">
          <button
            onClick={() => setActiveTab('config')}
            className={`px-4 py-2.5 border-b-2 font-bold transition ${
              activeTab === 'config' 
                ? 'border-blue-600 text-blue-600 bg-white rounded-t-lg' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Cấu Hình Kết Nối
          </button>

          <button
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2.5 border-b-2 font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'queue' 
                ? 'border-blue-600 text-blue-600 bg-white rounded-t-lg' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Hàng Đợi Sửa Đổi</span>
            {modifiedRecords.length > 0 && (
              <span className="bg-amber-500 text-slate-950 font-bold px-1.5 py-0.2 rounded-full text-[10px]">
                {modifiedRecords.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('script')}
            className={`px-4 py-2.5 border-b-2 font-bold transition flex items-center space-x-1 ${
              activeTab === 'script' 
                ? 'border-blue-600 text-blue-600 bg-white rounded-t-lg' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Mã Apps Script (Ghi Lại Sheet)</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 max-h-[70vh] overflow-y-auto text-xs space-y-4">
          {/* TAB 1: Config */}
          {activeTab === 'config' && (
            <div className="space-y-4">
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 text-blue-900 leading-relaxed">
                <h4 className="font-bold flex items-center gap-1 mb-1">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  Đồng Bộ Dữ Liệu Tự Động Với Google Sheets
                </h4>
                <p>
                  Chương trình tự động kết nối và đọc dữ liệu từ file Google Sheets của bạn. Bất kỳ thay đổi nào trên trang tính sẽ được tự động cập nhật vào chương trình theo chu kỳ đã chọn.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Google Sheet ID / URL Liên Kết
                </label>
                <input
                  type="text"
                  value={syncConfig.sheetId}
                  onChange={(e) => setSyncConfig(prev => ({ ...prev, sheetId: e.target.value }))}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-slate-800 focus:bg-white focus:outline-none focus:border-blue-500"
                  placeholder="Nhập ID Google Sheet..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Sheet GID (Tab ID)
                  </label>
                  <input
                    type="text"
                    value={syncConfig.gid}
                    onChange={(e) => setSyncConfig(prev => ({ ...prev, gid: e.target.value }))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-slate-800 focus:bg-white focus:outline-none focus:border-blue-500"
                    placeholder="132272401"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Chu Kỳ Tự Động Tải Lại
                  </label>
                  <select
                    value={syncConfig.autoSyncInterval}
                    onChange={(e) => setSyncConfig(prev => ({ ...prev, autoSyncInterval: Number(e.target.value) }))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
                  >
                    <option value={0}>Tắt tự động nạp</option>
                    <option value={15}>Mỗi 15 giây</option>
                    <option value={30}>Mỗi 30 giây (Khuyên dùng)</option>
                    <option value={60}>Mỗi 1 phút</option>
                    <option value={300}>Mỗi 5 phút</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  URL Web App Google Apps Script (Đồng bộ ghi ngược vào Sheet)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={syncConfig.webAppUrl || ''}
                    onChange={(e) => setSyncConfig(prev => ({ ...prev, webAppUrl: e.target.value }))}
                    className="flex-1 p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-slate-800 focus:bg-white focus:outline-none focus:border-blue-500"
                    placeholder="https://script.google.com/macros/s/.../exec"
                  />
                  <button
                    onClick={handleTestConnection}
                    disabled={isTesting}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg shrink-0 transition"
                  >
                    {isTesting ? 'Đang thử...' : 'Kiểm tra'}
                  </button>
                </div>
                {testResult && (
                  <p className="mt-1.5 text-xs text-blue-700 font-medium">{testResult}</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <a
                  href={`https://docs.google.com/spreadsheets/d/${syncConfig.sheetId}/edit?gid=${syncConfig.gid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline flex items-center gap-1 font-medium"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Mở trang tính Google Sheets
                </a>

                <button
                  onClick={() => {
                    onRefreshFromSheet();
                    onClose();
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition shadow-sm"
                >
                  Nạp Lại Dữ Liệu Ngay
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: Queue */}
          {activeTab === 'queue' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">
                  Có <strong>{modifiedRecords.length}</strong> điểm đo đã được chỉnh sửa tại chương trình cần ghi nhận:
                </span>
                {modifiedRecords.length > 0 && (
                  <button
                    onClick={onSyncAllModified}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-sm transition flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Đồng bộ tất cả lên Sheet</span>
                  </button>
                )}
              </div>

              {modifiedRecords.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  Tất cả dữ liệu đã được đồng bộ hoàn toàn với Google Sheets!
                </div>
              ) : (
                <div className="space-y-2">
                  {modifiedRecords.map(r => (
                    <div key={r.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-900">{r.tenKhachHang} ({r.maKhachHang})</div>
                        <div className="text-[11px] text-slate-500">
                          Nhóm: {r.phanNhomCongTacHienTruong} • Tình trạng: {r.tinhTrang} • KQ: {r.ketQuaXuLy}
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                        Đang chờ đẩy
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Script & Instructions */}
          {activeTab === 'script' && (
            <div className="space-y-4">
              <div className="bg-slate-900 text-slate-100 p-4 rounded-xl relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] text-slate-400">Mã Google Apps Script (Code.gs)</span>
                  <button
                    onClick={handleCopyScript}
                    className="flex items-center space-x-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] transition"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copied ? 'Đã chép!' : 'Sao chép mã'}</span>
                  </button>
                </div>
                <pre className="font-mono text-[11px] text-emerald-400 max-h-56 overflow-y-auto p-2 bg-slate-950 rounded-lg">
                  {APPS_SCRIPT_SAMPLE_CODE}
                </pre>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-900">
                <h4 className="font-bold text-xs mb-1.5">Cách triển khai trong 30 giây:</h4>
                <ol className="list-decimal list-inside space-y-1 text-xs">
                  <li>Mở file Google Sheet của bạn</li>
                  <li>Vào <strong>Tiện ích mở rộng (Extensions)</strong> &gt; <strong>Apps Script</strong></li>
                  <li>Dán toàn bộ mã ở trên vào và bấm <strong>Lưu (Ctrl + S)</strong></li>
                  <li>Bấm <strong>Triển khai (Deploy)</strong> &gt; <strong>Tùy chọn triển khai mới (New deployment)</strong> &gt; Chọn loại <strong>Web app</strong></li>
                  <li>Chọn <em>"Execute as: Me"</em> và <em>"Who has access: Anyone"</em> &gt; Bấm <strong>Deploy</strong></li>
                  <li>Sao chép URL Web App thu được và dán vào tab Cấu hình ở trên!</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  RefreshCw,
  Sliders,
  Lock,
  KeyRound,
  LogOut,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { TeacherSettings } from '../types';
import { updateTeacherPin } from '../utils/security';

interface TeacherSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TeacherSettings;
  onUpdateSettings: (newSettings: Partial<TeacherSettings>) => void;
  onResetLab: () => void;
  isTeacherAuthenticated: boolean;
  onLogout: () => void;
  unlockAllSteps: boolean;
  onToggleUnlockAllSteps: (val: boolean) => void;
}

const PRESET_MEDIUMS = [
  { name: 'Chân không / Không khí', n: 1.0 },
  { name: 'Nước', n: 1.33 },
  { name: 'Thủy tinh thường (Crown)', n: 1.5 },
  { name: 'Thạch anh (Quartz)', n: 1.46 },
  { name: 'Thủy tinh nặng (Flint)', n: 1.66 },
  { name: 'Kim cương', n: 2.42 },
];

export const TeacherSettingsModal: React.FC<TeacherSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetLab,
  isTeacherAuthenticated,
  onLogout,
  unlockAllSteps,
  onToggleUnlockAllSteps,
}) => {
  const [activeTab, setActiveTab] = useState<'pedagogy' | 'security'>('pedagogy');

  // Change PIN states
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMessage, setPinMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isChangingPin, setIsChangingPin] = useState(false);

  // STRICT SECURITY GUARD: Never render if not authenticated
  if (!isOpen || !isTeacherAuthenticated) return null;

  const handleChangePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMessage(null);
    setIsChangingPin(true);

    try {
      const res = await updateTeacherPin(currentPin, newPin, confirmPin);
      if (res.success) {
        setPinMessage({ type: 'success', text: 'Đã đổi mã PIN thành công.' });
        setCurrentPin('');
        setNewPin('');
        setConfirmPin('');
      } else {
        setPinMessage({ type: 'error', text: res.error || '❌ Đổi mã PIN thất bại.' });
      }
    } catch {
      setPinMessage({ type: 'error', text: '❌ Đã xảy ra lỗi khi cập nhật mã PIN.' });
    } finally {
      setIsChangingPin(false);
    }
  };

  const handlePerformLogout = () => {
    onLogout();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-slate-200 w-full max-w-xl rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-amber-50/70 border-b border-amber-100 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-100 text-amber-700 rounded-xl border border-amber-200 shadow-2xs">
              <ShieldCheck className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">CHẾ ĐỘ GIÁO VIÊN & QUẢN TRỊ VIÊN</h3>
              <p className="text-xs text-slate-500">Tùy biến điều kiện sư phạm, chiết suất và quản trị bảo mật</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePerformLogout}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all cursor-pointer"
              title="Đăng xuất giáo viên"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-700 border border-slate-200 transition-colors cursor-pointer"
              title="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50/80 px-6 pt-2 shrink-0">
          <button
            onClick={() => {
              setActiveTab('pedagogy');
              setPinMessage(null);
            }}
            className={`flex items-center space-x-2 pb-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'pedagogy'
                ? 'border-amber-600 text-amber-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>CẤU HÌNH SƯ PHẠM & QUANG HỌC</span>
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center space-x-2 pb-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'security'
                ? 'border-amber-600 text-amber-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>🔐 BẢO MẬT GIÁO VIÊN</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto bg-white">
          {activeTab === 'pedagogy' && (
            <>
              {/* CARD MỞ KHÓA 6 BƯỚC (CHẾ ĐỘ GIẢNG DẠY) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200/90 shadow-2xs space-y-3 transition-all">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 uppercase tracking-wide">
                        Chế độ giảng dạy
                      </span>
                      <h4 className="font-bold text-sm sm:text-base text-slate-900">
                        MỞ KHÓA 6 BƯỚC
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-md">
                      Cho phép giáo viên truy cập trực tiếp bất kỳ bước nào trong quy trình 6 bước mà không cần hoàn thành tuần tự.
                    </p>
                  </div>

                  {/* Single Toggle Switch */}
                  <div className="flex items-center space-x-3 shrink-0 self-start sm:self-center">
                    <div className="text-right">
                      <span
                        className={`text-xs font-bold block ${
                          unlockAllSteps ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {unlockAllSteps ? 'ĐANG BẬT' : 'ĐANG TẮT'}
                      </span>
                      <span
                        className={`text-[11px] font-semibold flex items-center gap-1 ${
                          unlockAllSteps ? 'text-emerald-800' : 'text-slate-600'
                        }`}
                      >
                        {unlockAllSteps ? '🔓 ĐÃ MỞ KHÓA 6 BƯỚC' : '🔒 CHẾ ĐỘ TUẦN TỰ'}
                      </span>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={unlockAllSteps}
                      onClick={() => onToggleUnlockAllSteps(!unlockAllSteps)}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-500/30 ${
                        unlockAllSteps ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    >
                      <span className="sr-only">Bật tắt mở khóa 6 bước</span>
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                          unlockAllSteps ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Pedagogical Switches */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Cấu hình luồng sư phạm</h4>

                <div className="space-y-2">
                  <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-slate-300 hover:bg-slate-100/60 transition-colors">
                    <div>
                      <div className="text-sm font-semibold text-slate-800">Bắt buộc học sinh dự đoán trước</div>
                      <div className="text-xs text-slate-500">Khóa tính năng đo đạc cho tới khi học sinh hoàn thành dự đoán</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.forcePrediction}
                      onChange={(e) => onUpdateSettings({ forcePrediction: e.target.checked })}
                      className="w-5 h-5 rounded bg-white border-slate-300 text-amber-600 focus:ring-amber-500/30"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-slate-300 hover:bg-slate-100/60 transition-colors">
                    <div>
                      <div className="text-sm font-semibold text-slate-800">Hiển thị đáp án ngay</div>
                      <div className="text-xs text-slate-500">Hiện phản hồi đúng/sai và gợi ý nhanh cho mọi câu hỏi</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.showAnswers}
                      onChange={(e) => onUpdateSettings({ showAnswers: e.target.checked })}
                      className="w-5 h-5 rounded bg-white border-slate-300 text-amber-600 focus:ring-amber-500/30"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-slate-300 hover:bg-slate-100/60 transition-colors">
                    <div>
                      <div className="text-sm font-semibold text-slate-800">Mở khóa công thức sớm</div>
                      <div className="text-xs text-slate-500">Hiển thị định luật Snell ngay từ đầu thay vì yêu cầu hoàn thành phân tích</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.showFormulaEarly}
                      onChange={(e) => onUpdateSettings({ showFormulaEarly: e.target.checked })}
                      className="w-5 h-5 rounded bg-white border-slate-300 text-amber-600 focus:ring-amber-500/30"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-slate-300 hover:bg-slate-100/60 transition-colors">
                    <div>
                      <div className="text-sm font-semibold text-slate-800">Cho phép làm lại nhiều lần</div>
                      <div className="text-xs text-slate-500">Học sinh có thể chỉnh sửa dự đoán và đo lại bất kì lúc nào</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.allowRetake}
                      onChange={(e) => onUpdateSettings({ allowRetake: e.target.checked })}
                      className="w-5 h-5 rounded bg-white border-slate-300 text-amber-600 focus:ring-amber-500/30"
                    />
                  </label>
                </div>
              </div>

              {/* Optical Mediums Customization */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Tùy biến môi trường quang học</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Medium 1 */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <label className="text-xs font-bold text-slate-700">Môi trường 1 (Tới)</label>
                    <select
                      value={settings.customN1}
                      onChange={(e) => {
                        const nVal = parseFloat(e.target.value);
                        const found = PRESET_MEDIUMS.find((m) => m.n === nVal);
                        onUpdateSettings({
                          customN1: nVal,
                          medium1Name: found ? found.name : 'Môi trường 1',
                        });
                      }}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                    >
                      {PRESET_MEDIUMS.map((m) => (
                        <option key={`m1-${m.name}`} value={m.n}>
                          {m.name} (n = {m.n})
                        </option>
                      ))}
                    </select>
                    <div className="text-[11px] text-slate-500 font-mono">
                      n₁ = {settings.customN1.toFixed(2)}
                    </div>
                  </div>

                  {/* Medium 2 */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <label className="text-xs font-bold text-slate-700">Môi trường 2 (Khúc xạ)</label>
                    <select
                      value={settings.customN2}
                      onChange={(e) => {
                        const nVal = parseFloat(e.target.value);
                        const found = PRESET_MEDIUMS.find((m) => m.n === nVal);
                        onUpdateSettings({
                          customN2: nVal,
                          medium2Name: found ? found.name : 'Môi trường 2',
                        });
                      }}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                    >
                      {PRESET_MEDIUMS.map((m) => (
                        <option key={`m2-${m.name}`} value={m.n}>
                          {m.name} (n = {m.n})
                        </option>
                      ))}
                    </select>
                    <div className="text-[11px] text-slate-500 font-mono">
                      n₂ = {settings.customN2.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center flex-wrap gap-2">
                <button
                  onClick={() => {
                    onUpdateSettings({
                      forcePrediction: true,
                      showAnswers: false,
                      showFormulaEarly: false,
                      allowRetake: true,
                      showSampleData: false,
                      customN1: 1.0,
                      customN2: 1.5,
                      medium1Name: 'KHÔNG KHÍ',
                      medium2Name: 'THỦY TINH',
                    });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium border border-slate-200 transition-colors cursor-pointer"
                >
                  Khôi phục mặc định
                </button>

                <button
                  onClick={() => {
                    onResetLab();
                    onClose();
                  }}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Đặt lại toàn bộ phòng thí nghiệm</span>
                </button>
              </div>
            </>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              {/* Security & PIN Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-amber-100 text-amber-700 rounded-lg border border-amber-200">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide">🔐 BẢO MẬT GIÁO VIÊN</h4>
                    <p className="text-xs text-slate-500">
                      Cập nhật mã PIN bảo mật để bảo vệ các thiết lập sư phạm
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePinSubmit} className="space-y-3.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Nhập PIN hiện tại
                    </label>
                    <input
                      type="password"
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value)}
                      placeholder="Nhập PIN hiện tại"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 shadow-2xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        Nhập PIN mới (tối thiểu 4 ký tự)
                      </label>
                      <input
                        type="password"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder="Nhập PIN mới"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 shadow-2xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        Xác nhận PIN mới
                      </label>
                      <input
                        type="password"
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value)}
                        placeholder="Xác nhận PIN mới"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 shadow-2xs"
                      />
                    </div>
                  </div>

                  {pinMessage && (
                    <div
                      className={`flex items-center space-x-2 p-3 rounded-xl text-xs border ${
                        pinMessage.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-rose-50 border-rose-200 text-rose-700'
                      }`}
                    >
                      {pinMessage.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      )}
                      <span className="font-semibold">{pinMessage.text}</span>
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={isChangingPin}
                      className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 active:scale-98 text-white font-bold text-xs shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{isChangingPin ? 'Đang lưu...' : 'Đổi mã PIN'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Session Management */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Phiên đăng nhập giáo viên</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Đăng xuất khi rời khỏi thiết bị. Lần sau muốn mở chế độ giáo viên phải nhập lại PIN.
                    </p>
                  </div>
                  <button
                    onClick={handlePerformLogout}
                    className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-xs active:scale-98 shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>🔒 ĐĂNG XUẤT GIÁO VIÊN</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-6 py-3.5 bg-slate-50 border-t border-slate-200 shrink-0">
          <button
            onClick={handlePerformLogout}
            className="flex items-center space-x-1.5 text-xs text-slate-500 hover:text-rose-600 font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>🔒 Đăng xuất giáo viên</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-amber-600 hover:bg-amber-500 active:scale-98 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
          >
            Lưu & Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

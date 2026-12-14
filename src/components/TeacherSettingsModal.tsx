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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17243A]/45 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-[#D9E7F5] w-full max-w-xl rounded-[22px] shadow-[var(--pl-shadow-elevated)] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-[#F7FAFE] border-b border-[#D9E7F5] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-[#EAF6FF] text-[#1557C0] border border-[#B6D3EE] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[#17243A] text-sm sm:text-base truncate">
                CHẾ ĐỘ GIÁO VIÊN &amp; QUẢN TRỊ
              </h3>
              <p className="text-xs text-[#53647D] truncate">
                Tùy biến điều kiện sư phạm, chiết suất và quản trị bảo mật
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePerformLogout}
              className="phys-btn phys-btn-danger-soft text-xs px-3 min-h-[36px]"
              title="Đăng xuất giáo viên"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-[10px] bg-white hover:bg-[#EAF6FF] text-[#53647D] hover:text-[#17243A] border border-[#D9E7F5] transition-colors cursor-pointer"
              title="Đóng"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#D9E7F5] bg-white px-5 sm:px-6 pt-2 gap-2 overflow-x-auto no-scrollbar shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('pedagogy');
              setPinMessage(null);
            }}
            className={`flex items-center gap-2 pb-3 pt-1 px-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'pedagogy'
                ? 'border-[#1557C0] text-[#1557C0]'
                : 'border-transparent text-[#53647D] hover:text-[#17243A]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 shrink-0" />
            <span>CẤU HÌNH SƯ PHẠM &amp; QUANG HỌC</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 pb-3 pt-1 px-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'security'
                ? 'border-[#1557C0] text-[#1557C0]'
                : 'border-transparent text-[#53647D] hover:text-[#17243A]'
            }`}
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>BẢO MẬT GIÁO VIÊN</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto bg-white flex-1">
          {activeTab === 'pedagogy' && (
            <>
              {/* CARD MỞ KHÓA 6 BƯỚC (CHẾ ĐỘ GIẢNG DẠY) */}
              <div className="p-4 sm:p-5 rounded-[18px] bg-[#EAF6FF]/75 border border-[#B6D3EE] space-y-3 transition-all">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] font-bold text-[#0284C7] uppercase tracking-wider">
                      Chế độ giảng dạy
                    </div>
                    <h4 className="font-bold text-sm sm:text-base text-[#17243A]">
                      MỞ KHÓA 6 BƯỚC
                    </h4>
                    <p className="text-xs text-[#53647D] leading-relaxed max-w-md">
                      Cho phép giáo viên truy cập trực tiếp bất kỳ bước nào trong quy trình 6 bước mà không cần hoàn thành tuần tự.
                    </p>
                  </div>

                  {/* Single Toggle Switch */}
                  <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                    <div className="text-left sm:text-right">
                      <span
                        className={`text-xs font-bold block ${
                          unlockAllSteps ? 'text-[#16A36A]' : 'text-[#53647D]'
                        }`}
                      >
                        {unlockAllSteps ? 'ĐANG BẬT' : 'ĐANG TẮT'}
                      </span>
                      <span
                        className={`text-[11px] font-semibold block ${
                          unlockAllSteps ? 'text-[#166534]' : 'text-[#7B8CA3]'
                        }`}
                      >
                        {unlockAllSteps ? 'Đã mở khóa 6 bước' : 'Chế độ tuần tự'}
                      </span>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={unlockAllSteps}
                      onClick={() => onToggleUnlockAllSteps(!unlockAllSteps)}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#1557C0]/30 ${
                        unlockAllSteps ? 'bg-[#16A36A]' : 'bg-[#B6D3EE]'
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
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7B8CA3]">
                  Cấu hình luồng sư phạm
                </h4>

                <div className="space-y-2.5">
                  <label className="flex items-center justify-between gap-3 p-3.5 phys-subpanel cursor-pointer hover:border-[#49A8E8] transition-colors">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#17243A]">Bắt buộc học sinh dự đoán trước</div>
                      <div className="text-xs text-[#53647D]">Khóa tính năng đo đạc cho tới khi học sinh hoàn thành dự đoán</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.forcePrediction}
                      onChange={(e) => onUpdateSettings({ forcePrediction: e.target.checked })}
                      className="w-5 h-5 rounded border-[#B6D3EE] text-[#1557C0] focus:ring-[#49A8E8] shrink-0"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 p-3.5 phys-subpanel cursor-pointer hover:border-[#49A8E8] transition-colors">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#17243A]">Hiển thị đáp án ngay</div>
                      <div className="text-xs text-[#53647D]">Hiện phản hồi đúng/sai và gợi ý nhanh cho mọi câu hỏi</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.showAnswers}
                      onChange={(e) => onUpdateSettings({ showAnswers: e.target.checked })}
                      className="w-5 h-5 rounded border-[#B6D3EE] text-[#1557C0] focus:ring-[#49A8E8] shrink-0"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 p-3.5 phys-subpanel cursor-pointer hover:border-[#49A8E8] transition-colors">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#17243A]">Mở khóa công thức sớm</div>
                      <div className="text-xs text-[#53647D]">Hiển thị định luật Snell ngay từ đầu thay vì yêu cầu hoàn thành phân tích</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.showFormulaEarly}
                      onChange={(e) => onUpdateSettings({ showFormulaEarly: e.target.checked })}
                      className="w-5 h-5 rounded border-[#B6D3EE] text-[#1557C0] focus:ring-[#49A8E8] shrink-0"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 p-3.5 phys-subpanel cursor-pointer hover:border-[#49A8E8] transition-colors">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#17243A]">Cho phép làm lại nhiều lần</div>
                      <div className="text-xs text-[#53647D]">Học sinh có thể chỉnh sửa dự đoán và đo lại bất kì lúc nào</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.allowRetake}
                      onChange={(e) => onUpdateSettings({ allowRetake: e.target.checked })}
                      className="w-5 h-5 rounded border-[#B6D3EE] text-[#1557C0] focus:ring-[#49A8E8] shrink-0"
                    />
                  </label>
                </div>
              </div>

              {/* Optical Mediums Customization */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7B8CA3]">
                  Tùy biến môi trường quang học
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Medium 1 */}
                  <div className="phys-subpanel p-3.5 space-y-2">
                    <label className="text-xs font-bold text-[#17243A] block">Môi trường 1 (Tới)</label>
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
                      className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#D9E7F5] rounded-[10px] text-xs text-[#17243A] focus:outline-none focus:border-[#1557C0]"
                    >
                      {PRESET_MEDIUMS.map((m) => (
                        <option key={`m1-${m.name}`} value={m.n}>
                          {m.name} (n = {m.n})
                        </option>
                      ))}
                    </select>
                    <div className="text-xs text-[#1557C0] font-semibold phys-metric">
                      n₁ = {settings.customN1.toFixed(2)}
                    </div>
                  </div>

                  {/* Medium 2 */}
                  <div className="phys-subpanel p-3.5 space-y-2">
                    <label className="text-xs font-bold text-[#17243A] block">Môi trường 2 (Khúc xạ)</label>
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
                      className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#D9E7F5] rounded-[10px] text-xs text-[#17243A] focus:outline-none focus:border-[#1557C0]"
                    >
                      {PRESET_MEDIUMS.map((m) => (
                        <option key={`m2-${m.name}`} value={m.n}>
                          {m.name} (n = {m.n})
                        </option>
                      ))}
                    </select>
                    <div className="text-xs text-[#0284C7] font-semibold phys-metric">
                      n₂ = {settings.customN2.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-3 border-t border-[#D9E7F5] flex justify-between items-center flex-wrap gap-2">
                <button
                  type="button"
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
                  className="phys-btn phys-btn-secondary text-xs"
                >
                  Khôi phục mặc định
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onResetLab();
                    onClose();
                  }}
                  className="phys-btn phys-btn-danger-soft text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  <span>Đặt lại toàn bộ phòng thí nghiệm</span>
                </button>
              </div>
            </>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              {/* Security & PIN Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-[10px] bg-[#EAF6FF] text-[#1557C0] border border-[#B6D3EE] flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#17243A] uppercase tracking-wide">
                      BẢO MẬT GIÁO VIÊN
                    </h4>
                    <p className="text-xs text-[#53647D]">
                      Cập nhật mã PIN bảo mật để bảo vệ các thiết lập sư phạm
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePinSubmit} className="phys-subpanel space-y-3.5 p-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#17243A] block">
                      Nhập PIN hiện tại
                    </label>
                    <input
                      type="password"
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value)}
                      placeholder="Nhập PIN hiện tại"
                      className="w-full min-h-[42px] px-3.5 py-2.5 bg-white border border-[#D9E7F5] rounded-[12px] text-xs sm:text-sm text-[#17243A] placeholder:text-[#7B8CA3] focus:outline-none focus:border-[#1557C0]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#17243A] block">
                        Nhập PIN mới (tối thiểu 4 ký tự)
                      </label>
                      <input
                        type="password"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder="Nhập PIN mới"
                        className="w-full min-h-[42px] px-3.5 py-2.5 bg-white border border-[#D9E7F5] rounded-[12px] text-xs sm:text-sm text-[#17243A] placeholder:text-[#7B8CA3] focus:outline-none focus:border-[#1557C0]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#17243A] block">
                        Xác nhận PIN mới
                      </label>
                      <input
                        type="password"
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value)}
                        placeholder="Xác nhận PIN mới"
                        className="w-full min-h-[42px] px-3.5 py-2.5 bg-white border border-[#D9E7F5] rounded-[12px] text-xs sm:text-sm text-[#17243A] placeholder:text-[#7B8CA3] focus:outline-none focus:border-[#1557C0]"
                      />
                    </div>
                  </div>

                  {pinMessage && (
                    <div
                      className={`flex items-center gap-2 p-3 rounded-[12px] text-xs border ${
                        pinMessage.type === 'success'
                          ? 'bg-[#ECFDF5] border-[#BCEAD5] text-[#166534]'
                          : 'bg-[#FFF1F3] border-[#F7C7CF] text-[#B4233C]'
                      }`}
                    >
                      {pinMessage.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#16A36A]" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 text-[#DC4C64]" />
                      )}
                      <span className="font-semibold">{pinMessage.text}</span>
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={isChangingPin}
                      className="phys-btn phys-btn-primary text-xs"
                    >
                      <KeyRound className="w-3.5 h-3.5 shrink-0" />
                      <span>{isChangingPin ? 'Đang lưu...' : 'Đổi mã PIN'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Session Management */}
              <div className="phys-subpanel p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#17243A] uppercase tracking-wider">
                      Phiên đăng nhập giáo viên
                    </h4>
                    <p className="text-xs text-[#53647D] mt-0.5">
                      Đăng xuất khi rời khỏi thiết bị. Lần sau muốn mở chế độ giáo viên phải nhập lại PIN.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handlePerformLogout}
                    className="phys-btn phys-btn-danger text-xs shrink-0"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>ĐĂNG XUẤT GIÁO VIÊN</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center gap-3 px-5 sm:px-6 py-3.5 bg-[#F7FAFE] border-t border-[#D9E7F5] shrink-0">
          <button
            type="button"
            onClick={handlePerformLogout}
            className="flex items-center gap-1.5 text-xs text-[#53647D] hover:text-[#DC4C64] font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Đăng xuất giáo viên</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="phys-btn phys-btn-primary text-xs px-5"
          >
            Lưu &amp; Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

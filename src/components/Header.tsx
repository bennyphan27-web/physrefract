import React from 'react';
import { LabStep } from '../types';
import { Compass, RotateCcw, ShieldCheck, HelpCircle, Sparkles, Layers, BookOpen, LogOut } from 'lucide-react';
import logoUrl from '../assets/logo.svg';

interface HeaderProps {
  currentTab: 'exp1' | 'exp2' | 'workflow';
  onTabChange: (tab: 'exp1' | 'exp2' | 'workflow') => void;
  currentStep: LabStep;
  onStepChange: (step: LabStep) => void;
  onOpenTeacherSettings: () => void;
  onOpenSGKModal: () => void;
  onResetLab: () => void;
  isTeacherAuthenticated?: boolean;
  unlockAllSteps?: boolean;
  onLogoutTeacher?: () => void;
  completedSteps?: LabStep[];
}

export const STEPS: { id: LabStep; label: string; icon: string }[] = [
  { id: 'predict', label: 'Dự đoán', icon: '①' },
  { id: 'experiment', label: 'Thí nghiệm', icon: '②' },
  { id: 'measure', label: 'Quan sát và đo đạc', icon: '③' },
  { id: 'analyze', label: 'Phân tích', icon: '④' },
  { id: 'conclusion', label: 'Kết luận', icon: '⑤' },
  { id: 'apply', label: 'Vận dụng', icon: '⑥' },
];

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  currentStep,
  onStepChange,
  onOpenTeacherSettings,
  onOpenSGKModal,
  onResetLab,
  isTeacherAuthenticated,
  unlockAllSteps,
  onLogoutTeacher,
  completedSteps,
}) => {
  return (
    <header className="bg-white/90 border-b border-pink-200/80 backdrop-blur-md sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 space-y-2.5 sm:space-y-3">
        {/* Top Laboratory Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand Identity */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-sm shadow-pink-500/10 flex items-center justify-center shrink-0 border border-pink-200/70 bg-white">
              <img
                src={logoUrl}
                alt="PhysRefract Logo"
                className="w-full h-full object-contain"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src !== '/logo.svg') {
                    target.src = '/logo.svg';
                  } else if (target.src !== '/LOGO.svg') {
                    target.src = '/LOGO.svg';
                  }
                }}
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col justify-center">
              {/* Line 1: PhysRefract · KHTN 9 • KHÚC XẠ ÁNH SÁNG */}
              <div className="flex items-center flex-wrap gap-x-2">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 font-['Outfit',sans-serif]">
                  PhysRefract
                </span>
                <span className="text-pink-300 text-xs select-none">·</span>
                <span className="text-xs sm:text-sm font-semibold text-pink-700 tracking-normal">
                  KHTN 9 • KHÚC XẠ ÁNH SÁNG
                </span>
              </div>

              {/* Line 2: PHÒNG THÍ NGHIỆM KHÚC XẠ ÁNH SÁNG | Tác giả Badge */}
              <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-500 leading-tight mt-0.5">
                <span className="font-semibold text-slate-700 tracking-wide text-[11px] sm:text-xs">
                  PHÒNG THÍ NGHIỆM KHÚC XẠ ÁNH SÁNG
                </span>
                <span className="text-pink-300 font-light select-none hidden sm:inline">|</span>
                {/* PROMINENT AUTHOR BADGE / CHIP */}
                <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-lg border border-[#F9A8D4] bg-gradient-to-r from-[#FCE7F3] to-[#F3E8FF] shadow-2xs text-[11px] sm:text-xs">
                  <span className="text-pink-600 font-bold select-none text-[10px]">✦</span>
                  <span className="text-pink-800 font-medium">Tác giả:</span>
                  <span className="font-bold text-[#9D174D] tracking-wide">Phan Đặng Thảo Nguyên</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Header Actions (Pastel Styled) */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onOpenSGKModal}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#E0F2FE]/80 hover:bg-[#BAE6FD] text-[#0369A1] hover:text-[#0C4A6E] border border-[#BAE6FD] text-xs font-semibold transition-all shadow-2xs cursor-pointer"
              title="Xem đối chiếu SGK KHTN 9"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#0284C7]" />
              <span className="hidden sm:inline">Bảng SGK</span>
            </button>

            <button
              onClick={onOpenTeacherSettings}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shadow-2xs cursor-pointer ${
                isTeacherAuthenticated
                  ? 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE]'
                  : 'bg-[#F5F3FF] hover:bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]'
              }`}
              title="Mở bảng điều khiển giáo viên"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Chế độ giáo viên</span>
              {isTeacherAuthenticated && (
                <>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      unlockAllSteps ? 'bg-emerald-500 animate-pulse' : 'bg-purple-400'
                    }`}
                    title={unlockAllSteps ? 'Đang bật mở khóa 6 bước' : 'Đang ở chế độ tuần tự'}
                  />
                  <span
                    className={`hidden md:inline-flex px-1.5 py-0.2 rounded text-[10px] font-bold border ${
                      unlockAllSteps
                        ? 'bg-[#D1FAE5] text-[#065F46] border-[#A7F3D0]'
                        : 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE]'
                    }`}
                  >
                    {unlockAllSteps ? '6 bước 🔓' : 'Tuần tự 🔒'}
                  </span>
                </>
              )}
            </button>

            {isTeacherAuthenticated && onLogoutTeacher && (
              <button
                onClick={onLogoutTeacher}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#FFE4E6]/80 hover:bg-[#FECDD3] text-[#BE123C] border border-[#FECDD3] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                title="🔒 Đăng xuất khỏi quyền giáo viên"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            )}

            <button
              onClick={onResetLab}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50/80 text-slate-600 hover:text-rose-700 border border-pink-200/80 hover:border-rose-300 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
              title="Đặt lại toàn bộ trạng thái ban đầu"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Đặt lại</span>
            </button>
          </div>
        </div>

        {/* Major Experiment Mode Tabs (Pastel Styled) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center space-x-1.5 p-1 bg-white/80 border border-pink-200/70 rounded-xl overflow-x-auto max-w-full shadow-2xs">
            <button
              onClick={() => onTabChange('exp1')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                currentTab === 'exp1'
                  ? 'bg-emerald-100 text-emerald-950 font-bold border border-emerald-300 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50/60 font-medium'
              }`}
            >
              <span className="px-1.5 py-0.2 rounded bg-emerald-200/70 text-emerald-900 text-[10px] font-bold">TN 1</span>
              <span>Hiện tượng khúc xạ ánh sáng</span>
            </button>

            <button
              onClick={() => onTabChange('exp2')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                currentTab === 'exp2'
                  ? 'bg-cyan-100 text-cyan-950 font-bold border border-cyan-300 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-cyan-50/60 font-medium'
              }`}
            >
              <span className="px-1.5 py-0.2 rounded bg-cyan-200/70 text-cyan-900 text-[10px] font-bold">TN 2</span>
              <span>Quan hệ góc tới và góc khúc xạ</span>
            </button>

            <button
              onClick={() => onTabChange('workflow')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                currentTab === 'workflow'
                  ? 'bg-purple-100 text-purple-950 font-bold border border-purple-300 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/60 font-medium'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>Quy trình nghiên cứu</span>
            </button>
          </div>

          {/* Progress Timeline Stepper (6 steps - Pastel Colored) */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 text-xs font-semibold max-w-full overflow-x-auto py-0.5">
            {STEPS.map((s, idx) => {
              const isCurrent = currentStep === s.id;
              const stepIndex = STEPS.findIndex((x) => x.id === currentStep);
              const isPast = idx < stepIndex;
              const isCompleted = completedSteps ? completedSteps.includes(s.id) : isPast;

              // When Teacher Mode is ON and "Mở khóa 6 bước" is ON: ALL 6 steps are immediately unlocked!
              // When Teacher Mode is ON but "Mở khóa 6 bước" is OFF: Teacher experiences normal sequential steps!
              // In Student Mode: Keep strict sequential logic (accessible if current, completed, step 0, or prior step completed)
              const isTeacherUnlocked = !!isTeacherAuthenticated && !!unlockAllSteps;

              const isAccessible =
                isTeacherUnlocked ||
                isCurrent ||
                isCompleted ||
                idx === 0 ||
                (idx > 0 && !!completedSteps && completedSteps.includes(STEPS[idx - 1].id));

              // Pastel theme per step:
              // 0: Peach (#FEF3C7, #92400E)
              // 1: Cyan (#CFFAFE, #155E75)
              // 2: Blue (#DBEAFE, #1E40AF)
              // 3: Lavender (#EDE9FE, #5B21B6)
              // 4: Mint (#D1FAE5, #065F46)
              // 5: Pink (#FCE7F3, #9D174D)
              const stepPastelActiveStyles = [
                'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
                'bg-[#CFFAFE] text-[#155E75] border-[#67E8F9]',
                'bg-[#DBEAFE] text-[#1E40AF] border-[#93C5FD]',
                'bg-[#EDE9FE] text-[#5B21B6] border-[#C4B5FD]',
                'bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]',
                'bg-[#FCE7F3] text-[#9D174D] border-[#F472B6]',
              ];

              return (
                <React.Fragment key={s.id}>
                  <button
                    onClick={() => {
                      if (isAccessible) {
                        onStepChange(s.id);
                      }
                    }}
                    disabled={!isAccessible}
                    className={`flex items-center space-x-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg transition-all text-[11px] sm:text-xs whitespace-nowrap ${
                      isCurrent
                        ? `${stepPastelActiveStyles[idx]} font-bold shadow-2xs border`
                        : isCompleted
                        ? 'text-emerald-800 hover:text-emerald-950 bg-emerald-50/70 border border-emerald-200/80 font-semibold cursor-pointer'
                        : isTeacherUnlocked
                        ? 'text-slate-700 hover:text-pink-900 hover:bg-pink-50/70 bg-white/90 border border-pink-200/70 font-medium cursor-pointer shadow-2xs'
                        : 'text-slate-400 bg-white/40 border border-pink-100/50 cursor-not-allowed opacity-50'
                    }`}
                    title={
                      isTeacherUnlocked
                        ? `Bước ${idx + 1}: ${s.label} (Đã mở khóa - Chế độ GV)`
                        : isTeacherAuthenticated
                        ? `Bước ${idx + 1}: ${s.label} (Chế độ tuần tự - Bật "Mở khóa 6 bước" trong Cài đặt GV để tự do truy cập)`
                        : isAccessible
                        ? `Bước ${idx + 1}: ${s.label}`
                        : `Bước ${idx + 1}: ${s.label} (Cần hoàn thành bước trước)`
                    }
                  >
                    <span className="font-bold font-mono text-[11px] sm:text-xs">{s.icon}</span>
                    <span>{s.label}</span>
                  </button>
                  {idx < STEPS.length - 1 && (
                    <span className="text-pink-300 font-mono text-[10px] sm:text-xs select-none">→</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};

import React from 'react';
import { LabStep } from '../types';
import {
  RotateCcw,
  ShieldCheck,
  Sparkles,
  BookOpen,
  LogOut,
  Check,
  Lock,
  FlaskConical,
  Compass,
  ListOrdered,
} from 'lucide-react';
import logoUrl from '../assets/logo.svg';
import { ACTIVE_PHYSLAB_APP } from '../designSystem';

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

export const STEPS: { id: LabStep; label: string; shortLabel: string; num: number }[] = [
  { id: 'predict', label: 'Dự đoán', shortLabel: 'Dự đoán', num: 1 },
  { id: 'experiment', label: 'Thí nghiệm', shortLabel: 'Thí nghiệm', num: 2 },
  { id: 'measure', label: 'Quan sát và đo đạc', shortLabel: 'Đo đạc', num: 3 },
  { id: 'analyze', label: 'Phân tích', shortLabel: 'Phân tích', num: 4 },
  { id: 'conclusion', label: 'Kết luận', shortLabel: 'Kết luận', num: 5 },
  { id: 'apply', label: 'Vận dụng', shortLabel: 'Vận dụng', num: 6 },
];

const RefractionIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {/* Mặt phân cách giữa hai môi trường */}
    <line x1="3" y1="12" x2="21" y2="12" strokeWidth="1.75" strokeOpacity="0.65" />
    {/* Đường pháp tuyến nét đứt */}
    <line x1="12" y1="3" x2="12" y2="21" strokeWidth="1.5" strokeDasharray="2.2 2.4" strokeOpacity="0.85" />
    {/* Tia sáng tới và tia khúc xạ đổi hướng tại mặt phân cách */}
    <path d="M4.5 4.5 L12 12 L16.2 20.2" strokeWidth="2" />
  </svg>
);

const MODULES: {
  id: 'exp1' | 'exp2' | 'workflow';
  label: string;
  icon: typeof FlaskConical;
  mobileIcon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'exp1', label: 'TN 1: Hiện tượng khúc xạ ánh sáng', icon: FlaskConical, mobileIcon: RefractionIcon },
  { id: 'exp2', label: 'TN 2: Quan hệ góc tới và góc khúc xạ', icon: Compass, mobileIcon: Compass },
  { id: 'workflow', label: 'Quy trình nghiên cứu', icon: Sparkles, mobileIcon: ListOrdered },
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
  const isTeacherUnlocked = !!isTeacherAuthenticated && !!unlockAllSteps;
  const showLearningStepProgress = currentTab === 'exp1' || currentTab === 'exp2';

  return (
    <>
      {/* Sticky Compact Scientific Top Bar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#D9E7F5] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Brand Logo & Two-Tone Wordmark */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[14px] bg-[#EAF6FF] border border-[#D9E7F5] p-1 flex items-center justify-center shrink-0 shadow-2xs">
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

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-[#17243A] whitespace-nowrap">
                  Phys<span className="text-[#1557C0]">Refract</span>
                </span>
                <span className="hidden md:inline text-xs font-semibold text-[#2878D0] whitespace-nowrap">
                  · {ACTIVE_PHYSLAB_APP.subjectTag}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs font-medium text-[#53647D] truncate">
                <span className="md:hidden">{ACTIVE_PHYSLAB_APP.subjectTag}</span>
                <span className="hidden md:inline">
                  {ACTIVE_PHYSLAB_APP.labTitle} · Tác giả: <strong className="text-[#17243A] font-semibold">Phan Đặng Thảo Nguyên</strong>
                </span>
              </p>
            </div>
          </div>

          {/* Right: Touch-Friendly Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSGKModal}
              className="phys-btn phys-btn-secondary !min-h-[40px] !px-2.5 sm:!px-3.5 text-xs sm:text-sm"
              title="Xem hướng dẫn & đối chiếu SGK KHTN 9"
            >
              <BookOpen className="w-4 h-4 text-[#2878D0] shrink-0" />
              <span className="hidden sm:inline">Hướng dẫn</span>
            </button>

            <button
              type="button"
              onClick={onOpenTeacherSettings}
              className={`phys-btn !min-h-[40px] !px-2.5 sm:!px-3.5 text-xs sm:text-sm ${
                isTeacherAuthenticated
                  ? 'bg-[#EAF6FF] text-[#1557C0] border border-[#49A8E8] hover:bg-[#DCEFFE]'
                  : 'phys-btn-secondary'
              }`}
              title="Mở bảng điều khiển giáo viên"
            >
              <ShieldCheck className="w-4 h-4 text-[#1557C0] shrink-0" />
              <span className="hidden sm:inline">Chế độ giáo viên</span>
              {isTeacherAuthenticated && (
                <span className="hidden lg:inline text-[11px] font-bold text-[#1557C0] border-l border-[#B6D3EE] pl-2">
                  {unlockAllSteps ? '6 bước' : 'Tuần tự'}
                </span>
              )}
            </button>

            {isTeacherAuthenticated && onLogoutTeacher && (
              <button
                type="button"
                onClick={onLogoutTeacher}
                className="phys-btn phys-btn-danger-soft !min-h-[40px] !px-2.5 sm:!px-3 text-xs sm:text-sm"
                title="Đăng xuất khỏi quyền giáo viên"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline">Đăng xuất</span>
              </button>
            )}

            <button
              type="button"
              onClick={onResetLab}
              className="phys-btn phys-btn-secondary !min-h-[40px] !px-2.5 sm:!px-3.5 text-xs sm:text-sm !text-[#53647D] hover:!text-[#DC4C64] hover:!border-[#F7C7CF] hover:!bg-[#FFF1F3]"
              title="Đặt lại toàn bộ thí nghiệm"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Đặt lại</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Sub-Navigation: Identity Strip + Desktop Module Bar + Conditional 6-Step Progress Stepper */}
      <section className="max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-3 md:pt-5 space-y-3">
        {/* Mobile Lab Subtitle & Author Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 md:hidden">
          <span className="text-[11px] font-bold tracking-wide text-[#1557C0] uppercase">
            {ACTIVE_PHYSLAB_APP.labTitle}
          </span>
          <span className="text-xs text-[#53647D]">
            Tác giả: <strong className="text-[#17243A] font-semibold">Phan Đặng Thảo Nguyên</strong>
          </span>
        </div>

        {/* Row 1 (Desktop & Tablet >= 768px only): Experiment Mode Selector Tabs */}
        <div className="hidden md:block bg-white border border-[#D9E7F5] rounded-[20px] p-1.5 shadow-[0_4px_16px_-6px_rgba(21,87,192,0.08)]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              const isActive = currentTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onTabChange(mod.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 px-3.5 lg:px-4 min-h-[42px] rounded-[14px] text-xs lg:text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#1557C0] text-white font-bold shadow-[0_4px_12px_-2px_rgba(21,87,192,0.28)]'
                      : 'bg-white text-[#53647D] hover:text-[#1557C0] hover:bg-[#EAF6FF] font-semibold'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{mod.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2 (Only rendered for Module 1 and Module 2; completely unmounted for Module 3 on both Desktop and Mobile) */}
        {showLearningStepProgress && (
          <div
            data-testid="learning-step-progress"
            className="bg-white border border-[#D9E7F5] rounded-[20px] px-3 py-2.5 sm:px-4 sm:py-3 shadow-[0_4px_16px_-6px_rgba(21,87,192,0.06)]"
          >
            <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
              {STEPS.map((s, idx) => {
                const isCurrent = currentStep === s.id;
                const stepIndex = STEPS.findIndex((x) => x.id === currentStep);
                const isPast = idx < stepIndex;
                const isCompleted = completedSteps ? completedSteps.includes(s.id) : isPast;

                const isAccessible =
                  isTeacherUnlocked ||
                  isCurrent ||
                  isCompleted ||
                  idx === 0 ||
                  (idx > 0 && !!completedSteps && completedSteps.includes(STEPS[idx - 1].id));

                return (
                  <React.Fragment key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (isAccessible) {
                          onStepChange(s.id);
                        }
                      }}
                      disabled={!isAccessible}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={`flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-[13px] border text-xs sm:text-[13px] whitespace-nowrap shrink-0 transition-all ${
                        isCurrent
                          ? 'bg-[#1557C0] text-white border-[#1557C0] font-bold shadow-[0_4px_12px_-2px_rgba(21,87,192,0.28)] cursor-pointer'
                          : isCompleted
                          ? 'bg-[#ECFDF5] text-[#16A36A] border-[#BCEAD5] hover:bg-[#DCFCE7] font-semibold cursor-pointer'
                          : isAccessible
                          ? 'bg-white text-[#17243A] border-[#B6D3EE] hover:bg-[#EAF6FF] hover:border-[#49A8E8] font-semibold cursor-pointer'
                          : 'bg-[#F7FAFE] text-[#7B8CA3] border-[#E4EEF8] opacity-70 cursor-not-allowed font-medium'
                      }`}
                      title={
                        isCurrent
                          ? `Đang xem Bước ${s.num}: ${s.label}`
                          : isCompleted
                          ? `Bước ${s.num}: ${s.label} (Đã hoàn thành)`
                          : isTeacherUnlocked
                          ? `Bước ${s.num}: ${s.label} (Đã mở khóa - Chế độ GV)`
                          : isAccessible
                          ? `Bước ${s.num}: ${s.label}`
                          : `Bước ${s.num}: ${s.label} (Cần hoàn thành bước trước)`
                      }
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold phys-metric shrink-0 ${
                          isCurrent
                            ? 'bg-white text-[#1557C0]'
                            : isCompleted
                            ? 'bg-[#16A36A] text-white'
                            : isAccessible
                            ? 'bg-[#EAF6FF] text-[#1557C0]'
                            : 'bg-[#E6EFF8] text-[#7B8CA3]'
                        }`}
                      >
                        {isCompleted && !isCurrent ? (
                          <Check className="w-3 h-3 stroke-[2.75]" />
                        ) : !isAccessible ? (
                          <Lock className="w-2.5 h-2.5" />
                        ) : (
                          s.num
                        )}
                      </span>
                      <span className="hidden sm:inline">{s.label}</span>
                      <span className="sm:hidden">{s.shortLabel}</span>
                    </button>

                    {idx < STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className={`h-[2px] min-w-[10px] sm:min-w-[14px] flex-1 rounded-full transition-colors ${
                          isCompleted
                            ? 'bg-[#16A36A]/45'
                            : isCurrent
                            ? 'bg-[#49A8E8]'
                            : 'bg-[#D9E7F5]'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Mobile Fixed Bottom Navigation Bar (< 768px only) */}
      <nav
        aria-label="Điều hướng 3 module"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D9E7F5] shadow-[0_-6px_24px_-6px_rgba(21,87,192,0.12)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-3 max-w-lg mx-auto px-1.5 py-1.5 gap-1">
          {MODULES.map((mod) => {
            const MobileIcon = mod.mobileIcon;
            const isActive = currentTab === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onTabChange(mod.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1.5 px-1.5 py-1.5 min-h-[56px] rounded-[12px] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EAF6FF] text-[#0284C7] font-bold'
                    : 'bg-transparent text-[#53647D] hover:text-[#0284C7] font-medium'
                }`}
              >
                <MobileIcon
                  className={`w-[22px] h-[22px] shrink-0 ${
                    isActive ? 'text-[#0284C7]' : 'text-[#53647D]'
                  }`}
                />
                <span className="text-[10.5px] leading-[1.2] text-center break-words">
                  {mod.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

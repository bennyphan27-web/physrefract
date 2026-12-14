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

  return (
    <>
      {/* Sticky Compact Scientific Top Bar (<= 15% mobile viewport height) */}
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
              onClick={onOpenSGKModal}
              className="phys-btn phys-btn-secondary !min-h-[40px] !px-2.5 sm:!px-3.5 text-xs sm:text-sm"
              title="Xem hướng dẫn & đối chiếu SGK KHTN 9"
            >
              <BookOpen className="w-4 h-4 text-[#2878D0] shrink-0" />
              <span className="hidden sm:inline">Hướng dẫn</span>
            </button>

            <button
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
                onClick={onLogoutTeacher}
                className="phys-btn phys-btn-danger-soft !min-h-[40px] !px-2.5 sm:!px-3 text-xs sm:text-sm"
                title="Đăng xuất khỏi quyền giáo viên"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline">Đăng xuất</span>
              </button>
            )}

            <button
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

      {/* Dashboard Sub-Navigation: Identity Strip + Experiment Tabs + 6-Step Progress Stepper */}
      <section className="max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-5 space-y-3">
        {/* Mobile Lab Subtitle & Author Metadata (Clean unboxed typography) */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 md:hidden">
          <span className="text-[11px] font-bold tracking-wide text-[#1557C0] uppercase">
            {ACTIVE_PHYSLAB_APP.labTitle}
          </span>
          <span className="text-xs text-[#53647D]">
            Tác giả: <strong className="text-[#17243A] font-semibold">Phan Đặng Thảo Nguyên</strong>
          </span>
        </div>

        {/* Row 1: Experiment Mode Selector Tabs */}
        <div className="bg-white border border-[#D9E7F5] rounded-[20px] p-1.5 shadow-[0_4px_16px_-6px_rgba(21,87,192,0.08)]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => onTabChange('exp1')}
              className={`flex items-center gap-2 px-3.5 sm:px-4 min-h-[42px] rounded-[14px] text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                currentTab === 'exp1'
                  ? 'bg-[#1557C0] text-white font-bold shadow-[0_4px_12px_-2px_rgba(21,87,192,0.28)]'
                  : 'bg-white text-[#53647D] hover:text-[#1557C0] hover:bg-[#EAF6FF] font-semibold'
              }`}
            >
              <FlaskConical className="w-4 h-4 shrink-0" />
              <span>TN 1: Hiện tượng khúc xạ ánh sáng</span>
            </button>

            <button
              onClick={() => onTabChange('exp2')}
              className={`flex items-center gap-2 px-3.5 sm:px-4 min-h-[42px] rounded-[14px] text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                currentTab === 'exp2'
                  ? 'bg-[#1557C0] text-white font-bold shadow-[0_4px_12px_-2px_rgba(21,87,192,0.28)]'
                  : 'bg-white text-[#53647D] hover:text-[#1557C0] hover:bg-[#EAF6FF] font-semibold'
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>TN 2: Quan hệ góc tới và góc khúc xạ</span>
            </button>

            <button
              onClick={() => onTabChange('workflow')}
              className={`flex items-center gap-2 px-3.5 sm:px-4 min-h-[42px] rounded-[14px] text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                currentTab === 'workflow'
                  ? 'bg-[#1557C0] text-white font-bold shadow-[0_4px_12px_-2px_rgba(21,87,192,0.28)]'
                  : 'bg-white text-[#53647D] hover:text-[#1557C0] hover:bg-[#EAF6FF] font-semibold'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Quy trình nghiên cứu</span>
            </button>
          </div>
        </div>

        {/* Row 2: Modern 6-Step Progress Stepper (Active != Completed != Unlocked != Locked) */}
        <div className="bg-white border border-[#D9E7F5] rounded-[20px] px-3 py-2.5 sm:px-4 sm:py-3 shadow-[0_4px_16px_-6px_rgba(21,87,192,0.06)]">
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
      </section>
    </>
  );
};

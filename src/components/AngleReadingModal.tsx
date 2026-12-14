import React, { useState, useEffect, useMemo } from 'react';
import { Compass, CheckCircle2, AlertCircle, ArrowRight, Sparkles, X } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AngleReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  iDeg: number;
  rDeg: number;
  onConfirmMeasured: () => void;
}

export const AngleReadingModal: React.FC<AngleReadingModalProps> = ({
  isOpen,
  onClose,
  iDeg,
  rDeg,
  onConfirmMeasured,
}) => {
  const [step, setStep] = useState<'i' | 'r' | 'complete'>('i');
  const [selectedI, setSelectedI] = useState<number | null>(null);
  const [isISubmitted, setIsISubmitted] = useState<boolean>(false);
  const [selectedR, setSelectedR] = useState<number | null>(null);
  const [isRSubmitted, setIsRSubmitted] = useState<boolean>(false);

  // Reset internal states whenever modal opens with new angles
  useEffect(() => {
    if (isOpen) {
      setStep('i');
      setSelectedI(null);
      setIsISubmitted(false);
      setSelectedR(null);
      setIsRSubmitted(false);
    }
  }, [isOpen, iDeg]);

  // Generate 4 plausible options for incident angle i
  const optionsI = useMemo(() => {
    const base = iDeg;
    const set = new Set<number>();
    set.add(base);

    const deltas = [-20, -10, 10, 20, 30, -30];
    for (const d of deltas) {
      const candidate = base + d;
      if (candidate >= 0 && candidate <= 85 && candidate !== base) {
        set.add(candidate);
      }
      if (set.size >= 4) break;
    }

    let fallback = 0;
    while (set.size < 4 && fallback <= 80) {
      set.add(fallback);
      fallback += 10;
    }

    return Array.from(set).sort((a, b) => a - b);
  }, [iDeg]);

  // Generate 4 plausible options for refracted angle r
  const roundedR = Math.round(rDeg);
  const optionsR = useMemo(() => {
    const set = new Set<number>();
    set.add(roundedR);

    const deltas = [-10, 10, -5, 5, -15, 15, -20, 20];
    for (const d of deltas) {
      const candidate = roundedR + d;
      if (candidate >= 0 && candidate <= 80 && candidate !== roundedR) {
        set.add(candidate);
      }
      if (set.size >= 4) break;
    }

    let fallback = 0;
    while (set.size < 4 && fallback <= 60) {
      set.add(fallback);
      fallback += 10;
    }

    return Array.from(set).sort((a, b) => a - b);
  }, [roundedR]);

  if (!isOpen) return null;

  const isICorrect = selectedI !== null && Math.abs(selectedI - iDeg) <= 1;
  const isRCorrect = selectedR !== null && Math.abs(selectedR - rDeg) <= 2;

  const handleSubmitI = () => {
    if (selectedI === null) return;
    setIsISubmitted(true);
    if (isICorrect) {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
    }
  };

  const handleNextToR = () => {
    setStep('r');
  };

  const handleSubmitR = () => {
    if (selectedR === null) return;
    setIsRSubmitted(true);
    if (isRCorrect) {
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    }
  };

  const handleCompleteAll = () => {
    onConfirmMeasured();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17243A]/45 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-[#D9E7F5] w-full max-w-lg rounded-[22px] shadow-[var(--pl-shadow-elevated)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-[#F7FAFE] border-b border-[#D9E7F5] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-[#EAF6FF] border border-[#B6D3EE] text-[#1557C0] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[#17243A] text-sm sm:text-base truncate">
                CHẾ ĐỘ THỰC HÀNH ĐỌC GÓC
              </h3>
              <p className="text-xs text-[#53647D]">Quan sát vị trí tia sáng trên thước đo độ</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-[10px] bg-white hover:bg-[#EAF6FF] text-[#53647D] hover:text-[#17243A] border border-[#D9E7F5] transition-colors cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Progress indicator */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 text-xs font-semibold flex-wrap">
            <span
              className={`px-3.5 py-1.5 rounded-[10px] border transition-all ${
                step === 'i'
                  ? 'bg-[#1557C0] text-white border-[#1557C0]'
                  : 'bg-[#ECFDF5] text-[#16A36A] border-[#BCEAD5]'
              }`}
            >
              1. Đọc góc tới (i)
            </span>
            <span className="text-[#7B8CA3] font-bold select-none">→</span>
            <span
              className={`px-3.5 py-1.5 rounded-[10px] border transition-all ${
                step === 'r'
                  ? 'bg-[#1557C0] text-white border-[#1557C0]'
                  : isRSubmitted
                  ? 'bg-[#ECFDF5] text-[#16A36A] border-[#BCEAD5]'
                  : 'bg-[#F7FAFE] text-[#7B8CA3] border-[#D9E7F5]'
              }`}
            >
              2. Đọc góc khúc xạ (r)
            </span>
          </div>

          {/* QUESTION 1: READ INCIDENT ANGLE (i) */}
          {step === 'i' && (
            <div className="space-y-4">
              <div className="phys-subpanel p-4 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1557C0]">
                  Câu hỏi 1: Góc tới (i)
                </div>
                <p className="text-sm font-semibold text-[#17243A] leading-relaxed">
                  &ldquo;Em hãy đọc góc tới trên bảng chia độ (góc tạo bởi tia tới và pháp tuyến NN&apos;).&rdquo;
                </p>
              </div>

              {/* 4 Choices */}
              <div className="grid grid-cols-2 gap-3">
                {optionsI.map((optVal, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isSelected = selectedI === optVal;
                  return (
                    <button
                      key={`i-opt-${optVal}`}
                      type="button"
                      onClick={() => !isISubmitted && setSelectedI(optVal)}
                      disabled={isISubmitted}
                      className={`min-h-[48px] p-3.5 rounded-[14px] border text-left phys-metric font-bold transition-all cursor-pointer disabled:cursor-default ${
                        isSelected
                          ? 'bg-[#EAF6FF] border-[#1557C0] text-[#1557C0] ring-2 ring-[#1557C0]/15'
                          : 'bg-white border-[#D9E7F5] text-[#17243A] hover:bg-[#F7FAFE] hover:border-[#49A8E8]'
                      }`}
                    >
                      <span className="text-[#7B8CA3] font-sans mr-2">{letter}.</span>
                      <span className="text-base">{optVal}°</span>
                    </button>
                  );
                })}
              </div>

              {/* Actions & Feedback */}
              {!isISubmitted ? (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleSubmitI}
                    disabled={selectedI === null}
                    className="phys-btn phys-btn-primary w-full sm:w-auto px-6"
                  >
                    XÁC NHẬN
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <div
                    className={`p-4 rounded-[14px] border space-y-1 ${
                      isICorrect
                        ? 'bg-[#ECFDF5] border-[#BCEAD5] text-[#17243A]'
                        : 'bg-[#FFF8EB] border-[#F7DCAD] text-[#17243A]'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {isICorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
                          <span className="text-[#166534]">Chính xác!</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4 text-[#E9A23B] shrink-0" />
                          <span className="text-[#92400E]">Hãy quan sát lại tia tới và bảng chia độ.</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#53647D]">
                      Góc tới thực tế: <strong className="phys-metric text-[#1557C0]">{iDeg}°</strong>
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextToR}
                      className="phys-btn phys-btn-primary w-full sm:w-auto px-5"
                    >
                      <span>TIẾP TỤC ĐỌC GÓC KHÚC XẠ (r)</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* QUESTION 2: READ REFRACTED ANGLE (r) */}
          {step === 'r' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#EAF6FF]/75 border border-[#B6D3EE] rounded-[14px] space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                  Câu hỏi 2: Góc khúc xạ (r)
                </div>
                <p className="text-sm font-semibold text-[#17243A] leading-relaxed">
                  &ldquo;Em hãy đọc góc khúc xạ trên bảng chia độ (góc tạo bởi tia khúc xạ và pháp tuyến NN&apos; trong thủy tinh).&rdquo;
                </p>
              </div>

              {/* 4 Choices */}
              <div className="grid grid-cols-2 gap-3">
                {optionsR.map((optVal, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isSelected = selectedR === optVal;
                  return (
                    <button
                      key={`r-opt-${optVal}`}
                      type="button"
                      onClick={() => !isRSubmitted && setSelectedR(optVal)}
                      disabled={isRSubmitted}
                      className={`min-h-[48px] p-3.5 rounded-[14px] border text-left phys-metric font-bold transition-all cursor-pointer disabled:cursor-default ${
                        isSelected
                          ? 'bg-[#EAF6FF] border-[#1557C0] text-[#1557C0] ring-2 ring-[#1557C0]/15'
                          : 'bg-white border-[#D9E7F5] text-[#17243A] hover:bg-[#F7FAFE] hover:border-[#49A8E8]'
                      }`}
                    >
                      <span className="text-[#7B8CA3] font-sans mr-2">{letter}.</span>
                      <span className="text-base">{optVal}°</span>
                    </button>
                  );
                })}
              </div>

              {/* Actions & Feedback */}
              {!isRSubmitted ? (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleSubmitR}
                    disabled={selectedR === null}
                    className="phys-btn phys-btn-cyan w-full sm:w-auto px-6"
                  >
                    XÁC NHẬN
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <div
                    className={`p-4 rounded-[14px] border space-y-1 ${
                      isRCorrect
                        ? 'bg-[#ECFDF5] border-[#BCEAD5] text-[#17243A]'
                        : 'bg-[#EAF6FF]/75 border-[#B6D3EE] text-[#17243A]'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {isRCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
                          <span className="text-[#166534]">Chính xác!</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4 text-[#0284C7] shrink-0" />
                          <span className="text-[#1557C0]">Hãy quan sát lại tia khúc xạ và bảng chia độ.</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#53647D]">
                      Góc khúc xạ thực tế: <strong className="phys-metric text-[#0284C7]">{rDeg.toFixed(1)}°</strong>
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleCompleteAll}
                      className="phys-btn phys-btn-primary w-full sm:w-auto px-6"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>HOÀN TẤT ĐO GÓC &amp; LƯU KẾT QUẢ</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import { Compass, CheckCircle2, AlertCircle, Eye, ArrowRight, Sparkles, X } from 'lucide-react';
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
    // Build 4 realistic choices around iDeg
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

    // Fallbacks if set size < 4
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-pink-200 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-white border-b border-pink-100 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#CFFAFE] rounded-xl text-[#0891B2] border border-[#A5F3FC]">
              <Compass className="w-5 h-5 text-[#0284C7]" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">📐 CHẾ ĐỘ THỰC HÀNH ĐỌC GÓC</h3>
              <p className="text-xs text-slate-500">Quan sát vị trí tia sáng trên bảng chia độ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-pink-50/70 hover:bg-pink-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Progress Pill indicator */}
          <div className="flex items-center justify-center space-x-3 text-xs font-semibold">
            <span
              className={`px-3 py-1 rounded-full border transition-all ${
                step === 'i'
                  ? 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D] font-bold shadow-2xs'
                  : 'bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]'
              }`}
            >
              1. Đọc góc tới (i)
            </span>
            <span className="text-pink-300 font-bold select-none">→</span>
            <span
              className={`px-3 py-1 rounded-full border transition-all ${
                step === 'r'
                  ? 'bg-[#CFFAFE] text-[#155E75] border-[#67E8F9] font-bold shadow-2xs'
                  : isRSubmitted
                  ? 'bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]'
                  : 'bg-slate-100 text-slate-400 border-slate-200'
              }`}
            >
              2. Đọc góc khúc xạ (r)
            </span>
          </div>

          {/* QUESTION 1: READ INCIDENT ANGLE (i) */}
          {step === 'i' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="p-4 bg-[#FFFBEB]/70 border border-[#FEF3C7] rounded-xl space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Câu hỏi 1: Góc tới (i)
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  "Em hãy đọc góc tới trên bảng chia độ (góc tạo bởi tia tới và pháp tuyến NN')."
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
                      onClick={() => !isISubmitted && setSelectedI(optVal)}
                      disabled={isISubmitted}
                      className={`p-3.5 rounded-xl border text-left font-mono font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E] shadow-2xs'
                          : 'bg-white border-pink-200/70 text-slate-700 hover:bg-pink-50/50 hover:border-amber-300'
                      }`}
                    >
                      <span className="text-slate-400 font-sans mr-2">{letter}.</span>
                      <span className="text-base">{optVal}°</span>
                    </button>
                  );
                })}
              </div>

              {/* Actions & Feedback */}
              {!isISubmitted ? (
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleSubmitI}
                    disabled={selectedI === null}
                    className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    XÁC NHẬN
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-2">
                  <div
                    className={`p-3.5 rounded-xl border space-y-1 ${
                      isICorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center space-x-2 font-bold text-sm">
                      {isICorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>🎯 Chính xác!</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                          <span>💡 Hãy quan sát lại tia tới và bảng chia độ.</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs font-mono font-semibold">
                      Góc tới thực tế: <strong className="text-amber-800">{iDeg}°</strong>
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleNextToR}
                      className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                    >
                      <span>TIẾP TỤC ĐỌC GÓC KHÚC XẠ (r)</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* QUESTION 2: READ REFRACTED ANGLE (r) */}
          {step === 'r' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="p-4 bg-[#ECFEFF]/70 border border-[#CFFAFE] rounded-xl space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                  Câu hỏi 2: Góc khúc xạ (r)
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  "Em hãy đọc góc khúc xạ trên bảng chia độ (góc tạo bởi tia khúc xạ và pháp tuyến NN' trong thủy tinh)."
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
                      onClick={() => !isRSubmitted && setSelectedR(optVal)}
                      disabled={isRSubmitted}
                      className={`p-3.5 rounded-xl border text-left font-mono font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#CFFAFE] border-[#67E8F9] text-[#155E75] shadow-2xs'
                          : 'bg-white border-pink-200/70 text-slate-700 hover:bg-pink-50/50 hover:border-cyan-300'
                      }`}
                    >
                      <span className="text-slate-400 font-sans mr-2">{letter}.</span>
                      <span className="text-base">{optVal}°</span>
                    </button>
                  );
                })}
              </div>

              {/* Actions & Feedback */}
              {!isRSubmitted ? (
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleSubmitR}
                    disabled={selectedR === null}
                    className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    XÁC NHẬN
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-2">
                  <div
                    className={`p-3.5 rounded-xl border space-y-1 ${
                      isRCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-cyan-50 border-cyan-200 text-cyan-900'
                    }`}
                  >
                    <div className="flex items-center space-x-2 font-bold text-sm">
                      {isRCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>🎯 Chính xác!</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4 text-cyan-600" />
                          <span>💡 Hãy quan sát lại tia khúc xạ và bảng chia độ.</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs font-mono font-semibold">
                      Góc khúc xạ thực tế: <strong className="text-cyan-800">{rDeg.toFixed(1)}°</strong>
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleCompleteAll}
                      className="flex items-center space-x-2 px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>HOÀN TẤT ĐO GÓC & LƯU KẾT QUẢ</span>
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

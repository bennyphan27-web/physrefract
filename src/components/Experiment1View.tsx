import React, { useState } from 'react';
import { PredictionState, TeacherSettings } from '../types';
import { SimulationCanvas } from './SimulationCanvas';
import { ControlPanel } from './ControlPanel';
import { Sparkles, HelpCircle, CheckCircle, ArrowRight, BookOpen, AlertCircle, Eye } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Experiment1ViewProps {
  predictionState: PredictionState;
  onUpdatePredictions: (update: Partial<PredictionState>) => void;
  teacherSettings: TeacherSettings;
  onGoToExperiment2: () => void;
  isTeacherAuthenticated?: boolean;
  unlockAllSteps?: boolean;
}

export const Experiment1View: React.FC<Experiment1ViewProps> = ({
  predictionState,
  onUpdatePredictions,
  teacherSettings,
  onGoToExperiment2,
  isTeacherAuthenticated,
  unlockAllSteps,
}) => {
  const [iDeg, setIDeg] = useState<number>(30);
  const [isMeasured, setIsMeasured] = useState<boolean>(false);
  const [laserColor, setLaserColor] = useState<string>('#ef4444');
  const [showProtractor, setShowProtractor] = useState<boolean>(true);
  const [showReflection, setShowReflection] = useState<boolean>(true);

  // Exp1 step: prediction -> simulation -> observation
  // Only auto-unlock prediction when teacher has activated "Mở khóa 6 bước"
  const isPredictionDone =
    (isTeacherAuthenticated && unlockAllSteps) ||
    !teacherSettings.forcePrediction ||
    predictionState.exp1Submitted;

  const handleSelectPrediction = (choice: 'A' | 'B' | 'C') => {
    onUpdatePredictions({ exp1Choice: choice });
  };

  const handleSubmitPrediction = () => {
    if (!predictionState.exp1Choice) return;
    onUpdatePredictions({ exp1Submitted: true });
  };

  const handleSelectObservation = (choice: 'A' | 'B' | 'C') => {
    onUpdatePredictions({ exp1ObsChoice: choice });
  };

  const handleSubmitObservation = () => {
    if (!predictionState.exp1ObsChoice) return;
    onUpdatePredictions({ exp1ObsSubmitted: true });
    if (predictionState.exp1ObsChoice === 'B') {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="p-4 bg-white/95 border border-pink-200/80 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
              THÍ NGHIỆM 1
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              TÌM HIỂU HIỆN TƯỢNG KHÚC XẠ ÁNH SÁNG
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Quan sát đường truyền của tia sáng khi đi xiên góc từ không khí vào khối bán trụ thủy tinh.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-semibold">
          <span className="text-slate-500">Trạng thái:</span>
          <span
            className={`px-2.5 py-1 rounded-lg border ${
              isPredictionDone
                ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                : 'bg-amber-100 text-amber-900 border-amber-300'
            }`}
          >
            {isPredictionDone ? '✓ Đang thực hiện thí nghiệm' : '🔮 Cần đưa ra dự đoán'}
          </span>
        </div>
      </div>

      {/* STEP 1: INITIAL PREDICTION CARD (🔮 EM HÃY DỰ ĐOÁN) */}
      <div className="p-6 bg-white/95 border border-pink-200/80 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#FEF3C7] text-[#92400E] rounded-xl border border-[#FCD34D] shadow-2xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">🔮 BƯỚC 1: EM HÃY DỰ ĐOÁN</h3>
            <p className="text-xs text-slate-500">
              Trước khi bật nguồn sáng, hãy suy nghĩ và đưa ra dự đoán của riêng em.
            </p>
          </div>
        </div>

        <div className="p-4 bg-[#FFFBEB]/70 border border-[#FEF3C7] rounded-xl space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            Câu hỏi: "Khi tia sáng truyền từ không khí vào thủy tinh, tia sáng sẽ như thế nào?"
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'A', text: 'A. Truyền thẳng, không đổi hướng.' },
              { id: 'B', text: 'B. Đổi hướng khi đi qua mặt phân cách.' },
              { id: 'C', text: 'C. Bị phản xạ hoàn toàn trở lại không khí.' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleSelectPrediction(opt.id as 'A' | 'B' | 'C')}
                disabled={predictionState.exp1Submitted && !teacherSettings.allowRetake}
                className={`p-3 text-left rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                  predictionState.exp1Choice === opt.id
                    ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E] font-bold shadow-2xs'
                    : 'bg-white border-pink-200/70 text-slate-700 hover:border-amber-300 hover:bg-[#FFFBEB]/50'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>

          {!predictionState.exp1Submitted ? (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleSubmitPrediction}
                disabled={!predictionState.exp1Choice}
                className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                <span>XÁC NHẬN DỰ ĐOÁN</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  ✓ Dự đoán của em đã được lưu. Hãy quan sát thí nghiệm bên dưới để kiểm chứng!
                </span>
              </div>
              {teacherSettings.allowRetake && (
                <button
                  onClick={() => onUpdatePredictions({ exp1Submitted: false })}
                  className="underline text-[11px] text-emerald-700 hover:text-emerald-900 font-medium cursor-pointer"
                >
                  Chọn lại
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* STEP 2: SIMULATION CANVAS & INTERACTIVE CONTROLS */}
      {isPredictionDone ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Simulation 2D SVG */}
          <div className="lg:col-span-7">
            <SimulationCanvas
              iDeg={iDeg}
              onAngleChange={(deg) => {
                setIDeg(deg);
                setIsMeasured(false);
              }}
              n1={teacherSettings.customN1}
              n2={teacherSettings.customN2}
              medium1Name={teacherSettings.medium1Name}
              medium2Name={teacherSettings.medium2Name}
              laserColor={laserColor}
              showProtractor={showProtractor}
              showReflection={showReflection}
              isMeasured={isMeasured}
              onMeasure={() => setIsMeasured(true)}
            />
          </div>

          {/* Right Control Panel */}
          <div className="lg:col-span-5 space-y-4">
            <ControlPanel
              iDeg={iDeg}
              onAngleChange={(deg) => {
                setIDeg(deg);
                setIsMeasured(false);
              }}
              onReset={() => {
                setIDeg(20);
                setIsMeasured(false);
              }}
              onMeasure={() => setIsMeasured(true)}
              onAddToTable={() => {
                setIsMeasured(true);
              }}
              isMeasured={isMeasured}
              canAddToTable={false} // Exp 1 focuses on concept
              n1={teacherSettings.customN1}
              n2={teacherSettings.customN2}
              laserColor={laserColor}
              onLaserColorChange={setLaserColor}
              showProtractor={showProtractor}
              onToggleProtractor={() => setShowProtractor(!showProtractor)}
              showReflection={showReflection}
              onToggleReflection={() => setShowReflection(!showReflection)}
            />

            {/* Hint Box */}
            <div className="p-4 bg-white/95 border border-pink-200/80 rounded-2xl text-xs text-slate-600 space-y-2 shadow-2xs">
              <div className="flex items-center space-x-2 text-emerald-800 font-bold">
                <Eye className="w-4 h-4 text-emerald-600" />
                <span>Nhiệm vụ quan sát của em:</span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-slate-600">
                <li>Kéo thanh trượt hoặc kéo nguồn sáng để thay đổi góc tới i.</li>
                <li>Quan sát xem tia sáng có tiếp tục đi thẳng hay bị gãy khúc tại mặt phân cách.</li>
                <li>So sánh vị trí của tia khúc xạ so với đường pháp tuyến NN'.</li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-white/95 border border-pink-200/80 rounded-2xl space-y-3 shadow-2xs">
          <HelpCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <h4 className="text-base font-bold text-slate-800">Khu vực thí nghiệm đang tạm khóa</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Em hãy hoàn thành dự đoán ở Bước 1 trước khi tiến hành thí nghiệm để rèn luyện tư duy khoa học!
          </p>
        </div>
      )}

      {/* STEP 3: OBSERVATION CHECK-IN (EM QUAN SÁT ĐƯỢC GÌ?) */}
      {isPredictionDone && (
        <div className="p-6 bg-white/95 border border-pink-200/80 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#CFFAFE] text-[#155E75] rounded-xl border border-[#67E8F9] shadow-2xs">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">🔬 BƯỚC 2: EM QUAN SÁT ĐƯỢC GÌ?</h3>
              <p className="text-xs text-slate-500">
                Đối chiếu kết quả thực nghiệm với dự đoán ban đầu của em.
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#ECFEFF]/70 border border-[#CFFAFE] rounded-xl space-y-3">
            <p className="text-sm font-semibold text-slate-800">
              Câu hỏi: Khi truyền từ không khí vào thủy tinh, tia khúc xạ lệch như thế nào so với pháp tuyến?
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'A', text: 'A. Lệch ra xa pháp tuyến (r > i).' },
                { id: 'B', text: 'B. Lệch về phía gần pháp tuyến hơn (r < i).' },
                { id: 'C', text: 'C. Không thay đổi hướng (truyền thẳng).' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleSelectObservation(opt.id as 'A' | 'B' | 'C')}
                  disabled={predictionState.exp1ObsSubmitted && !teacherSettings.allowRetake}
                  className={`p-3 text-left rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                    predictionState.exp1ObsChoice === opt.id
                      ? 'bg-[#CFFAFE] border-[#67E8F9] text-[#155E75] font-bold shadow-2xs'
                      : 'bg-white border-pink-200/70 text-slate-700 hover:border-cyan-300 hover:bg-[#ECFEFF]/50'
                  }`}
                >
                  {opt.text}
                </button>
              ))}
            </div>

            {!predictionState.exp1ObsSubmitted ? (
              <div className="flex justify-end pt-2">
                <button
                  onClick={handleSubmitObservation}
                  disabled={!predictionState.exp1ObsChoice}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  <span>XÁC NHẬN KẾT QUẢ QUAN SÁT</span>
                  <CheckCircle className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                {/* Feedback */}
                {predictionState.exp1ObsChoice === 'B' ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 text-emerald-900">
                    <div className="flex items-center space-x-2 font-bold text-sm text-emerald-800">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>🎯 Chính xác! Hãy tiếp tục quan sát kết quả thực nghiệm.</span>
                    </div>
                    <p className="text-xs text-emerald-800/90 leading-relaxed">
                      Khi tia sáng truyền từ không khí vào khối thủy tinh (môi trường chiết quang hơn), tia khúc xạ bị bẻ cong và <strong>lệch về phía pháp tuyến</strong> (r &lt; i).
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-1 text-rose-900">
                    <div className="flex items-center space-x-2 font-bold text-sm text-rose-800">
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                      <span>💡 Hãy quan sát kĩ hướng lệch của tia khúc xạ so với pháp tuyến.</span>
                    </div>
                    <p className="text-xs text-rose-800/90 leading-relaxed">
                      Trên mô phỏng, góc r (tạo bởi tia khúc xạ và pháp tuyến) luôn nhỏ hơn góc tới i. Do đó tia khúc xạ lệch về phía gần pháp tuyến hơn!
                    </p>
                  </div>
                )}

                {/* Key Knowledge Box (Pastel Lavender) */}
                <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl space-y-2 text-xs text-slate-800">
                  <div className="flex items-center space-x-2 text-purple-900 font-bold text-sm">
                    <BookOpen className="w-4 h-4 text-purple-700" />
                    <span>KẾT LUẬN THÍ NGHIỆM 1 (SGK KHTN 9)</span>
                  </div>
                  <p className="leading-relaxed">
                    1. Hiện tượng tia sáng truyền từ môi trường trong suốt này sang môi trường trong suốt khác bị gãy khúc tại mặt phân cách giữa hai môi trường được gọi là <strong>hiện tượng khúc xạ ánh sáng</strong>.
                  </p>
                  <p className="leading-relaxed">
                    2. Khi tia sáng truyền từ không khí vào thủy tinh: <strong>Góc khúc xạ r luôn nhỏ hơn góc tới i (r &lt; i)</strong>.
                  </p>
                </div>

                {/* Next Step CTA */}
                <div className="flex justify-end pt-2">
                  <button
                    onClick={onGoToExperiment2}
                    className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-sm shadow-md transition-all hover:scale-101 active:scale-99 cursor-pointer"
                  >
                    <span>CHUYỂN SANG THÍ NGHIỆM 2: TÌM QUY LUẬT GÓC</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

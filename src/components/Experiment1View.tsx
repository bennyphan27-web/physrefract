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
      <div className="phys-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
            Thí nghiệm 1 • Khám phá hiện tượng
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#17243A] mt-0.5 leading-snug">
            TÌM HIỂU HIỆN TƯỢNG KHÚC XẠ ÁNH SÁNG
          </h2>
          <p className="text-xs sm:text-sm text-[#53647D] mt-1">
            Quan sát đường truyền của tia sáng khi đi xiên góc từ không khí vào khối bán trụ thủy tinh.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
          <span className="text-[#7B8CA3]">Trạng thái:</span>
          <span
            className={`px-3 py-1.5 rounded-[10px] border ${
              isPredictionDone
                ? 'bg-[#ECFDF5] text-[#16A36A] border-[#BCEAD5]'
                : 'bg-[#FFF8EB] text-[#92400E] border-[#F7DCAD]'
            }`}
          >
            {isPredictionDone ? 'Đang thực hiện thí nghiệm' : 'Cần đưa ra dự đoán'}
          </span>
        </div>
      </div>

      {/* STEP 1: INITIAL PREDICTION CARD */}
      <div id="step-predict" className="phys-card p-4 sm:p-6 space-y-4 scroll-mt-36">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-[#FFF8EB] border border-[#F7DCAD] text-[#E9A23B] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-[#17243A] text-base">BƯỚC 1: EM HÃY DỰ ĐOÁN</h3>
            <p className="text-xs sm:text-sm text-[#53647D]">
              Trước khi bật nguồn sáng, hãy suy nghĩ và đưa ra dự đoán của riêng em.
            </p>
          </div>
        </div>

        <div className="phys-subpanel p-4 sm:p-5 space-y-3.5">
          <p className="text-sm font-semibold text-[#17243A] leading-relaxed">
            Câu hỏi: &ldquo;Khi tia sáng truyền từ không khí vào thủy tinh, tia sáng sẽ như thế nào?&rdquo;
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'A', text: 'A. Truyền thẳng, không đổi hướng.' },
              { id: 'B', text: 'B. Đổi hướng khi đi qua mặt phân cách.' },
              { id: 'C', text: 'C. Bị phản xạ hoàn toàn trở lại không khí.' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectPrediction(opt.id as 'A' | 'B' | 'C')}
                disabled={predictionState.exp1Submitted && !teacherSettings.allowRetake}
                className={`min-h-[44px] p-3.5 text-left rounded-[14px] text-xs sm:text-sm font-medium border transition-all cursor-pointer disabled:cursor-default ${
                  predictionState.exp1Choice === opt.id
                    ? 'bg-[#EAF6FF] border-[#1557C0] text-[#1557C0] font-bold ring-2 ring-[#1557C0]/15'
                    : 'bg-white border-[#D9E7F5] text-[#17243A] hover:border-[#49A8E8] hover:bg-[#EAF6FF]/50'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>

          {!predictionState.exp1Submitted ? (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleSubmitPrediction}
                disabled={!predictionState.exp1Choice}
                className="phys-btn phys-btn-primary w-full sm:w-auto px-6"
              >
                <span>XÁC NHẬN DỰ ĐOÁN</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          ) : (
            <div className="p-3.5 bg-[#ECFDF5] border border-[#BCEAD5] rounded-[14px] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#166534]">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle className="w-4 h-4 text-[#16A36A] shrink-0" />
                <span>
                  Dự đoán của em đã được lưu. Hãy quan sát thí nghiệm bên dưới để kiểm chứng!
                </span>
              </div>
              {teacherSettings.allowRetake && (
                <button
                  type="button"
                  onClick={() => onUpdatePredictions({ exp1Submitted: false })}
                  className="underline text-xs text-[#1557C0] hover:text-[#1249A3] font-semibold cursor-pointer shrink-0"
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
        <div id="step-experiment" className="grid grid-cols-1 lg:grid-cols-12 gap-6 scroll-mt-36">
          {/* Left Simulation 2D SVG */}
          <div className="lg:col-span-7 min-w-0">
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
          <div className="lg:col-span-5 space-y-4 min-w-0">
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
              canAddToTable={false}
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
            <div className="phys-card p-4 sm:p-5 text-xs sm:text-sm text-[#53647D] space-y-2.5">
              <div className="flex items-center gap-2 text-[#1557C0] font-bold">
                <Eye className="w-4 h-4 shrink-0" />
                <span>Nhiệm vụ quan sát của em</span>
              </div>
              <ul className="list-disc list-inside space-y-1.5 leading-relaxed">
                <li>Kéo thanh trượt hoặc kéo nguồn sáng để thay đổi góc tới <span className="phys-metric font-semibold text-[#17243A]">i</span>.</li>
                <li>Quan sát xem tia sáng có tiếp tục đi thẳng hay bị gãy khúc tại mặt phân cách.</li>
                <li>So sánh vị trí của tia khúc xạ so với đường pháp tuyến NN&apos;.</li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="phys-card p-8 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-[16px] bg-[#FFF8EB] border border-[#F7DCAD] text-[#E9A23B] flex items-center justify-center">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-[#17243A]">Khu vực thí nghiệm đang tạm khóa</h4>
          <p className="text-xs sm:text-sm text-[#53647D] max-w-md mx-auto leading-relaxed">
            Em hãy hoàn thành dự đoán ở Bước 1 trước khi tiến hành thí nghiệm để rèn luyện tư duy khoa học!
          </p>
        </div>
      )}

      {/* STEP 2 OBSERVATION CHECK-IN */}
      {isPredictionDone && (
        <div id="step-measure" className="phys-card p-4 sm:p-6 space-y-4 scroll-mt-36">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[14px] bg-[#EAF6FF] border border-[#D9E7F5] text-[#0284C7] flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[#17243A] text-base">BƯỚC 2: EM QUAN SÁT ĐƯỢC GÌ?</h3>
              <p className="text-xs sm:text-sm text-[#53647D]">
                Đối chiếu kết quả thực nghiệm với dự đoán ban đầu của em.
              </p>
            </div>
          </div>

          <div className="phys-subpanel p-4 sm:p-5 space-y-3.5">
            <p className="text-sm font-semibold text-[#17243A] leading-relaxed">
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
                  type="button"
                  onClick={() => handleSelectObservation(opt.id as 'A' | 'B' | 'C')}
                  disabled={predictionState.exp1ObsSubmitted && !teacherSettings.allowRetake}
                  className={`min-h-[44px] p-3.5 text-left rounded-[14px] text-xs sm:text-sm font-medium border transition-all cursor-pointer disabled:cursor-default ${
                    predictionState.exp1ObsChoice === opt.id
                      ? 'bg-[#EAF6FF] border-[#1557C0] text-[#1557C0] font-bold ring-2 ring-[#1557C0]/15'
                      : 'bg-white border-[#D9E7F5] text-[#17243A] hover:border-[#49A8E8] hover:bg-[#EAF6FF]/50'
                  }`}
                >
                  {opt.text}
                </button>
              ))}
            </div>

            {!predictionState.exp1ObsSubmitted ? (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleSubmitObservation}
                  disabled={!predictionState.exp1ObsChoice}
                  className="phys-btn phys-btn-cyan w-full sm:w-auto px-6"
                >
                  <span>XÁC NHẬN KẾT QUẢ QUAN SÁT</span>
                  <CheckCircle className="w-4 h-4 shrink-0" />
                </button>
              </div>
            ) : (
              <div className="space-y-3.5 pt-1">
                {/* Feedback */}
                {predictionState.exp1ObsChoice === 'B' ? (
                  <div className="p-4 bg-[#ECFDF5] border border-[#BCEAD5] rounded-[14px] space-y-1.5 text-[#17243A]">
                    <div className="flex items-center gap-2 font-bold text-sm text-[#166534]">
                      <CheckCircle className="w-4 h-4 text-[#16A36A] shrink-0" />
                      <span>Chính xác! Hãy ghi nhớ kết quả thực nghiệm này.</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#53647D] leading-relaxed">
                      Khi tia sáng truyền từ không khí vào khối thủy tinh (môi trường chiết quang hơn), tia khúc xạ bị bẻ cong và <strong className="text-[#17243A]">lệch về phía pháp tuyến</strong> (<span className="phys-metric font-semibold">r &lt; i</span>).
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-[#FFF1F3] border border-[#F7C7CF] rounded-[14px] space-y-1.5 text-[#17243A]">
                    <div className="flex items-center gap-2 font-bold text-sm text-[#B4233C]">
                      <AlertCircle className="w-4 h-4 text-[#DC4C64] shrink-0" />
                      <span>Hãy quan sát kĩ hướng lệch của tia khúc xạ so với pháp tuyến.</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#53647D] leading-relaxed">
                      Trên mô phỏng, góc <span className="phys-metric font-semibold">r</span> (tạo bởi tia khúc xạ và pháp tuyến) luôn nhỏ hơn góc tới <span className="phys-metric font-semibold">i</span>. Do đó tia khúc xạ lệch về phía gần pháp tuyến hơn!
                    </p>
                  </div>
                )}

                {/* Key Knowledge Box */}
                <div className="p-4 sm:p-5 bg-[#EAF6FF]/75 border border-[#B6D3EE] rounded-[16px] space-y-2 text-xs sm:text-sm text-[#17243A]">
                  <div className="flex items-center gap-2 text-[#1557C0] font-bold">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>KẾT LUẬN THÍ NGHIỆM 1 (SGK KHTN 9)</span>
                  </div>
                  <p className="leading-relaxed text-[#53647D]">
                    1. Hiện tượng tia sáng truyền từ môi trường trong suốt này sang môi trường trong suốt khác bị gãy khúc tại mặt phân cách giữa hai môi trường được gọi là <strong className="text-[#17243A]">hiện tượng khúc xạ ánh sáng</strong>.
                  </p>
                  <p className="leading-relaxed text-[#53647D]">
                    2. Khi tia sáng truyền từ không khí vào thủy tinh: <strong className="text-[#17243A]">Góc khúc xạ r luôn nhỏ hơn góc tới i (r &lt; i)</strong>.
                  </p>
                </div>

                {/* Next Step CTA */}
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={onGoToExperiment2}
                    className="phys-btn phys-btn-primary w-full sm:w-auto px-6"
                  >
                    <span>CHUYỂN SANG THÍ NGHIỆM 2: TÌM QUY LUẬT GÓC</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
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

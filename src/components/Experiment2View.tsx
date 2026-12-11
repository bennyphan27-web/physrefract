import React, { useState } from 'react';
import { MeasurementRecord, PredictionState, TeacherSettings, LabStep } from '../types';
import { SimulationCanvas } from './SimulationCanvas';
import { ControlPanel } from './ControlPanel';
import { RefractionGraph } from './RefractionGraph';
import { AngleReadingModal } from './AngleReadingModal';
import { ApplicationStep } from './ApplicationStep';
import {
  calculateRefraction,
  createMeasurementRecord,
  generateStandardDataset,
  calculateStatistics,
  formatVNNumber,
} from '../utils/physics';
import {
  Sparkles,
  Table,
  Trash2,
  Brain,
  Unlock,
  CheckCircle,
  BookOpen,
  HelpCircle,
  Award,
  Zap,
  Info,
  Compass,
  SearchCheck,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Experiment2ViewProps {
  records: MeasurementRecord[];
  onAddRecord: (record: MeasurementRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearRecords: () => void;
  onSetRecords: (records: MeasurementRecord[]) => void;
  predictionState: PredictionState;
  onUpdatePredictions: (update: Partial<PredictionState>) => void;
  teacherSettings: TeacherSettings;
  onOpenSGKModal: () => void;
  currentStep?: LabStep;
  onStepChange?: (step: LabStep) => void;
  isTeacherAuthenticated?: boolean;
  unlockAllSteps?: boolean;
}

export const Experiment2View: React.FC<Experiment2ViewProps> = ({
  records,
  onAddRecord,
  onDeleteRecord,
  onClearRecords,
  onSetRecords,
  predictionState,
  onUpdatePredictions,
  teacherSettings,
  onOpenSGKModal,
  currentStep,
  onStepChange,
  isTeacherAuthenticated,
  unlockAllSteps,
}) => {
  const [iDeg, setIDeg] = useState<number>(20);
  const [isMeasured, setIsMeasured] = useState<boolean>(false);
  const [isAngleQuizOpen, setIsAngleQuizOpen] = useState<boolean>(false);
  const [laserColor, setLaserColor] = useState<string>('#ef4444');
  const [showProtractor, setShowProtractor] = useState<boolean>(true);
  const [showReflection, setShowReflection] = useState<boolean>(true);
  const [isLawUnlocked, setIsLawUnlocked] = useState<boolean>(false);

  // Estimates state
  const [estimate20, setEstimate20] = useState<string>(
    predictionState.exp2Estimates[20]?.toString() || '15'
  );
  const [estimate40, setEstimate40] = useState<string>(
    predictionState.exp2Estimates[40]?.toString() || '25'
  );
  const [estimate60, setEstimate60] = useState<string>(
    predictionState.exp2Estimates[60]?.toString() || '35'
  );
  const [estimate80, setEstimate80] = useState<string>(
    predictionState.exp2Estimates[80]?.toString() || '40'
  );

  // Current refraction values
  const currentPhysics = calculateRefraction(
    iDeg,
    teacherSettings.customN1,
    teacherSettings.customN2
  );

  // Only unlock steps when Teacher Mode is ON and "Mở khóa 6 bước" toggle is active
  const isTeacherUnlocked = !!isTeacherAuthenticated && !!unlockAllSteps;

  // Validation
  const isAngleRelationDone =
    !teacherSettings.forcePrediction || predictionState.exp2AngleRelationSubmitted;
  const isSpecificEstimatesDone =
    !teacherSettings.forcePrediction || predictionState.exp2EstimatesSubmitted;
  // In Teacher Mode with toggle active, simulation & observation are ready immediately
  const isExperimentReady = isTeacherUnlocked || isAngleRelationDone;

  const { meanRatio, count } = calculateStatistics(records);

  const handleSelectAngleRelation = (choice: 'A' | 'B' | 'C') => {
    onUpdatePredictions({ exp2AngleRelationChoice: choice });
  };

  const handleSubmitAngleRelation = () => {
    if (!predictionState.exp2AngleRelationChoice) return;
    onUpdatePredictions({ exp2AngleRelationSubmitted: true });
  };

  const handleSaveEstimates = () => {
    onUpdatePredictions({
      exp2Estimates: {
        20: parseFloat(estimate20) || 15,
        40: parseFloat(estimate40) || 25,
        60: parseFloat(estimate60) || 35,
        80: parseFloat(estimate80) || 40,
      },
      exp2EstimatesSubmitted: true,
    });
  };

  const getPredictionComparisonText = () => {
    if (predictionState.exp2AngleRelationChoice === 'A') return 'r > i (dự đoán)';
    if (predictionState.exp2AngleRelationChoice === 'B') return 'r = i (dự đoán)';
    if (predictionState.exp2AngleRelationChoice === 'C') return 'r < i (dự đoán)';
    return 'r < i (dự đoán)';
  };

  const handleAddCurrentToTable = () => {
    if (!isMeasured) {
      setIsAngleQuizOpen(true);
      return;
    }
    const est =
      predictionState.exp2Estimates[
        iDeg as keyof typeof predictionState.exp2Estimates
      ];
    const newRecord = createMeasurementRecord(
      records.length + 1,
      iDeg,
      teacherSettings.customN1,
      teacherSettings.customN2,
      est,
      getPredictionComparisonText()
    );
    onAddRecord(newRecord);
  };

  const handleGenerateStandardData = () => {
    const dataset = generateStandardDataset(
      teacherSettings.customN1,
      teacherSettings.customN2,
      predictionState.exp2Estimates,
      getPredictionComparisonText()
    );
    onSetRecords(dataset);
    setIsMeasured(true);
  };

  const handleUnlockConclusion = () => {
    setIsLawUnlocked(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  // Check if student's prediction was correct
  const isAngleRelationCorrect = predictionState.exp2AngleRelationChoice === 'C';

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-4 bg-white/95 border border-pink-200/80 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-100 text-cyan-900 border border-cyan-300">
              THÍ NGHIỆM 2
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              TÌM HIỂU MỐI LIÊN HỆ GIỮA GÓC TỚI VÀ GÓC KHÚC XẠ
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Đo đạc nhiều góc tới i, tính sin(i), sin(r) và khám phá định luật khúc xạ ánh sáng.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenSGKModal}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-cyan-50 text-cyan-800 text-xs font-bold border border-cyan-200 transition-all shadow-2xs cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-cyan-600" />
            <span>So sánh với SGK</span>
          </button>
        </div>
      </div>

      {/* STEP 1: PRE-EXPERIMENT PREDICTION CARD (🔮 EM HÃY DỰ ĐOÁN) */}
      <div id="step-predict" className="p-6 bg-white/95 border border-pink-200/80 rounded-2xl shadow-xs space-y-4 scroll-mt-24">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#FEF3C7] text-[#92400E] rounded-xl border border-[#FCD34D] shadow-2xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">🔮 BƯỚC 1: EM HÃY DỰ ĐOÁN VỀ GÓC KHÚC XẠ</h3>
            <p className="text-xs text-slate-500">
              Trước khi tiến hành đo đạc trên mô phỏng, hãy đưa ra dự đoán của em.
            </p>
          </div>
        </div>

        <div className="p-4 bg-[#FFFBEB]/70 border border-[#FEF3C7] rounded-xl space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            Câu hỏi: "Em dự đoán góc khúc xạ <strong>r</strong> so với góc tới <strong>i</strong> sẽ như thế nào khi ánh sáng truyền từ không khí vào thủy tinh?"
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'A', text: 'A. r > i (Góc khúc xạ lớn hơn góc tới)' },
              { id: 'B', text: 'B. r = i (Góc khúc xạ bằng góc tới)' },
              { id: 'C', text: 'C. r < i (Góc khúc xạ nhỏ hơn góc tới)' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleSelectAngleRelation(opt.id as 'A' | 'B' | 'C')}
                disabled={predictionState.exp2AngleRelationSubmitted && !teacherSettings.allowRetake}
                className={`p-3.5 text-left rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                  predictionState.exp2AngleRelationChoice === opt.id
                    ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E] shadow-2xs'
                    : 'bg-white border-pink-200/70 text-slate-700 hover:border-amber-300 hover:bg-[#FFFBEB]/50'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>

          {!predictionState.exp2AngleRelationSubmitted ? (
            <div className="flex justify-end pt-1">
              <button
                onClick={handleSubmitAngleRelation}
                disabled={!predictionState.exp2AngleRelationChoice}
                className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                XÁC NHẬN DỰ ĐOÁN
              </button>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  ✓ Dự đoán của em đã được ghi nhận: <strong>{getPredictionComparisonText()}</strong>. Hãy đo đạc thực nghiệm bên dưới để kiểm chứng!
                </span>
              </div>
              {teacherSettings.allowRetake && (
                <button
                  onClick={() => onUpdatePredictions({ exp2AngleRelationSubmitted: false })}
                  className="underline text-[11px] text-emerald-700 hover:text-emerald-900 font-medium cursor-pointer"
                >
                  Chọn lại
                </button>
              )}
            </div>
          )}
        </div>

        {/* Optional Fine-grained Estimates */}
        {isAngleRelationDone && (
          <div className="p-4 bg-[#FFFDF5] border border-amber-200/60 rounded-xl space-y-3 pt-3">
            <div className="flex items-center justify-between text-slate-700 font-semibold text-xs">
              <div className="flex items-center space-x-2">
                <Brain className="w-4 h-4 text-cyan-600" />
                <span>(Tùy chọn) Dự đoán ước lượng giá trị số của góc r (°):</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {[
                { angle: 20, val: estimate20, setVal: setEstimate20 },
                { angle: 40, val: estimate40, setVal: setEstimate40 },
                { angle: 60, val: estimate60, setVal: setEstimate60 },
                { angle: 80, val: estimate80, setVal: setEstimate80 },
              ].map((item) => (
                <div key={item.angle} className="p-2.5 bg-white border border-pink-200/70 rounded-xl space-y-1">
                  <div className="text-amber-700 font-bold font-mono text-[11px]">Khi i = {item.angle}°</div>
                  <div className="flex items-center space-x-1">
                    <input
                      type="number"
                      min="0"
                      max="90"
                      value={item.val}
                      onChange={(e) => item.setVal(e.target.value)}
                      disabled={predictionState.exp2EstimatesSubmitted && !teacherSettings.allowRetake}
                      className="w-full px-2 py-1 bg-pink-50/30 border border-pink-200 rounded-lg text-slate-900 font-mono text-center font-bold text-xs focus:outline-none focus:border-cyan-500 focus:bg-white"
                    />
                    <span className="text-slate-500 font-mono">°</span>
                  </div>
                </div>
              ))}
            </div>

            {!predictionState.exp2EstimatesSubmitted && (
              <div className="flex justify-end pt-1">
                <button
                  onClick={handleSaveEstimates}
                  className="px-4 py-1.5 rounded-lg bg-pink-50 hover:bg-pink-100 text-slate-700 text-xs font-semibold border border-pink-200 transition-all shadow-2xs cursor-pointer"
                >
                  Lưu các ước lượng
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* STEP 2: SIMULATION & REAL-TIME EXPERIMENTAL MEASUREMENT */}
      {isExperimentReady ? (
        <div id="step-experiment" className="space-y-6 scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Simulation Canvas */}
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
                onMeasure={() => setIsAngleQuizOpen(true)}
              />
            </div>

            {/* Controls */}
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
                onMeasure={() => setIsAngleQuizOpen(true)}
                onAddToTable={handleAddCurrentToTable}
                isMeasured={isMeasured}
                canAddToTable={true}
                n1={teacherSettings.customN1}
                n2={teacherSettings.customN2}
                laserColor={laserColor}
                onLaserColorChange={setLaserColor}
                showProtractor={showProtractor}
                onToggleProtractor={() => setShowProtractor(!showProtractor)}
                showReflection={showReflection}
                onToggleReflection={() => setShowReflection(!showReflection)}
              />

              {/* Measurement Procedure Card */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl text-xs space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Quy trình thực hiện phép đo:</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[11px] font-semibold border border-emerald-200">
                    Đã đo: {records.length} lần
                  </span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-600">
                  <li>Chọn góc tới i bằng thanh trượt hoặc nút góc nhanh (20°, 40°, 60°, 80°).</li>
                  <li>Bấm nút <strong className="text-cyan-700">[📐 ĐO GÓC]</strong> để quan sát bảng chia độ và làm bài tập đọc góc.</li>
                  <li>Sau khi hoàn tất đọc góc, bấm <strong className="text-emerald-700">"Thêm vào bảng"</strong> để ghi số liệu và tính sin(i) / sin(r).</li>
                </ol>
              </div>
            </div>
          </div>

          {/* STEP 3: POST-MEASUREMENT PREDICTION VERIFICATION (🔎 KIỂM CHỨNG DỰ ĐOÁN) */}
          {(isMeasured || records.length > 0) && (
            <div className="p-5 bg-white border border-emerald-300 rounded-2xl shadow-xs space-y-3 animate-in fade-in">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-200">
                  <SearchCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">🔎 KIỂM CHỨNG DỰ ĐOÁN</h3>
                  <p className="text-xs text-slate-500">
                    Đối chiếu dự đoán ban đầu của em với các số liệu thực nghiệm thu được
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="text-slate-500 font-medium">Dự đoán của em:</div>
                  <div className="text-sm font-bold font-mono text-amber-800">
                    {predictionState.exp2AngleRelationChoice === 'A'
                      ? 'r > i (Góc khúc xạ lớn hơn góc tới)'
                      : predictionState.exp2AngleRelationChoice === 'B'
                      ? 'r = i (Góc khúc xạ bằng góc tới)'
                      : 'r < i (Góc khúc xạ nhỏ hơn góc tới)'}
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="text-slate-500 font-medium">Kết quả thực nghiệm:</div>
                  <div className="text-sm font-bold font-mono text-cyan-800">
                    r &lt; i (Ví dụ: i = 20° ➔ r ≈ 13,2°; i = 40° ➔ r ≈ 25,4°)
                  </div>
                </div>
              </div>

              {/* Feedback banner */}
              {isAngleRelationCorrect ? (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-2.5 text-xs text-emerald-900">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-800 text-sm">🎯 Dự đoán chính xác!</div>
                    <p className="mt-0.5 leading-relaxed text-emerald-700">
                      Kết quả thực nghiệm đã xác nhận dự đoán của em: Khi tia sáng truyền từ không khí vào thủy tinh, tia khúc xạ luôn bị bẻ cong lệch về phía gần pháp tuyến hơn so với tia tới (<strong>r &lt; i</strong>).
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 bg-cyan-50 border border-cyan-200 rounded-xl flex items-start space-x-2.5 text-xs text-cyan-900">
                  <AlertCircle className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-cyan-800 text-sm">💡 Kết quả thực nghiệm khác dự đoán</div>
                    <p className="mt-0.5 leading-relaxed text-cyan-700">
                      Qua bảng số liệu đo đạc thực tế, góc khúc xạ r luôn nhỏ hơn góc tới i (r &lt; i). Em hãy quan sát kĩ góc lệch của tia khúc xạ trên bảng chia độ!
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: EXPERIMENTAL DATA TABLE (BƯỚC 3: QUAN SÁT VÀ ĐO ĐẠC) */}
          <div id="step-measure" className="p-6 bg-white/95 border border-[#BAE6FD] rounded-2xl shadow-xs space-y-4 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-pink-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-[#E0F2FE] text-[#0369A1] rounded-xl border border-[#BAE6FD]">
                  <Table className="w-5 h-5 text-[#0284C7]" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">🔬 BƯỚC 3: QUAN SÁT VÀ ĐO ĐẠC</h3>
                  <p className="text-xs text-slate-500">
                    Bảng số liệu thực nghiệm: Ghi lại các kết quả quan sát, đo đạc, tính toán sin(i), sin(r) và tỉ số
                  </p>
                </div>
              </div>

              {/* Table Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleGenerateStandardData}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] border border-[#BAE6FD] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                  title="Tự động nạp bộ 5 góc mẫu 0, 20, 40, 60, 80 độ"
                >
                  <Zap className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>TẠO BỘ DỮ LIỆU THỰC NGHIỆM</span>
                </button>

                <button
                  onClick={onClearRecords}
                  disabled={records.length === 0}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-pink-50/60 hover:bg-rose-50 text-slate-600 hover:text-rose-700 disabled:opacity-40 disabled:cursor-not-allowed border border-pink-200/70 text-xs font-medium transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa bảng</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-[#BAE6FD]/70 bg-white">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#F0F9FF] text-[#0369A1] border-b border-[#BAE6FD]/70 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-3.5 py-3">STT</th>
                    <th className="px-3.5 py-3 text-amber-800 font-bold">Góc tới i</th>
                    <th className="px-3.5 py-3 text-slate-600">Dự đoán</th>
                    <th className="px-3.5 py-3 text-cyan-800 font-bold">Góc khúc xạ r</th>
                    <th className="px-3.5 py-3 text-amber-800 font-bold">sin(i)</th>
                    <th className="px-3.5 py-3 text-cyan-800 font-bold">sin(r)</th>
                    <th className="px-3.5 py-3 text-emerald-800 font-bold">sin(i) / sin(r)</th>
                    <th className="px-3.5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-100/80 text-slate-800">
                  {records.map((r) => (
                    <tr key={r.id} className="hover:bg-sky-50/40 transition-colors">
                      <td className="px-3.5 py-2.5 font-bold text-slate-500">#{r.stt}</td>
                      <td className="px-3.5 py-2.5 text-amber-800 font-bold">{r.iDeg}°</td>
                      <td className="px-3.5 py-2.5 text-slate-600 font-sans">
                        {r.predictedComparison || (r.predictedR !== undefined ? `r ≈ ${r.predictedR}°` : 'r < i')}
                      </td>
                      <td className="px-3.5 py-2.5 text-cyan-800 font-bold">{r.rDeg.toFixed(1)}°</td>
                      <td className="px-3.5 py-2.5 text-amber-900/90">{r.sinI.toFixed(3)}</td>
                      <td className="px-3.5 py-2.5 text-cyan-900/90">{r.sinR.toFixed(3)}</td>
                      <td className="px-3.5 py-2.5 text-emerald-800 font-bold text-sm">
                        {r.iDeg === 0 ? '1,50 (qui ước)' : formatVNNumber(r.ratio, 2)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <button
                          onClick={() => onDeleteRecord(r.id)}
                          className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Xóa dòng này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {records.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-400 font-sans">
                        Chưa có dữ liệu đo. Hãy chọn góc tới, bấm [📐 ĐO GÓC] rồi bấm "Thêm vào bảng".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mean Statistics Banner */}
            {count > 0 && (
              <div className="flex flex-wrap items-center justify-between p-3.5 bg-[#F0F9FF] border border-[#BAE6FD] rounded-xl text-xs font-mono">
                <div className="flex items-center space-x-2 text-slate-700">
                  <span className="text-slate-500 font-sans">Số phép đo hợp lệ:</span>
                  <span className="font-bold text-emerald-700">{count}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-500 font-sans">Giá trị trung bình tỉ số:</span>
                  <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 font-bold text-sm">
                    mean(sin(i) / sin(r)) ≈ {formatVNNumber(meanRatio, 2)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* STEP 5: INTERACTIVE GRAPH (BIỂU ĐỒ) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-12">
              <RefractionGraph
                records={records}
                n1={teacherSettings.customN1}
                n2={teacherSettings.customN2}
              />
            </div>
          </div>

          {/* STEP 4: DATA ANALYSIS (BƯỚC 4: PHÂN TÍCH) */}
          {records.length >= 3 || isTeacherUnlocked || currentStep === 'analyze' ? (
            <div id="step-analyze" className="p-6 bg-white/95 border border-[#DDD6FE] rounded-2xl shadow-xs space-y-5 scroll-mt-24">
              <div className="flex items-center space-x-2.5 pb-2 border-b border-pink-100">
                <div className="p-2 bg-[#EDE9FE] text-[#5B21B6] rounded-xl border border-[#DDD6FE]">
                  <Brain className="w-5 h-5 text-[#7C3AED]" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">🧠 BƯỚC 4: PHÂN TÍCH QUY LUẬT</h3>
                  <p className="text-xs text-slate-500">
                    Phân tích bảng số liệu và biểu đồ để tự tìm ra quy luật khúc xạ ánh sáng
                  </p>
                </div>
              </div>

              {/* Status banner when records < 3 */}
              {records.length < 3 && (
                <div className="p-4 bg-amber-50/90 border border-amber-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
                  <div className="flex items-center space-x-2">
                    <Info className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      {records.length === 0
                        ? 'Chưa có dữ liệu đo đạc từ Bước 3 (cần ít nhất 3 lần đo để quan sát tỉ số sin i / sin r).'
                        : `Hiện mới có ${records.length} số liệu đo đạc (khuyến nghị từ 3 số liệu trở lên).`}
                      {' '}Thầy/Cô có thể nạp nhanh dữ liệu mẫu để minh họa cho học sinh:
                    </span>
                  </div>
                  <button
                    onClick={handleGenerateStandardData}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-2xs cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Nạp bộ 5 số liệu mẫu</span>
                  </button>
                </div>
              )}

              {/* Discovery Question 1 */}
              <div className="p-4 bg-[#FAF5FF]/70 border border-[#EDE9FE] rounded-xl space-y-3">
                <p className="text-xs sm:text-sm font-semibold text-slate-800">
                  1. Khi tăng góc tới <span className="font-mono text-amber-700 font-bold">i</span>, góc khúc xạ <span className="font-mono text-cyan-700 font-bold">r</span> biến đổi như thế nào và tỉ lệ giữa chúng có bằng nhau không?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'A', text: 'A. Góc r giảm và tỉ lệ thuận i = r' },
                    { id: 'B', text: 'B. Góc r tăng, nhưng r không tỉ lệ thuận với i' },
                    { id: 'C', text: 'C. Góc r luôn bằng góc i trong mọi trường hợp' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() =>
                        onUpdatePredictions({ exp2LawQ1: opt.id as 'A' | 'B' | 'C' })
                      }
                      className={`p-3 text-left rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                        predictionState.exp2LawQ1 === opt.id
                          ? 'bg-[#EDE9FE] border-[#C4B5FD] text-[#5B21B6] font-bold shadow-2xs'
                          : 'bg-white border-pink-200/70 text-slate-700 hover:border-purple-300 hover:bg-purple-50/40'
                      }`}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>

                {!predictionState.exp2LawQ1Submitted ? (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => onUpdatePredictions({ exp2LawQ1Submitted: true })}
                      disabled={!predictionState.exp2LawQ1}
                      className="px-4 py-1.5 bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-40 text-white font-bold text-xs rounded-lg transition-all shadow-2xs cursor-pointer"
                    >
                      Xác nhận câu 1
                    </button>
                  </div>
                ) : (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                    ✓ Chính xác! Khi góc tới tăng thì góc khúc xạ cũng tăng, nhưng không tỉ lệ thuận tuyến tính với nhau.
                  </div>
                )}
              </div>

              {/* Discovery Question 2 */}
              <div className="p-4 bg-[#FAF5FF]/70 border border-[#EDE9FE] rounded-xl space-y-3">
                <p className="text-xs sm:text-sm font-semibold text-slate-800">
                  2. Em quan sát cột tỉ số <span className="font-mono text-emerald-700 font-bold">sin(i) / sin(r)</span> trong bảng: Tỉ số này thay đổi như thế nào qua các lần đo?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'A', text: 'A. Tăng mạnh' },
                    { id: 'B', text: 'B. Giảm mạnh' },
                    { id: 'C', text: 'C. Gần như không đổi (hằng số ≈ 1,50)' },
                    { id: 'D', text: 'D. Không thể xác định' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() =>
                        onUpdatePredictions({ exp2LawQ2: opt.id as 'A' | 'B' | 'C' | 'D' })
                      }
                      className={`p-3 text-left rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                        predictionState.exp2LawQ2 === opt.id
                          ? 'bg-[#EDE9FE] border-[#C4B5FD] text-[#5B21B6] font-bold shadow-2xs'
                          : 'bg-white border-pink-200/70 text-slate-700 hover:border-purple-300 hover:bg-purple-50/40'
                      }`}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>

                {!predictionState.exp2LawQ2Submitted ? (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => onUpdatePredictions({ exp2LawQ2Submitted: true })}
                      disabled={!predictionState.exp2LawQ2}
                      className="px-4 py-1.5 bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-40 text-white font-bold text-xs rounded-lg transition-all shadow-2xs cursor-pointer"
                    >
                      Xác nhận câu 2
                    </button>
                  </div>
                ) : (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                    🎯 Rất tuyệt vời! Tỉ số giữa sin góc tới và sin góc khúc xạ là một <strong>hằng số không đổi</strong> đối với hai môi trường xác định.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6 bg-white border border-pink-200/80 rounded-2xl text-center space-y-2 shadow-2xs">
              <Info className="w-8 h-8 text-cyan-600 mx-auto" />
              <h4 className="font-bold text-slate-800 text-sm">Cần thêm dữ liệu thực nghiệm</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Em hãy đo ít nhất <strong>3 góc tới khác nhau</strong> (ví dụ 20°, 40°, 60°) để mở khóa phần phân tích quy luật và biểu đồ tương quan!
              </p>
            </div>
          )}

          {/* UNLOCK LAW CTA: Shown for student before unlocking Step 5 */}
          {!isLawUnlocked &&
            !teacherSettings.showFormulaEarly &&
            !isTeacherUnlocked &&
            currentStep !== 'conclusion' &&
            records.length >= 3 && (
            <div className="p-6 bg-gradient-to-r from-emerald-50 via-white to-cyan-50 border border-emerald-200 rounded-2xl text-center space-y-3 shadow-xs">
              <Award className="w-10 h-10 text-amber-500 mx-auto animate-bounce" />
              <h4 className="text-base font-bold text-slate-900">
                Em đã thu thập đủ dữ liệu thực nghiệm và phát hiện quy luật!
              </h4>
              <p className="text-xs text-slate-600 max-w-lg mx-auto">
                Hãy bấm nút dưới đây để chính thức mở khóa Định luật Khúc xạ Ánh sáng chuẩn mực.
              </p>
              <button
                onClick={handleUnlockConclusion}
                className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-black text-sm rounded-xl shadow-md transition-all hover:scale-102 active:scale-98 flex items-center space-x-2 mx-auto cursor-pointer"
              >
                <Unlock className="w-4 h-4 text-white" />
                <span>🔓 MỞ KHÓA KẾT LUẬN & ĐỊNH LUẬT KHÚC XẠ</span>
              </button>
            </div>
          )}

          {/* STEP 5: FORMAL CONCLUSION & SNELL'S LAW (BƯỚC 5: KẾT LUẬN) */}
          {(isLawUnlocked ||
            teacherSettings.showFormulaEarly ||
            isTeacherUnlocked ||
            currentStep === 'conclusion') && (
            <div
              id="step-conclusion"
              className="p-6 bg-white/95 border-2 border-[#6EE7B7] rounded-2xl shadow-md space-y-5 animate-in zoom-in-95 scroll-mt-24"
            >
              <div className="flex items-center space-x-3 pb-3 border-b border-pink-100">
                <div className="p-2.5 bg-[#D1FAE5] text-[#065F46] rounded-xl border border-[#A7F3D0]">
                  <Award className="w-6 h-6 text-[#059669]" />
                </div>
                <div>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] uppercase">
                    ⑤ Bước 5: Kết luận
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-lg font-['Outfit',sans-serif]">
                    ĐỊNH LUẬT KHÚC XẠ ÁNH SÁNG
                  </h3>
                </div>
              </div>

              <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
                {/* 1. Phát biểu định luật chuẩn SGK */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <p className="font-semibold text-emerald-800">
                    1. Phát biểu định luật:
                  </p>
                  <p className="pl-3 border-l-2 border-emerald-600 text-slate-700">
                    • Tia khúc xạ nằm trong mặt phẳng tới và ở phía bên kia pháp tuyến so với tia tới.
                  </p>
                  <p className="pl-3 border-l-2 border-emerald-600 text-slate-700">
                    • Với hai môi trường trong suốt nhất định, <strong>tỉ số giữa sin của góc tới (sin i) và sin của góc khúc xạ (sin r) luôn không đổi</strong>.
                  </p>
                </div>

                {/* 2. Biểu thức toán học bám sát SGK */}
                <div className="p-5 sm:p-6 bg-gradient-to-br from-emerald-50/70 via-white to-cyan-50/50 border-2 border-emerald-200 rounded-2xl space-y-4 shadow-xs">
                  <div>
                    <div className="text-xs text-emerald-800 uppercase font-bold tracking-wider mb-3">
                      2. Biểu thức toán học của định luật (SGK):
                    </div>

                    {/* Main Formulas Card: Cả hai công thức chính trong cùng một card chuẩn SGK */}
                    <div className="flex flex-col items-center justify-center space-y-5 py-6 px-4 bg-white border border-emerald-200 rounded-xl shadow-2xs">
                      {/* Công thức 1: sin i / sin r = hằng số = n₂₁ */}
                      <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                        <div className="inline-flex flex-col items-center justify-center">
                          <span className="px-3 text-emerald-800 text-xl sm:text-2xl lg:text-3xl font-serif italic">
                            sin i
                          </span>
                          <span className="w-full h-[2.5px] bg-slate-900 rounded-full my-0.5"></span>
                          <span className="px-3 text-cyan-800 text-xl sm:text-2xl lg:text-3xl font-serif italic">
                            sin r
                          </span>
                        </div>
                        <span className="text-slate-400 font-light select-none text-2xl sm:text-3xl">=</span>
                        <span className="text-emerald-700 font-semibold text-xl sm:text-2xl lg:text-3xl font-sans">
                          hằng số
                        </span>
                        <span className="text-slate-400 font-light select-none text-2xl sm:text-3xl">=</span>
                        <span className="text-slate-900 font-bold inline-flex items-baseline font-serif">
                          <span className="italic">n</span>
                          <sub className="text-base sm:text-lg lg:text-xl text-emerald-700 font-bold ml-0.5 not-italic">
                            21
                          </sub>
                        </span>
                      </div>

                      {/* Công thức 2: n₂₁ = n₂ / n₁ (ngay bên dưới) */}
                      <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-2 text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight pt-1">
                        <span className="text-slate-900 font-bold inline-flex items-baseline font-serif">
                          <span className="italic">n</span>
                          <sub className="text-sm sm:text-base lg:text-lg text-emerald-700 font-bold ml-0.5 not-italic">
                            21
                          </sub>
                        </span>
                        <span className="text-slate-400 font-light select-none text-xl sm:text-2xl">=</span>
                        <div className="inline-flex flex-col items-center justify-center">
                          <span className="px-3 text-cyan-800 text-lg sm:text-xl lg:text-2xl font-serif">
                            <span className="italic">n</span>
                            <sub className="text-xs sm:text-sm text-cyan-700 font-bold ml-0.5 not-italic">2</sub>
                          </span>
                          <span className="w-full h-[2px] bg-slate-900 rounded-full my-0.5"></span>
                          <span className="px-3 text-emerald-800 text-lg sm:text-xl lg:text-2xl font-serif">
                            <span className="italic">n</span>
                            <sub className="text-xs sm:text-sm text-emerald-700 font-bold ml-0.5 not-italic">1</sub>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Chú thích nhỏ bên dưới theo đúng SGK */}
                  <div className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-200/80 space-y-1.5 text-xs text-slate-700">
                    <div className="font-bold text-slate-800 text-[11px] uppercase tracking-wide text-emerald-800">
                      Trong đó:
                    </div>
                    <ul className="space-y-1.5 leading-relaxed text-xs sm:text-sm pl-1">
                      <li className="flex items-start space-x-2">
                        <span className="text-emerald-600 font-bold select-none">•</span>
                        <span>
                          <strong className="text-slate-900 font-serif italic">i</strong> là góc tới; <strong className="text-slate-900 font-serif italic">r</strong> là góc khúc xạ.
                        </span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-emerald-600 font-bold select-none">•</span>
                        <span>
                          <strong className="text-slate-900 font-serif">
                            <span className="italic">n</span><sub className="text-[11px] not-italic">21</sub>
                          </strong>: chiết suất tỉ đối của môi trường 2 đối với môi trường 1.
                        </span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-emerald-600 font-bold select-none">•</span>
                        <span>
                          <strong className="text-slate-900 font-serif">
                            <span className="italic">n</span><sub className="text-[11px] not-italic">1</sub>
                          </strong>,{' '}
                          <strong className="text-slate-900 font-serif">
                            <span className="italic">n</span><sub className="text-[11px] not-italic">2</sub>
                          </strong>: chiết suất tuyệt đối của môi trường 1 và môi trường 2.
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Dạng tương đương (nhỏ hơn, phụ) */}
                  <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-slate-500 uppercase text-[10px] tracking-wide">
                        Dạng tương đương:
                      </span>
                      <span className="font-bold text-cyan-800 font-mono text-sm">
                        n₁ · sin(i) = n₂ · sin(r)
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 italic">
                      (Dạng tích đối xứng giúp việc biến đổi toán học và tính toán thuận tiện)
                    </span>
                  </div>
                </div>

                {/* Navigation to Step 6: Vận dụng */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3">
                  <div className="text-xs text-slate-500">
                    Chúc mừng em đã hoàn thành 5 bước nghiên cứu khám phá!
                  </div>
                  <button
                    onClick={() => {
                      onStepChange?.('apply');
                      setTimeout(() => {
                        const el = document.getElementById('step-apply');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }, 50);
                    }}
                    className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-98"
                  >
                    <span>TIẾP TỤC: BƯỚC 6 – VẬN DỤNG</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: APPLICATION (BƯỚC 6: VẬN DỤNG) */}
          {(isLawUnlocked ||
            teacherSettings.showFormulaEarly ||
            predictionState.applySubmitted ||
            isTeacherUnlocked ||
            currentStep === 'apply') && (
            <ApplicationStep
              answers={predictionState.applyAnswers}
              isSubmitted={predictionState.applySubmitted}
              score={predictionState.applyScore}
              onUpdateAnswers={(answers) =>
                onUpdatePredictions({ applyAnswers: answers })
              }
              onSubmit={(score) => {
                onUpdatePredictions({
                  applySubmitted: true,
                  applyScore: score,
                });
                onStepChange?.('apply');
              }}
              onReset={() => {
                onUpdatePredictions({
                  applyAnswers: {},
                  applySubmitted: false,
                  applyScore: 0,
                });
              }}
              onBackToConclusion={() => {
                onStepChange?.('conclusion');
                const el = document.getElementById('step-conclusion');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          )}
        </div>
      ) : (
        <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl space-y-3 shadow-2xs">
          <HelpCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <h4 className="text-base font-bold text-slate-800">Khu vực đo đạc đang chờ dự đoán</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Em hãy hoàn thành dự đoán ở Bước 1 trước khi bắt đầu đo đạc trên mô phỏng.
          </p>
        </div>
      )}

      {/* ANGLE READING QUIZ MODAL */}
      <AngleReadingModal
        isOpen={isAngleQuizOpen}
        onClose={() => setIsAngleQuizOpen(false)}
        iDeg={iDeg}
        rDeg={currentPhysics.rDeg}
        onConfirmMeasured={() => {
          setIsMeasured(true);
        }}
      />
    </div>
  );
};

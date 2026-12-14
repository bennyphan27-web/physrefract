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
  SearchCheck,
  AlertCircle,
  ArrowRight,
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
      <div className="phys-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
            Thí nghiệm 2 • Đo đạc &amp; khám phá định luật
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#17243A] mt-0.5 leading-snug">
            TÌM HIỂU MỐI LIÊN HỆ GIỮA GÓC TỚI VÀ GÓC KHÚC XẠ
          </h2>
          <p className="text-xs sm:text-sm text-[#53647D] mt-1">
            Đo đạc nhiều góc tới i, tính sin(i), sin(r) và khám phá định luật khúc xạ ánh sáng.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSGKModal}
          className="phys-btn phys-btn-secondary text-xs shrink-0"
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>So sánh với SGK</span>
        </button>
      </div>

      {/* STEP 1: PRE-EXPERIMENT PREDICTION CARD */}
      <div id="step-predict" className="phys-card p-4 sm:p-6 space-y-4 scroll-mt-36">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-[#FFF8EB] border border-[#F7DCAD] text-[#E9A23B] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-[#17243A] text-base">BƯỚC 1: EM HÃY DỰ ĐOÁN VỀ GÓC KHÚC XẠ</h3>
            <p className="text-xs sm:text-sm text-[#53647D]">
              Trước khi tiến hành đo đạc trên mô phỏng, hãy đưa ra dự đoán của em.
            </p>
          </div>
        </div>

        <div className="phys-subpanel p-4 sm:p-5 space-y-3.5">
          <p className="text-sm font-semibold text-[#17243A] leading-relaxed">
            Câu hỏi: &ldquo;Em dự đoán góc khúc xạ <strong className="phys-metric">r</strong> so với góc tới <strong className="phys-metric">i</strong> sẽ như thế nào khi ánh sáng truyền từ không khí vào thủy tinh?&rdquo;
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'A', text: 'A. r > i (Góc khúc xạ lớn hơn góc tới)' },
              { id: 'B', text: 'B. r = i (Góc khúc xạ bằng góc tới)' },
              { id: 'C', text: 'C. r < i (Góc khúc xạ nhỏ hơn góc tới)' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectAngleRelation(opt.id as 'A' | 'B' | 'C')}
                disabled={predictionState.exp2AngleRelationSubmitted && !teacherSettings.allowRetake}
                className={`min-h-[44px] p-3.5 text-left rounded-[14px] text-xs sm:text-sm font-semibold border transition-all cursor-pointer disabled:cursor-default ${
                  predictionState.exp2AngleRelationChoice === opt.id
                    ? 'bg-[#EAF6FF] border-[#1557C0] text-[#1557C0] ring-2 ring-[#1557C0]/15'
                    : 'bg-white border-[#D9E7F5] text-[#17243A] hover:border-[#49A8E8] hover:bg-[#EAF6FF]/50'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>

          {!predictionState.exp2AngleRelationSubmitted ? (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleSubmitAngleRelation}
                disabled={!predictionState.exp2AngleRelationChoice}
                className="phys-btn phys-btn-primary w-full sm:w-auto px-6"
              >
                XÁC NHẬN DỰ ĐOÁN
              </button>
            </div>
          ) : (
            <div className="p-3.5 bg-[#ECFDF5] border border-[#BCEAD5] rounded-[14px] text-xs sm:text-sm text-[#166534] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle className="w-4 h-4 text-[#16A36A] shrink-0" />
                <span>
                  Dự đoán của em đã được ghi nhận: <strong>{getPredictionComparisonText()}</strong>. Hãy đo đạc thực nghiệm bên dưới để kiểm chứng!
                </span>
              </div>
              {teacherSettings.allowRetake && (
                <button
                  type="button"
                  onClick={() => onUpdatePredictions({ exp2AngleRelationSubmitted: false })}
                  className="underline text-xs text-[#1557C0] hover:text-[#1249A3] font-semibold cursor-pointer shrink-0"
                >
                  Chọn lại
                </button>
              )}
            </div>
          )}
        </div>

        {/* Optional Fine-grained Estimates */}
        {isAngleRelationDone && (
          <div className="phys-subpanel p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#17243A] font-semibold text-xs sm:text-sm">
              <Brain className="w-4 h-4 text-[#1557C0] shrink-0" />
              <span>(Tùy chọn) Dự đoán ước lượng giá trị số của góc r (°):</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {[
                { angle: 20, val: estimate20, setVal: setEstimate20 },
                { angle: 40, val: estimate40, setVal: setEstimate40 },
                { angle: 60, val: estimate60, setVal: setEstimate60 },
                { angle: 80, val: estimate80, setVal: setEstimate80 },
              ].map((item) => (
                <div key={item.angle} className="p-3 bg-white border border-[#D9E7F5] rounded-[14px] space-y-1.5">
                  <div className="text-[#1557C0] font-bold phys-metric text-xs">Khi i = {item.angle}°</div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0"
                      max="90"
                      value={item.val}
                      onChange={(e) => item.setVal(e.target.value)}
                      disabled={predictionState.exp2EstimatesSubmitted && !teacherSettings.allowRetake}
                      className="w-full min-h-[38px] px-2.5 py-1.5 bg-[#F7FAFE] border border-[#D9E7F5] rounded-[10px] text-[#17243A] phys-metric text-center font-bold text-sm focus:outline-none focus:border-[#1557C0] focus:bg-white"
                    />
                    <span className="text-[#53647D] phys-metric font-semibold">°</span>
                  </div>
                </div>
              ))}
            </div>

            {!predictionState.exp2EstimatesSubmitted && (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleSaveEstimates}
                  className="phys-btn phys-btn-secondary text-xs"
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
        <div id="step-experiment" className="space-y-6 scroll-mt-36">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Simulation Canvas */}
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
                onMeasure={() => setIsAngleQuizOpen(true)}
              />
            </div>

            {/* Controls */}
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
              <div className="phys-card p-4 sm:p-5 text-xs sm:text-sm space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#17243A]">Quy trình thực hiện phép đo</span>
                  <span className="px-2.5 py-1 rounded-[10px] bg-[#ECFDF5] text-[#16A36A] phys-metric text-xs font-bold border border-[#BCEAD5]">
                    Đã đo: {records.length} lần
                  </span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-[#53647D] leading-relaxed">
                  <li>Chọn góc tới <span className="phys-metric font-semibold text-[#17243A]">i</span> bằng thanh trượt hoặc nút góc nhanh (20°, 40°, 60°, 80°).</li>
                  <li>Bấm nút <strong className="text-[#1557C0]">Đo góc</strong> để quan sát thước đo độ và thực hành đọc góc.</li>
                  <li>Sau khi đọc góc, bấm <strong className="text-[#1557C0]">Thêm vào bảng</strong> để ghi số liệu và tính tỉ số.</li>
                </ol>
              </div>
            </div>
          </div>

          {/* POST-MEASUREMENT PREDICTION VERIFICATION */}
          {(isMeasured || records.length > 0) && (
            <div className="phys-card p-4 sm:p-6 space-y-4 border-[#BCEAD5]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[14px] bg-[#ECFDF5] text-[#16A36A] border border-[#BCEAD5] flex items-center justify-center shrink-0">
                  <SearchCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-[#17243A] text-base">KIỂM CHỨNG DỰ ĐOÁN</h3>
                  <p className="text-xs sm:text-sm text-[#53647D]">
                    Đối chiếu dự đoán ban đầu của em với các số liệu thực nghiệm thu được
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="phys-subpanel p-3.5 space-y-1">
                  <div className="text-[#7B8CA3] font-medium text-xs">Dự đoán của em:</div>
                  <div className="font-bold phys-metric text-[#17243A]">
                    {predictionState.exp2AngleRelationChoice === 'A'
                      ? 'r > i (Góc khúc xạ lớn hơn góc tới)'
                      : predictionState.exp2AngleRelationChoice === 'B'
                      ? 'r = i (Góc khúc xạ bằng góc tới)'
                      : 'r < i (Góc khúc xạ nhỏ hơn góc tới)'}
                  </div>
                </div>

                <div className="p-3.5 bg-[#EAF6FF]/75 border border-[#B6D3EE] rounded-[14px] space-y-1">
                  <div className="text-[#0284C7] font-medium text-xs">Kết quả thực nghiệm:</div>
                  <div className="font-bold phys-metric text-[#1557C0]">
                    r &lt; i (Ví dụ: i = 20° → r ≈ 13,2°; i = 40° → r ≈ 25,4°)
                  </div>
                </div>
              </div>

              {/* Feedback banner */}
              {isAngleRelationCorrect ? (
                <div className="p-4 bg-[#ECFDF5] border border-[#BCEAD5] rounded-[14px] flex items-start gap-2.5 text-xs sm:text-sm text-[#17243A]">
                  <CheckCircle className="w-5 h-5 text-[#16A36A] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#166534]">Dự đoán chính xác!</div>
                    <p className="mt-0.5 leading-relaxed text-[#53647D]">
                      Kết quả thực nghiệm đã xác nhận dự đoán của em: Khi tia sáng truyền từ không khí vào thủy tinh, tia khúc xạ luôn bị bẻ cong lệch về phía gần pháp tuyến hơn so với tia tới (<strong className="phys-metric text-[#17243A]">r &lt; i</strong>).
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[#EAF6FF]/75 border border-[#B6D3EE] rounded-[14px] flex items-start gap-2.5 text-xs sm:text-sm text-[#17243A]">
                  <AlertCircle className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#1557C0]">Kết quả thực nghiệm khác dự đoán</div>
                    <p className="mt-0.5 leading-relaxed text-[#53647D]">
                      Qua bảng số liệu đo đạc thực tế, góc khúc xạ <span className="phys-metric font-semibold">r</span> luôn nhỏ hơn góc tới <span className="phys-metric font-semibold">i</span> (<span className="phys-metric font-semibold">r &lt; i</span>). Em hãy quan sát kĩ góc lệch của tia khúc xạ trên thước đo độ!
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: EXPERIMENTAL DATA TABLE */}
          <div id="step-measure" className="phys-card p-4 sm:p-6 space-y-4 scroll-mt-36">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D9E7F5]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[14px] bg-[#EAF6FF] text-[#1557C0] border border-[#D9E7F5] flex items-center justify-center shrink-0">
                  <Table className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-[#17243A] text-base">BƯỚC 3: QUAN SÁT VÀ ĐO ĐẠC</h3>
                  <p className="text-xs sm:text-sm text-[#53647D]">
                    Bảng số liệu thực nghiệm: Ghi lại các kết quả đo đạc, tính sin(i), sin(r) và tỉ số
                  </p>
                </div>
              </div>

              {/* Table Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={handleGenerateStandardData}
                  className="phys-btn phys-btn-cyan text-xs flex-1 sm:flex-none"
                  title="Tự động nạp bộ 5 góc mẫu 0, 20, 40, 60, 80 độ"
                >
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>TẠO BỘ DỮ LIỆU THỰC NGHIỆM</span>
                </button>

                <button
                  type="button"
                  onClick={onClearRecords}
                  disabled={records.length === 0}
                  className="phys-btn phys-btn-danger-soft text-xs"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>Xóa bảng</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-[16px] border border-[#D9E7F5] bg-white">
              <table className="w-full min-w-[680px] text-left text-xs phys-metric">
                <thead className="bg-[#F7FAFE] text-[#53647D] border-b border-[#D9E7F5] uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-3.5 py-3 font-bold">STT</th>
                    <th className="px-3.5 py-3 text-[#1557C0] font-bold">Góc tới i</th>
                    <th className="px-3.5 py-3 font-sans font-bold">Dự đoán</th>
                    <th className="px-3.5 py-3 text-[#0284C7] font-bold">Góc khúc xạ r</th>
                    <th className="px-3.5 py-3 text-[#1557C0] font-bold">sin(i)</th>
                    <th className="px-3.5 py-3 text-[#0284C7] font-bold">sin(r)</th>
                    <th className="px-3.5 py-3 text-[#16A36A] font-bold">sin(i) / sin(r)</th>
                    <th className="px-3.5 py-3 text-right font-sans font-bold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9E7F5] text-[#17243A]">
                  {records.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F7FAFE] transition-colors">
                      <td className="px-3.5 py-3 font-bold text-[#7B8CA3]">#{r.stt}</td>
                      <td className="px-3.5 py-3 text-[#1557C0] font-bold">{r.iDeg}°</td>
                      <td className="px-3.5 py-3 text-[#53647D] font-sans">
                        {r.predictedComparison || (r.predictedR !== undefined ? `r ≈ ${r.predictedR}°` : 'r < i')}
                      </td>
                      <td className="px-3.5 py-3 text-[#0284C7] font-bold">{r.rDeg.toFixed(1)}°</td>
                      <td className="px-3.5 py-3 text-[#17243A]">{r.sinI.toFixed(3)}</td>
                      <td className="px-3.5 py-3 text-[#17243A]">{r.sinR.toFixed(3)}</td>
                      <td className="px-3.5 py-3 text-[#16A36A] font-bold text-sm">
                        {r.iDeg === 0 ? '1,50 (qui ước)' : formatVNNumber(r.ratio, 2)}
                      </td>
                      <td className="px-3.5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(r.id)}
                          className="p-2 rounded-[10px] hover:bg-[#FFF1F3] text-[#7B8CA3] hover:text-[#DC4C64] transition-colors cursor-pointer"
                          title="Xóa dòng này"
                          aria-label={`Xóa dòng ${r.stt}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {records.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-[#7B8CA3] font-sans text-xs sm:text-sm">
                        Chưa có dữ liệu đo. Hãy chọn góc tới, bấm <strong>Đo góc</strong> rồi bấm <strong>Thêm vào bảng</strong>.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mean Statistics Banner */}
            {count > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#EAF6FF]/75 border border-[#B6D3EE] rounded-[14px] text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-[#17243A]">
                  <span className="text-[#53647D]">Số phép đo hợp lệ:</span>
                  <span className="font-bold phys-metric text-[#1557C0]">{count}</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[#53647D]">Giá trị trung bình tỉ số:</span>
                  <span className="px-3 py-1 bg-white border border-[#BCEAD5] rounded-[10px] text-[#16A36A] font-bold phys-metric text-sm">
                    mean(sin(i) / sin(r)) ≈ {formatVNNumber(meanRatio, 2)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* INTERACTIVE GRAPH */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-12 min-w-0">
              <RefractionGraph
                records={records}
                n1={teacherSettings.customN1}
                n2={teacherSettings.customN2}
              />
            </div>
          </div>

          {/* STEP 4: DATA ANALYSIS */}
          {records.length >= 3 || isTeacherUnlocked || currentStep === 'analyze' ? (
            <div id="step-analyze" className="phys-card p-4 sm:p-6 space-y-5 scroll-mt-36">
              <div className="flex items-center gap-3 pb-4 border-b border-[#D9E7F5]">
                <div className="w-10 h-10 rounded-[14px] bg-[#EAF6FF] text-[#1557C0] border border-[#D9E7F5] flex items-center justify-center shrink-0">
                  <Brain className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-[#17243A] text-base">BƯỚC 4: PHÂN TÍCH QUY LUẬT</h3>
                  <p className="text-xs sm:text-sm text-[#53647D]">
                    Phân tích bảng số liệu và biểu đồ để tự tìm ra quy luật khúc xạ ánh sáng
                  </p>
                </div>
              </div>

              {/* Status banner when records < 3 */}
              {records.length < 3 && (
                <div className="p-4 bg-[#FFF8EB] border border-[#F7DCAD] rounded-[14px] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#17243A]">
                  <div className="flex items-center gap-2 min-w-0">
                    <Info className="w-4 h-4 text-[#E9A23B] shrink-0" />
                    <span className="text-[#53647D]">
                      {records.length === 0
                        ? 'Chưa có dữ liệu đo đạc từ Bước 3 (cần ít nhất 3 lần đo để quan sát tỉ số sin i / sin r).'
                        : `Hiện mới có ${records.length} số liệu đo đạc (khuyến nghị từ 3 số liệu trở lên).`}
                      {' '}Thầy/Cô có thể nạp nhanh dữ liệu mẫu để minh họa:
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateStandardData}
                    className="phys-btn phys-btn-primary text-xs shrink-0"
                  >
                    <Zap className="w-4 h-4 shrink-0" />
                    <span>Nạp bộ 5 số liệu mẫu</span>
                  </button>
                </div>
              )}

              {/* Discovery Question 1 */}
              <div className="phys-subpanel p-4 sm:p-5 space-y-3.5">
                <p className="text-xs sm:text-sm font-semibold text-[#17243A] leading-relaxed">
                  1. Khi tăng góc tới <span className="phys-metric text-[#1557C0] font-bold">i</span>, góc khúc xạ <span className="phys-metric text-[#0284C7] font-bold">r</span> biến đổi như thế nào và tỉ lệ giữa chúng có bằng nhau không?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'A', text: 'A. Góc r giảm và tỉ lệ thuận i = r' },
                    { id: 'B', text: 'B. Góc r tăng, nhưng r không tỉ lệ thuận với i' },
                    { id: 'C', text: 'C. Góc r luôn bằng góc i trong mọi trường hợp' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdatePredictions({ exp2LawQ1: opt.id as 'A' | 'B' | 'C' })
                      }
                      className={`min-h-[44px] p-3.5 text-left rounded-[14px] text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                        predictionState.exp2LawQ1 === opt.id
                          ? 'bg-[#EAF6FF] border-[#1557C0] text-[#1557C0] font-bold ring-2 ring-[#1557C0]/15'
                          : 'bg-white border-[#D9E7F5] text-[#17243A] hover:border-[#49A8E8] hover:bg-[#EAF6FF]/50'
                      }`}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>

                {!predictionState.exp2LawQ1Submitted ? (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => onUpdatePredictions({ exp2LawQ1Submitted: true })}
                      disabled={!predictionState.exp2LawQ1}
                      className="phys-btn phys-btn-primary text-xs"
                    >
                      Xác nhận câu 1
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 bg-[#ECFDF5] border border-[#BCEAD5] rounded-[12px] text-xs sm:text-sm text-[#166534]">
                    Chính xác! Khi góc tới tăng thì góc khúc xạ cũng tăng, nhưng không tỉ lệ thuận tuyến tính với nhau.
                  </div>
                )}
              </div>

              {/* Discovery Question 2 */}
              <div className="phys-subpanel p-4 sm:p-5 space-y-3.5">
                <p className="text-xs sm:text-sm font-semibold text-[#17243A] leading-relaxed">
                  2. Em quan sát cột tỉ số <span className="phys-metric text-[#16A36A] font-bold">sin(i) / sin(r)</span> trong bảng: Tỉ số này thay đổi như thế nào qua các lần đo?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {[
                    { id: 'A', text: 'A. Tăng mạnh' },
                    { id: 'B', text: 'B. Giảm mạnh' },
                    { id: 'C', text: 'C. Gần như không đổi (hằng số ≈ 1,50)' },
                    { id: 'D', text: 'D. Không thể xác định' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdatePredictions({ exp2LawQ2: opt.id as 'A' | 'B' | 'C' | 'D' })
                      }
                      className={`min-h-[44px] p-3.5 text-left rounded-[14px] text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                        predictionState.exp2LawQ2 === opt.id
                          ? 'bg-[#EAF6FF] border-[#1557C0] text-[#1557C0] font-bold ring-2 ring-[#1557C0]/15'
                          : 'bg-white border-[#D9E7F5] text-[#17243A] hover:border-[#49A8E8] hover:bg-[#EAF6FF]/50'
                      }`}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>

                {!predictionState.exp2LawQ2Submitted ? (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => onUpdatePredictions({ exp2LawQ2Submitted: true })}
                      disabled={!predictionState.exp2LawQ2}
                      className="phys-btn phys-btn-primary text-xs"
                    >
                      Xác nhận câu 2
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 bg-[#ECFDF5] border border-[#BCEAD5] rounded-[12px] text-xs sm:text-sm text-[#166534]">
                    Rất tuyệt vời! Tỉ số giữa sin góc tới và sin góc khúc xạ là một <strong>hằng số không đổi</strong> đối với hai môi trường xác định.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="phys-card p-6 sm:p-8 text-center space-y-2.5">
              <div className="w-11 h-11 mx-auto rounded-[14px] bg-[#EAF6FF] border border-[#D9E7F5] text-[#1557C0] flex items-center justify-center">
                <Info className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#17243A] text-sm sm:text-base">Cần thêm dữ liệu thực nghiệm</h4>
              <p className="text-xs sm:text-sm text-[#53647D] max-w-md mx-auto leading-relaxed">
                Em hãy đo ít nhất <strong>3 góc tới khác nhau</strong> (ví dụ 20°, 40°, 60°) để mở khóa phần phân tích quy luật và biểu đồ tương quan!
              </p>
            </div>
          )}

          {/* UNLOCK LAW CTA */}
          {!isLawUnlocked &&
            !teacherSettings.showFormulaEarly &&
            !isTeacherUnlocked &&
            currentStep !== 'conclusion' &&
            records.length >= 3 && (
            <div className="phys-card p-6 bg-[#EAF6FF]/70 border-[#B6D3EE] text-center space-y-3.5">
              <div className="w-12 h-12 mx-auto rounded-[16px] bg-white border border-[#D9E7F5] text-[#1557C0] flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="text-base sm:text-lg font-bold text-[#17243A]">
                Em đã thu thập đủ dữ liệu thực nghiệm và phát hiện quy luật!
              </h4>
              <p className="text-xs sm:text-sm text-[#53647D] max-w-lg mx-auto">
                Hãy bấm nút dưới đây để chính thức mở khóa Định luật Khúc xạ Ánh sáng chuẩn mực.
              </p>
              <button
                type="button"
                onClick={handleUnlockConclusion}
                className="phys-btn phys-btn-primary px-7 py-3 mx-auto"
              >
                <Unlock className="w-4 h-4 shrink-0" />
                <span>MỞ KHÓA KẾT LUẬN &amp; ĐỊNH LUẬT KHÚC XẠ</span>
              </button>
            </div>
          )}

          {/* STEP 5: FORMAL CONCLUSION & SNELL'S LAW */}
          {(isLawUnlocked ||
            teacherSettings.showFormulaEarly ||
            isTeacherUnlocked ||
            currentStep === 'conclusion') && (
            <div
              id="step-conclusion"
              className="phys-card p-4 sm:p-6 border-[#B6D3EE] space-y-5 scroll-mt-36"
            >
              <div className="flex items-center gap-3 pb-4 border-b border-[#D9E7F5]">
                <div className="w-11 h-11 rounded-[14px] bg-[#ECFDF5] text-[#16A36A] border border-[#BCEAD5] flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#16A36A] uppercase tracking-wider">
                    Bước 5 • Kết luận trọng tâm
                  </div>
                  <h3 className="font-extrabold text-[#17243A] text-base sm:text-lg">
                    ĐỊNH LUẬT KHÚC XẠ ÁNH SÁNG
                  </h3>
                </div>
              </div>

              <div className="space-y-5 text-sm text-[#53647D] leading-relaxed">
                {/* 1. Phát biểu định luật chuẩn SGK */}
                <div className="phys-subpanel p-4 sm:p-5 space-y-2.5">
                  <p className="font-bold text-[#1557C0]">
                    1. Phát biểu định luật:
                  </p>
                  <ul className="space-y-2 text-[#17243A]">
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1557C0] mt-2 shrink-0" />
                      <span>Tia khúc xạ nằm trong mặt phẳng tới và ở phía bên kia pháp tuyến so với tia tới.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1557C0] mt-2 shrink-0" />
                      <span>
                        Với hai môi trường trong suốt nhất định, <strong>tỉ số giữa sin của góc tới (sin i) và sin của góc khúc xạ (sin r) luôn không đổi</strong>.
                      </span>
                    </li>
                  </ul>
                </div>

                {/* 2. Biểu thức toán học bám sát SGK */}
                <div className="p-4 sm:p-6 bg-[#EAF6FF]/65 border border-[#B6D3EE] rounded-[18px] space-y-4">
                  <div className="text-xs text-[#1557C0] uppercase font-bold tracking-wider">
                    2. Biểu thức toán học của định luật (SGK):
                  </div>

                  {/* Main Formulas Card */}
                  <div className="flex flex-col items-center justify-center space-y-5 py-6 px-4 bg-white border border-[#D9E7F5] rounded-[16px]">
                    {/* Công thức 1 */}
                    <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-2 text-2xl sm:text-3xl font-extrabold text-[#17243A] tracking-tight">
                      <div className="inline-flex flex-col items-center justify-center">
                        <span className="px-3 text-[#1557C0] text-xl sm:text-2xl font-serif italic">
                          sin i
                        </span>
                        <span className="w-full h-[2.5px] bg-[#17243A] rounded-full my-0.5"></span>
                        <span className="px-3 text-[#0284C7] text-xl sm:text-2xl font-serif italic">
                          sin r
                        </span>
                      </div>
                      <span className="text-[#7B8CA3] font-light select-none text-2xl sm:text-3xl">=</span>
                      <span className="text-[#16A36A] font-semibold text-xl sm:text-2xl font-sans">
                        hằng số
                      </span>
                      <span className="text-[#7B8CA3] font-light select-none text-2xl sm:text-3xl">=</span>
                      <span className="text-[#17243A] font-bold inline-flex items-baseline font-serif">
                        <span className="italic">n</span>
                        <sub className="text-base sm:text-lg text-[#1557C0] font-bold ml-0.5 not-italic">
                          21
                        </sub>
                      </span>
                    </div>

                    {/* Công thức 2 */}
                    <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-2 text-xl sm:text-2xl font-extrabold text-[#17243A] tracking-tight pt-1">
                      <span className="text-[#17243A] font-bold inline-flex items-baseline font-serif">
                        <span className="italic">n</span>
                        <sub className="text-sm sm:text-base text-[#1557C0] font-bold ml-0.5 not-italic">
                          21
                        </sub>
                      </span>
                      <span className="text-[#7B8CA3] font-light select-none text-xl sm:text-2xl">=</span>
                      <div className="inline-flex flex-col items-center justify-center">
                        <span className="px-3 text-[#0284C7] text-lg sm:text-xl font-serif">
                          <span className="italic">n</span>
                          <sub className="text-xs sm:text-sm text-[#0284C7] font-bold ml-0.5 not-italic">2</sub>
                        </span>
                        <span className="w-full h-[2px] bg-[#17243A] rounded-full my-0.5"></span>
                        <span className="px-3 text-[#1557C0] text-lg sm:text-xl font-serif">
                          <span className="italic">n</span>
                          <sub className="text-xs sm:text-sm text-[#1557C0] font-bold ml-0.5 not-italic">1</sub>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Chú thích */}
                  <div className="p-4 bg-white rounded-[14px] border border-[#D9E7F5] space-y-1.5 text-xs sm:text-sm text-[#53647D]">
                    <div className="font-bold text-[11px] uppercase tracking-wide text-[#1557C0]">
                      Trong đó:
                    </div>
                    <ul className="space-y-1.5 leading-relaxed pl-1">
                      <li className="flex items-start gap-2">
                        <span className="text-[#1557C0] font-bold select-none">•</span>
                        <span>
                          <strong className="text-[#17243A] font-serif italic">i</strong> là góc tới; <strong className="text-[#17243A] font-serif italic">r</strong> là góc khúc xạ.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#1557C0] font-bold select-none">•</span>
                        <span>
                          <strong className="text-[#17243A] font-serif">
                            <span className="italic">n</span><sub className="text-[11px] not-italic">21</sub>
                          </strong>: chiết suất tỉ đối của môi trường 2 đối với môi trường 1.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#1557C0] font-bold select-none">•</span>
                        <span>
                          <strong className="text-[#17243A] font-serif">
                            <span className="italic">n</span><sub className="text-[11px] not-italic">1</sub>
                          </strong>,{' '}
                          <strong className="text-[#17243A] font-serif">
                            <span className="italic">n</span><sub className="text-[11px] not-italic">2</sub>
                          </strong>: chiết suất tuyệt đối của môi trường 1 và môi trường 2.
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Dạng tương đương */}
                  <div className="p-3.5 bg-white rounded-[14px] border border-[#D9E7F5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#53647D]">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#7B8CA3] uppercase text-[11px] tracking-wide">
                        Dạng tương đương:
                      </span>
                      <span className="font-bold text-[#1557C0] phys-metric text-sm">
                        n₁ · sin(i) = n₂ · sin(r)
                      </span>
                    </div>
                    <span className="text-[11px] text-[#7B8CA3] italic">
                      (Dạng tích đối xứng giúp việc biến đổi và tính toán thuận tiện)
                    </span>
                  </div>
                </div>

                {/* Navigation to Step 6 */}
                <div className="pt-4 border-t border-[#D9E7F5] flex items-center justify-between flex-wrap gap-3">
                  <div className="text-xs sm:text-sm text-[#53647D]">
                    Chúc mừng em đã hoàn thành 5 bước nghiên cứu khám phá!
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onStepChange?.('apply');
                      setTimeout(() => {
                        const el = document.getElementById('step-apply');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }, 50);
                    }}
                    className="phys-btn phys-btn-primary w-full sm:w-auto px-6"
                  >
                    <span>TIẾP TỤC: BƯỚC 6 – VẬN DỤNG</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: APPLICATION */}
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
        <div className="phys-card p-8 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-[16px] bg-[#FFF8EB] border border-[#F7DCAD] text-[#E9A23B] flex items-center justify-center">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-[#17243A]">Khu vực đo đạc đang chờ dự đoán</h4>
          <p className="text-xs sm:text-sm text-[#53647D] max-w-md mx-auto leading-relaxed">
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

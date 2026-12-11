import React, { useState, useEffect, useMemo } from 'react';
import {
  MeasurementRecord,
  PredictionState,
  TeacherSettings,
  LabStep,
} from './types';
import { Header } from './components/Header';
import { Experiment1View } from './components/Experiment1View';
import { Experiment2View } from './components/Experiment2View';
import { WorkflowSorter } from './components/WorkflowSorter';
import { TeacherSettingsModal } from './components/TeacherSettingsModal';
import { TeacherAuthModal } from './components/TeacherAuthModal';
import { SGKComparisonModal } from './components/SGKComparisonModal';
import { RotateCcw, AlertTriangle, Sparkles, BookOpen } from 'lucide-react';

const DEFAULT_PREDICTION_STATE: PredictionState = {
  exp1Choice: undefined,
  exp1Submitted: false,
  exp1ObsChoice: undefined,
  exp1ObsSubmitted: false,
  exp2AngleRelationChoice: undefined,
  exp2AngleRelationSubmitted: false,
  exp2TrendChoice: undefined,
  exp2TrendSubmitted: false,
  exp2Estimates: {
    20: 15,
    40: 25,
    60: 35,
    80: 40,
  },
  exp2EstimatesSubmitted: false,
  exp2LawQ1: undefined,
  exp2LawQ1Submitted: false,
  exp2LawQ2: undefined,
  exp2LawQ2Submitted: false,
  applyAnswers: {},
  applySubmitted: false,
  applyScore: 0,
};

const DEFAULT_TEACHER_SETTINGS: TeacherSettings = {
  forcePrediction: true,
  showAnswers: false,
  showFormulaEarly: false,
  allowRetake: true,
  showSampleData: false,
  customN1: 1.0,
  customN2: 1.5,
  medium1Name: 'KHÔNG KHÍ',
  medium2Name: 'THỦY TINH',
};

export default function App() {
  const [currentTab, setCurrentTab] = useState<'exp1' | 'exp2' | 'workflow'>('exp1');
  const [currentStep, setCurrentStep] = useState<LabStep>('predict');
  const [records, setRecords] = useState<MeasurementRecord[]>([]);
  const [predictionState, setPredictionState] = useState<PredictionState>(DEFAULT_PREDICTION_STATE);
  const [teacherSettings, setTeacherSettings] = useState<TeacherSettings>(DEFAULT_TEACHER_SETTINGS);

  const [isTeacherAuthenticated, setIsTeacherAuthenticated] = useState(false);
  const [unlockAllSteps, setUnlockAllSteps] = useState(false);
  const [isTeacherAuthModalOpen, setIsTeacherAuthModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [isSGKModalOpen, setIsSGKModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Automatically update step according to progress (student mode or teacher with sequential mode)
  useEffect(() => {
    if (isTeacherAuthenticated && unlockAllSteps) {
      // In Teacher Mode with "Mở khóa 6 bước" ON, teacher has full navigation freedom - never auto-override!
      return;
    }
    if (currentTab === 'exp1') {
      if (!predictionState.exp1Submitted && teacherSettings.forcePrediction) {
        setCurrentStep('predict');
      } else if (!predictionState.exp1ObsSubmitted) {
        setCurrentStep('experiment');
      } else {
        setCurrentStep('measure');
      }
    } else if (currentTab === 'exp2') {
      if (!predictionState.exp2AngleRelationSubmitted && !predictionState.exp2EstimatesSubmitted && teacherSettings.forcePrediction) {
        setCurrentStep('predict');
      } else if (records.length < 3 && currentStep === 'predict') {
        setCurrentStep('measure');
      } else if (
        records.length >= 3 &&
        !predictionState.exp2LawQ2Submitted &&
        (currentStep === 'predict' || currentStep === 'measure')
      ) {
        setCurrentStep('analyze');
      } else if (
        predictionState.exp2LawQ2Submitted &&
        !predictionState.applySubmitted &&
        (currentStep === 'predict' || currentStep === 'measure' || currentStep === 'analyze')
      ) {
        setCurrentStep('conclusion');
      } else if (predictionState.applySubmitted) {
        setCurrentStep('apply');
      }
    }
  }, [
    isTeacherAuthenticated,
    unlockAllSteps,
    currentTab,
    predictionState.exp1Submitted,
    predictionState.exp1ObsSubmitted,
    predictionState.exp2AngleRelationSubmitted,
    predictionState.exp2EstimatesSubmitted,
    predictionState.exp2LawQ2Submitted,
    predictionState.applySubmitted,
    records.length,
    teacherSettings.forcePrediction,
  ]);

  // Track completed steps for progress (up to 6/6)
  const completedSteps = useMemo(() => {
    const list: LabStep[] = [];
    // 1. Predict
    if (predictionState.exp2AngleRelationSubmitted || predictionState.exp2EstimatesSubmitted || predictionState.exp1Submitted) {
      list.push('predict');
    }
    // 2. Experiment
    if (records.length > 0 || predictionState.exp1ObsSubmitted) {
      list.push('experiment');
    }
    // 3. Quan sát và đo đạc
    if (records.length >= 3) {
      list.push('measure');
    }
    // 4. Phân tích
    if (predictionState.exp2LawQ2Submitted) {
      list.push('analyze');
    }
    // 5. Kết luận
    if (predictionState.exp2LawQ2Submitted || predictionState.applySubmitted) {
      list.push('conclusion');
    }
    // 6. Vận dụng
    if (predictionState.applySubmitted) {
      list.push('apply');
    }
    return list;
  }, [predictionState, records.length]);

  // Handle switching steps from Header or In-page controls
  const handleStepChange = (step: LabStep) => {
    setCurrentStep(step);
    if (step === 'apply' || step === 'conclusion' || step === 'analyze' || step === 'measure') {
      if (currentTab !== 'exp2') {
        setCurrentTab('exp2');
      }
    } else if (currentTab === 'workflow') {
      setCurrentTab('exp2');
    }
    setTimeout(() => {
      const stepMap: Record<LabStep, string> = {
        predict: 'step-predict',
        experiment: 'step-experiment',
        measure: 'step-measure',
        analyze: 'step-analyze',
        conclusion: 'step-conclusion',
        apply: 'step-apply',
      };
      const el = document.getElementById(stepMap[step]);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 80);
  };

  // Handle Predictions updates
  const handleUpdatePredictions = (update: Partial<PredictionState>) => {
    setPredictionState((prev) => ({ ...prev, ...update }));
  };

  // Handle Records
  const handleAddRecord = (newRecord: MeasurementRecord) => {
    setRecords((prev) => [...prev, newRecord]);
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) =>
      prev
        .filter((r) => r.id !== id)
        .map((r, idx) => ({ ...r, stt: idx + 1 }))
    );
  };

  const handleClearRecords = () => {
    setRecords([]);
  };

  const handleSetRecords = (newRecords: MeasurementRecord[]) => {
    setRecords(newRecords);
  };

  // Teacher Area Access Flow
  const handleOpenTeacherArea = () => {
    if (isTeacherAuthenticated) {
      setIsTeacherModalOpen(true);
    } else {
      setIsTeacherAuthModalOpen(true);
    }
  };

  const handleTeacherAuthSuccess = () => {
    setIsTeacherAuthenticated(true);
    setIsTeacherAuthModalOpen(false);
    setIsTeacherModalOpen(true);
  };

  const handleTeacherLogout = () => {
    setIsTeacherAuthenticated(false);
    setUnlockAllSteps(false);
    setIsTeacherModalOpen(false);
  };

  // Reset all state
  const handleResetLab = () => {
    setRecords([]);
    setPredictionState(DEFAULT_PREDICTION_STATE);
    setCurrentStep('predict');
    setCurrentTab('exp1');
    setIsResetConfirmOpen(false);
  };

  return (
    <div className="min-h-screen text-slate-800 flex flex-col font-['Plus_Jakarta_Sans',sans-serif] bg-[#FFF5F8] bg-gradient-to-b from-[#FFF7FA] via-[#FFF1F6] to-[#FFF8FB]">
      {/* Sticky Header */}
      <Header
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        currentStep={currentStep}
        onStepChange={handleStepChange}
        completedSteps={completedSteps}
        onOpenTeacherSettings={handleOpenTeacherArea}
        onOpenSGKModal={() => setIsSGKModalOpen(true)}
        onResetLab={() => setIsResetConfirmOpen(true)}
        isTeacherAuthenticated={isTeacherAuthenticated}
        unlockAllSteps={unlockAllSteps}
        onLogoutTeacher={handleTeacherLogout}
      />

      {/* Main Laboratory Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentTab === 'exp1' && (
          <Experiment1View
            predictionState={predictionState}
            onUpdatePredictions={handleUpdatePredictions}
            teacherSettings={teacherSettings}
            onGoToExperiment2={() => setCurrentTab('exp2')}
            isTeacherAuthenticated={isTeacherAuthenticated}
            unlockAllSteps={unlockAllSteps}
          />
        )}

        {currentTab === 'exp2' && (
          <Experiment2View
            records={records}
            onAddRecord={handleAddRecord}
            onDeleteRecord={handleDeleteRecord}
            onClearRecords={handleClearRecords}
            onSetRecords={handleSetRecords}
            predictionState={predictionState}
            onUpdatePredictions={handleUpdatePredictions}
            teacherSettings={teacherSettings}
            onOpenSGKModal={() => setIsSGKModalOpen(true)}
            currentStep={currentStep}
            onStepChange={handleStepChange}
            isTeacherAuthenticated={isTeacherAuthenticated}
            unlockAllSteps={unlockAllSteps}
          />
        )}

        {currentTab === 'workflow' && (
          <div className="space-y-6">
            <WorkflowSorter />
          </div>
        )}
      </main>

      {/* Footer (Pastel Styled) */}
      <footer id="app-footer" className="mt-auto bg-white/80 backdrop-blur-sm border-t border-pink-200/80 py-5 text-center px-4">
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center space-y-1.5">
          <p className="text-xs sm:text-sm text-slate-600 font-medium tracking-wide">
            © 2026 PhysRefract · Thiết kế & phát triển bởi{' '}
            <span className="font-bold text-[#9D174D] bg-pink-100/80 px-2 py-0.5 rounded-lg border border-pink-200">
              GV. Phan Đặng Thảo Nguyên
            </span>
          </p>
          <p className="text-xs text-slate-400">
            Học liệu số mô phỏng tương tác · Khoa học tự nhiên 9 · Khúc xạ ánh sáng
          </p>
        </div>
      </footer>

      {/* MODALS */}
      {/* Teacher Authentication Modal */}
      <TeacherAuthModal
        isOpen={isTeacherAuthModalOpen}
        onClose={() => setIsTeacherAuthModalOpen(false)}
        onSuccess={handleTeacherAuthSuccess}
      />

      {/* Teacher Settings Modal (Protected) */}
      <TeacherSettingsModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        settings={teacherSettings}
        onUpdateSettings={(newSet) =>
          setTeacherSettings((prev) => ({ ...prev, ...newSet }))
        }
        onResetLab={handleResetLab}
        isTeacherAuthenticated={isTeacherAuthenticated}
        onLogout={handleTeacherLogout}
        unlockAllSteps={unlockAllSteps}
        onToggleUnlockAllSteps={setUnlockAllSteps}
      />

      {/* SGK Comparison Modal */}
      <SGKComparisonModal
        isOpen={isSGKModalOpen}
        onClose={() => setIsSGKModalOpen(false)}
      />

      {/* Reset Confirmation Dialog (Pastel Styled) */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-pink-200 w-full max-w-md rounded-2xl shadow-xl p-6 space-y-4">
            <div className="flex items-center space-x-3 text-amber-600">
              <div className="p-2 bg-amber-50 rounded-xl border border-amber-200">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Đặt lại toàn bộ thí nghiệm?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Thao tác này sẽ xóa toàn bộ số liệu đo đạc trong bảng, xóa các câu trả lời dự đoán và đưa mô phỏng về trạng thái ban đầu.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleResetLab}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                Xác nhận đặt lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

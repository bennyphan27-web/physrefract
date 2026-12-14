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
  const [stepByModule, setStepByModule] = useState<{ exp1: LabStep; exp2: LabStep }>({
    exp1: 'predict',
    exp2: 'predict',
  });
  const currentStep: LabStep =
    currentTab === 'exp1' ? stepByModule.exp1 : stepByModule.exp2;
  const [records, setRecords] = useState<MeasurementRecord[]>([]);
  const [predictionState, setPredictionState] = useState<PredictionState>(DEFAULT_PREDICTION_STATE);
  const [teacherSettings, setTeacherSettings] = useState<TeacherSettings>(DEFAULT_TEACHER_SETTINGS);

  const [isTeacherAuthenticated, setIsTeacherAuthenticated] = useState(false);
  const [unlockAllSteps, setUnlockAllSteps] = useState(false);
  const [isTeacherAuthModalOpen, setIsTeacherAuthModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [isSGKModalOpen, setIsSGKModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Automatically update step according to each module's own progress (Module 3 is never part of 6-step flow)
  useEffect(() => {
    if (isTeacherAuthenticated && unlockAllSteps) {
      // In Teacher Mode with "Mở khóa 6 bước" ON, teacher has full navigation freedom - never auto-override!
      return;
    }
    if (currentTab === 'workflow') {
      // Module 3 does not belong to the 6-step learning progression
      return;
    }
    if (currentTab === 'exp1') {
      let nextStep: LabStep = 'predict';
      if (!predictionState.exp1Submitted && teacherSettings.forcePrediction) {
        nextStep = 'predict';
      } else if (!predictionState.exp1ObsSubmitted) {
        nextStep = 'experiment';
      } else {
        nextStep = 'measure';
      }
      setStepByModule((prev) =>
        prev.exp1 === nextStep ? prev : { ...prev, exp1: nextStep }
      );
    } else if (currentTab === 'exp2') {
      setStepByModule((prev) => {
        let nextStep = prev.exp2;
        if (
          !predictionState.exp2AngleRelationSubmitted &&
          !predictionState.exp2EstimatesSubmitted &&
          teacherSettings.forcePrediction
        ) {
          nextStep = 'predict';
        } else if (records.length < 3 && prev.exp2 === 'predict') {
          nextStep = 'measure';
        } else if (
          records.length >= 3 &&
          !predictionState.exp2LawQ2Submitted &&
          (prev.exp2 === 'predict' || prev.exp2 === 'measure')
        ) {
          nextStep = 'analyze';
        } else if (
          predictionState.exp2LawQ2Submitted &&
          !predictionState.applySubmitted &&
          (prev.exp2 === 'predict' || prev.exp2 === 'measure' || prev.exp2 === 'analyze')
        ) {
          nextStep = 'conclusion';
        } else if (predictionState.applySubmitted) {
          nextStep = 'apply';
        }
        return prev.exp2 === nextStep ? prev : { ...prev, exp2: nextStep };
      });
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

  // Track completed steps independently for the active module (exp1 vs exp2; empty for Module 3)
  const completedSteps = useMemo(() => {
    const list: LabStep[] = [];
    if (currentTab === 'exp1') {
      if (predictionState.exp1Submitted) {
        list.push('predict');
      }
      if (predictionState.exp1ObsSubmitted) {
        list.push('experiment', 'measure');
      }
      return list;
    }
    if (currentTab === 'exp2') {
      if (predictionState.exp2AngleRelationSubmitted || predictionState.exp2EstimatesSubmitted) {
        list.push('predict');
      }
      if (records.length > 0) {
        list.push('experiment');
      }
      if (records.length >= 3) {
        list.push('measure');
      }
      if (predictionState.exp2LawQ2Submitted) {
        list.push('analyze');
      }
      if (predictionState.exp2LawQ2Submitted || predictionState.applySubmitted) {
        list.push('conclusion');
      }
      if (predictionState.applySubmitted) {
        list.push('apply');
      }
      return list;
    }
    return list;
  }, [currentTab, predictionState, records.length]);

  // Handle switching steps from Header or In-page controls
  const handleStepChange = (step: LabStep) => {
    if (currentTab === 'workflow') {
      return;
    }

    if (currentTab === 'exp1' && (step === 'analyze' || step === 'conclusion' || step === 'apply')) {
      setStepByModule((prev) => ({ ...prev, exp2: step }));
      setCurrentTab('exp2');
    } else if (currentTab === 'exp1') {
      setStepByModule((prev) => ({ ...prev, exp1: step }));
    } else {
      setStepByModule((prev) => ({ ...prev, exp2: step }));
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
    setStepByModule({ exp1: 'predict', exp2: 'predict' });
    setCurrentTab('exp1');
    setIsResetConfirmOpen(false);
  };

  return (
    <div
      data-physlab-app="refract"
      className="min-h-screen text-[#17243A] flex flex-col font-['Be_Vietnam_Pro',sans-serif] bg-[#F3F7FC] pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-0"
      style={{ backgroundImage: 'var(--pl-bg-gradient)' }}
    >
      {/* Sticky Header + Dashboard Tabs & Stepper */}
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6">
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

      {/* Clean Scientific Footer */}
      <footer id="app-footer" className="mt-auto bg-white border-t border-[#D9E7F5] py-5 text-center px-4">
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center space-y-1">
          <p className="text-xs sm:text-sm text-[#53647D] font-medium">
            © 2026 <span className="font-bold text-[#17243A]">PhysRefract</span> · Hệ sinh thái{' '}
            <span className="font-semibold text-[#1557C0]">PHYSLAB 9</span> · Tác giả:{' '}
            <span className="font-bold text-[#17243A]">GV. Phan Đặng Thảo Nguyên</span>
          </p>
          <p className="text-xs text-[#7B8CA3]">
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

      {/* Reset Confirmation Dialog */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17243A]/45 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-[#D9E7F5] w-full max-w-md rounded-[22px] shadow-[0_20px_48px_-12px_rgba(23,36,58,0.22)] p-6 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-[#FFF8EB] text-[#E9A23B] rounded-[14px] border border-[#F7DCAD]">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-[#17243A] text-base">Đặt lại toàn bộ thí nghiệm?</h3>
            </div>
            <p className="text-sm text-[#53647D] leading-relaxed">
              Thao tác này sẽ xóa toàn bộ số liệu đo đạc trong bảng, xóa các câu trả lời dự đoán và đưa mô phỏng về trạng thái ban đầu.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="phys-btn phys-btn-secondary"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleResetLab}
                className="phys-btn phys-btn-danger"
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

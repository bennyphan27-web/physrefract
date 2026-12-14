export interface MeasurementRecord {
  id: string;
  stt: number;
  iDeg: number;
  predictedComparison?: string;
  predictedR?: number;
  rDeg: number;
  diffDeg?: number; // |r - predictedR|
  sinI: number;
  sinR: number;
  ratio: number; // sin(i) / sin(r)
  timestamp: number;
}

export interface PredictionState {
  // Experiment 1
  exp1Choice?: 'A' | 'B' | 'C';
  exp1Submitted: boolean;
  exp1ObsChoice?: 'A' | 'B' | 'C';
  exp1ObsSubmitted: boolean;

  // Experiment 2 angle relation prediction (Requirement 5)
  exp2AngleRelationChoice?: 'A' | 'B' | 'C';
  exp2AngleRelationSubmitted: boolean;

  // Experiment 2 general trend
  exp2TrendChoice?: 'A' | 'B' | 'C';
  exp2TrendSubmitted: boolean;

  // Experiment 2 specific values
  exp2Estimates: {
    20?: number;
    40?: number;
    60?: number;
    80?: number;
  };
  exp2EstimatesSubmitted: boolean;

  // Experiment 2 analysis
  exp2LawQ1?: 'A' | 'B' | 'C';
  exp2LawQ1Submitted: boolean;
  exp2LawQ2?: 'A' | 'B' | 'C' | 'D';
  exp2LawQ2Submitted: boolean;

  // Step 6 Application
  applyAnswers?: {
    q1?: 'A' | 'B' | 'C' | 'D';
    q2?: 'A' | 'B' | 'C' | 'D';
    q3?: 'A' | 'B' | 'C' | 'D';
  };
  applySubmitted?: boolean;
  applyScore?: number;
}

export interface Medium {
  name: string;
  n: number;
  color: string;
  description: string;
}

export interface TeacherSettings {
  forcePrediction: boolean;
  showAnswers: boolean;
  showFormulaEarly: boolean;
  allowRetake: boolean;
  showSampleData: boolean;
  customN1: number;
  customN2: number;
  medium1Name: string;
  medium2Name: string;
}

export type LabStep = 'predict' | 'experiment' | 'measure' | 'analyze' | 'conclusion' | 'apply';

export interface WorkflowItem {
  id: string;
  text: string;
  correctOrder: number;
}

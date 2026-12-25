export type CognitiveLevel = 'B' | 'H' | 'VD';
export type QuestionType = 'mc' | 'tf' | 'short' | 'essay';
export type CompetenceCode = 'NLa' | 'NLb' | 'NLc' | 'NLd' | 'NLe';

export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6;
export type AppTab = 'builder' | 'plan' | 'bank' | 'saved';

export interface TrueFalseStatement {
  id: 'a' | 'b' | 'c' | 'd';
  text: string;
  isTrue: boolean;
  level: CognitiveLevel;
}

export interface Question {
  id: string;
  grade: string;
  subject: string;
  topicId: string;
  lessonId: string;
  type: QuestionType;
  level: CognitiveLevel;
  competence: CompetenceCode;
  prompt: string;
  /** Multiple choice options (length 4) */
  options?: string[];
  /** Index of correct option for multiple choice (0..3) */
  correctOptionIndex?: number;
  /** True/False 4 statements */
  statements?: TrueFalseStatement[];
  /** Short answer expected response */
  shortAnswer?: string;
  /** Essay grading rubric / model answer */
  essayAnswer?: string;
  /** Optional grading step breakdown for essay */
  essayRubric?: { step: string; ratio: number }[];
  isCustom?: boolean;
}

export interface LessonYccd {
  B: string[];
  H: string[];
  VD: string[];
}

export interface Lesson {
  id: string;
  topicId: string;
  code: string;
  title: string;
  competence: CompetenceCode;
  yccd: LessonYccd;
}

export interface Topic {
  id: string;
  grade: string;
  subject: string;
  index: number;
  title: string;
  shortTitle: string;
}

export type LevelCounts = Record<CognitiveLevel, number>;
export type LessonAllocation = Record<QuestionType, LevelCounts>;
export type MatrixAllocations = Record<string, LessonAllocation>;

export interface TargetCounts {
  mc: number;
  tf: number;
  short: number;
  essay: number;
}

export interface ScoreConfig {
  mcPerQuestion: number;
  tfPerQuestion: number;
  shortPerQuestion: number;
  essayTotal: number;
}

export interface ExamConfig {
  grade: string;
  subject: string;
  title: string;
  durationMinutes: number;
  department: string;
  school: string;
  academicYear: string;
  variantCount: number;
  variantCodes: string[];
  showCompetence: boolean;
  showAnswersInPreview: boolean;
}

export interface SelectedQuestions {
  mc: Question[];
  tf: Question[];
  short: Question[];
  essay: Question[];
}

export interface ShuffledMcQuestion extends Question {
  originalNumber: number;
  displayOptions: string[];
  displayCorrectIndex: number;
}

export interface ShuffledTfQuestion extends Question {
  originalNumber: number;
  displayStatements: TrueFalseStatement[];
}

export interface ExamVariant {
  code: string;
  mc: ShuffledMcQuestion[];
  tf: ShuffledTfQuestion[];
  short: Question[];
  essay: Question[];
}

export interface RowTotalSummary {
  lessonId: string;
  levelCounts: LevelCounts;
  totalQuestions: number;
  totalScore: number;
  percent: number;
}

export interface MatrixTotals {
  perLesson: Record<string, RowTotalSummary>;
  byTypeAndLevel: Record<QuestionType, LevelCounts>;
  byTypeCount: Record<QuestionType, number>;
  byTypeScore: Record<QuestionType, number>;
  byTypePercent: Record<QuestionType, number>;
  byLevelCount: LevelCounts;
  byLevelScore: Record<CognitiveLevel, number>;
  byLevelPercent: Record<CognitiveLevel, number>;
  totalQuestions: number;
  totalScore: number;
  essayUnitScore: number;
}

export interface SavedExamRecord {
  id: string;
  savedAt: string;
  config: ExamConfig;
  selectedLessonIds: string[];
  allocations: MatrixAllocations;
  targets: TargetCounts;
  scores: ScoreConfig;
  questionIds: Record<QuestionType, string[]>;
  totalScore: number;
  totalQuestions: number;
}

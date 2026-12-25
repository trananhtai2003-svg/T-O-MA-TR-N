export type PlanRowKind = 'lesson' | 'review' | 'exam';
export type SemesterCode = 'HK1' | 'HK2';

export interface TeachingPlanMeta {
  department: string;
  school: string;
  team: string;
  teacher: string;
  subject: string;
  grade: string;
  textbook: 'Kết nối tri thức' | 'Chân trời sáng tạo' | 'Cánh Diều';
  academicYear: string;
  totalWeeks: number;
  showNls: boolean;
  showAi: boolean;
}

export interface PlanRow {
  id: string;
  topicId?: string;
  lessonId?: string;
  semester: SemesterCode;
  kind: PlanRowKind;
  title: string;
  periods: number;
  startWeek: number;
  endWeek: number;
  yccd: string;
  equipment: string;
  location: string;
  /** Digital competence integration note per Thông tư 02/2025/TT-BGDĐT */
  nlsCode: string;
  /** AI education integration note per Quyết định 2422/QĐ-BGDĐT */
  aiNote: string;
  note?: string;
}

export interface PpctPeriodRow {
  periodNumber: number;
  week: number;
  semester: SemesterCode;
  sourceRowId: string;
  kind: PlanRowKind;
  title: string;
  partLabel: string;
  equipment: string;
  location: string;
  nlsCode: string;
  aiNote: string;
  note: string;
}

export interface PlanSummary {
  totalPeriods: number;
  hk1Periods: number;
  hk2Periods: number;
  lessonCount: number;
  reviewPeriods: number;
  examPeriods: number;
  coveredWeeks: number;
  maxWeek: number;
  warnings: string[];
  isSynced: boolean;
}

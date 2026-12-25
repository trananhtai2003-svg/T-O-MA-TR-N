import { Question } from '../types/exam';
import { QUESTIONS_PART_1 } from './questionsPart1';
import { QUESTIONS_PART_2 } from './questionsPart2';

export const DEFAULT_QUESTION_BANK: Question[] = [
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
];

export const CUSTOM_QUESTIONS_STORAGE_KEY = 'qbank_7991_custom_questions_v1';
export const SAVED_EXAMS_STORAGE_KEY = 'qbank_7991_saved_exams_v1';

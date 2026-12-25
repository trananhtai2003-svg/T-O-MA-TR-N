import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autoDistributeMatrix,
  buildLatexExport,
  computeMatrixTotals,
  createShuffledVariants,
  generateVariantCodes,
  selectQuestionsForMatrix,
  validateMatrix,
} from './matrixLogic';
import { DEFAULT_QUESTION_BANK } from '../data/questionBank';
import { LESSONS, TOPICS } from '../data/curriculum';
import { ExamConfig, ScoreConfig, TargetCounts } from '../types/exam';

const DEFAULT_SCORES: ScoreConfig = {
  mcPerQuestion: 0.25,
  tfPerQuestion: 1.0,
  shortPerQuestion: 0.25,
  essayTotal: 3.0,
};

const DEFAULT_TARGETS: TargetCounts = {
  mc: 12,
  tf: 4,
  short: 0,
  essay: 3,
};

const SAMPLE_CONFIG: ExamConfig = {
  grade: '6',
  subject: 'Tin học',
  title: 'ĐỀ KIỂM TRA GIỮA KÌ I',
  durationMinutes: 45,
  department: 'SỞ GIÁO DỤC VÀ ĐÀO TẠO',
  school: 'TRƯỜNG THCS MẪU',
  academicYear: '2025 - 2026',
  variantCount: 4,
  variantCodes: ['001', '002', '003', '004'],
  showCompetence: true,
  showAnswersInPreview: false,
};

test('autoDistributeMatrix hits target totals and never exceeds bank availability', () => {
  const lessonIds = ['b1', 'b2', 'b3', 'b4', 'b5'];
  const alloc = autoDistributeMatrix(lessonIds, DEFAULT_QUESTION_BANK, DEFAULT_TARGETS);
  const totals = computeMatrixTotals(lessonIds, alloc, DEFAULT_SCORES);

  assert.equal(totals.byTypeCount.mc, 12);
  assert.equal(totals.byTypeCount.tf, 4);
  assert.equal(totals.byTypeCount.short, 0);
  assert.equal(totals.byTypeCount.essay, 3);
  assert.equal(totals.totalScore, 10);

  // Check bank availability constraint for every cell
  for (const lessonId of lessonIds) {
    for (const type of ['mc', 'tf', 'short', 'essay'] as const) {
      for (const level of ['B', 'H', 'VD'] as const) {
        const available = DEFAULT_QUESTION_BANK.filter(
          (q) => q.lessonId === lessonId && q.type === type && q.level === level,
        ).length;
        assert.ok(
          alloc[lessonId][type][level] <= available,
          `Cell ${lessonId}/${type}/${level} exceeded available bank count`,
        );
      }
    }
  }
});

test('computeMatrixTotals accurately calculates row totals and percentage split', () => {
  const lessonIds = ['b1', 'b2'];
  const alloc = {
    b1: {
      mc: { B: 2, H: 1, VD: 1 }, // 4 * 0.25 = 1.00
      tf: { B: 0, H: 1, VD: 0 }, // 1 * 1.00 = 1.00
      short: { B: 2, H: 0, VD: 0 }, // 2 * 0.25 = 0.50
      essay: { B: 0, H: 0, VD: 1 }, // 1/2 * 3.00 = 1.50
    },
    b2: {
      mc: { B: 2, H: 2, VD: 0 }, // 4 * 0.25 = 1.00
      tf: { B: 0, H: 1, VD: 0 }, // 1 * 1.00 = 1.00
      short: { B: 0, H: 0, VD: 0 }, // 0
      essay: { B: 0, H: 1, VD: 0 }, // 1/2 * 3.00 = 1.50
    },
  };
  const customScores: ScoreConfig = {
    mcPerQuestion: 0.25,
    tfPerQuestion: 1.0,
    shortPerQuestion: 0.25,
    essayTotal: 3.0,
  };

  const totals = computeMatrixTotals(lessonIds, alloc, customScores);
  assert.equal(totals.totalQuestions, 14);
  assert.equal(totals.totalScore, 7.5);
  assert.equal(totals.perLesson.b1.totalScore, 4.0);
  assert.equal(totals.perLesson.b2.totalScore, 3.5);
  assert.equal(totals.essayUnitScore, 1.5);

  const validation = validateMatrix(totals, { mc: 8, tf: 2, short: 2, essay: 2 });
  assert.equal(validation.isScoreTen, false);
  assert.equal(validation.scoreDiff, -2.5);
  assert.equal(validation.matchesTargets, true);
});

test('selectQuestionsForMatrix returns exact counts without duplicate IDs', () => {
  const lessonIds = ['b1', 'b2', 'b3', 'b4', 'b5'];
  const alloc = autoDistributeMatrix(lessonIds, DEFAULT_QUESTION_BANK, DEFAULT_TARGETS);
  const selected = selectQuestionsForMatrix(lessonIds, alloc, DEFAULT_QUESTION_BANK);

  assert.equal(selected.mc.length, 12);
  assert.equal(selected.tf.length, 4);
  assert.equal(selected.short.length, 0);
  assert.equal(selected.essay.length, 3);

  const allIds = [...selected.mc, ...selected.tf, ...selected.short, ...selected.essay].map(
    (q) => q.id,
  );
  assert.equal(new Set(allIds).size, allIds.length, 'No duplicate questions allowed');
});

test('createShuffledVariants deterministically remaps correct MC answers and TF keys', () => {
  const lessonIds = ['b1', 'b2', 'b3', 'b4', 'b5'];
  const alloc = autoDistributeMatrix(lessonIds, DEFAULT_QUESTION_BANK, DEFAULT_TARGETS);
  const selected = selectQuestionsForMatrix(lessonIds, alloc, DEFAULT_QUESTION_BANK);

  const variantsA = createShuffledVariants(selected, ['001', '002']);
  const variantsB = createShuffledVariants(selected, ['001', '002']);

  assert.equal(variantsA.length, 2);
  assert.deepEqual(
    variantsA[0].mc.map((q) => q.id),
    variantsB[0].mc.map((q) => q.id),
    'Same variant code must produce deterministic question order',
  );

  // Every shuffled MC question must still map displayCorrectIndex to the exact original answer text
  for (const mcQ of variantsA[0].mc) {
    const originalCorrectText = mcQ.options?.[mcQ.correctOptionIndex ?? 0];
    const shuffledCorrectText = mcQ.displayOptions[mcQ.displayCorrectIndex];
    assert.equal(shuffledCorrectText, originalCorrectText);
  }

  // Every shuffled TF question must preserve the exact true/false flag for every statement text
  for (const tfQ of variantsA[0].tf) {
    const originalMap = new Map(
      (tfQ.statements ?? []).map((s) => [s.text, s.isTrue]),
    );
    for (const stmt of tfQ.displayStatements) {
      assert.equal(originalMap.get(stmt.text), stmt.isTrue);
    }
  }
});

test('buildLatexExport generates structured LaTeX document and variant codes helper works', () => {
  const codes = generateVariantCodes(4, ['101']);
  assert.deepEqual(codes, ['101', '002', '003', '004']);

  const lessonIds = ['b1', 'b2', 'b3'];
  const alloc = autoDistributeMatrix(lessonIds, DEFAULT_QUESTION_BANK, {
    mc: 4,
    tf: 1,
    short: 1,
    essay: 1,
  });
  const totals = computeMatrixTotals(lessonIds, alloc, DEFAULT_SCORES);
  const selected = selectQuestionsForMatrix(lessonIds, alloc, DEFAULT_QUESTION_BANK);
  const latex = buildLatexExport(
    SAMPLE_CONFIG,
    TOPICS,
    LESSONS,
    selected,
    totals,
    DEFAULT_SCORES,
  );

  assert.match(latex, /\\documentclass\[12pt,a4paper\]\{article\}/);
  assert.match(latex, /ĐỀ KIỂM TRA GIỮA KÌ I/);
  assert.match(latex, /ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM/);
});

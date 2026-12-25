import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDefaultPlanRows,
  buildPlanCsv,
  computePlanSummary,
  deriveAppendix3FromAppendix1,
  getLessonIdsForExamCheckpoint,
  getNextWeekRange,
} from './planLogic';

test('default Tin học 6 teaching plan covers 35 weeks / 35 periods with HK1=18 and HK2=17', () => {
  const rows = buildDefaultPlanRows();
  const ppct = deriveAppendix3FromAppendix1(rows);
  const summary = computePlanSummary(rows, ppct, 35);

  assert.equal(summary.totalPeriods, 35);
  assert.equal(summary.hk1Periods, 18);
  assert.equal(summary.hk2Periods, 17);
  assert.equal(summary.examPeriods, 4);
  assert.equal(summary.maxWeek, 35);
  assert.equal(summary.isSynced, true);
  assert.equal(summary.warnings.length, 0);
});

test('deriveAppendix3FromAppendix1 keeps 100% period-by-period sync with Appendix 1', () => {
  const rows = buildDefaultPlanRows();
  const ppct = deriveAppendix3FromAppendix1(rows);

  assert.equal(ppct.length, 35);
  assert.equal(ppct[0].periodNumber, 1);
  assert.equal(ppct[0].week, 1);
  assert.equal(ppct[0].title, 'Bài 1. Thông tin và dữ liệu (Tiết 1/2)');
  assert.equal(ppct[1].periodNumber, 2);
  assert.equal(ppct[1].week, 2);
  assert.equal(ppct[1].title, 'Bài 1. Thông tin và dữ liệu (Tiết 2/2)');
  assert.equal(ppct[ppct.length - 1].periodNumber, 35);
  assert.equal(ppct[ppct.length - 1].week, 35);
});

test('computePlanSummary flags overflow weeks and missing checkpoints', () => {
  const rows = buildDefaultPlanRows().slice(0, 3);
  const ppct = deriveAppendix3FromAppendix1(rows);
  const summary = computePlanSummary(rows, ppct, 4);

  assert.equal(summary.isSynced, false);
  assert.ok(summary.warnings.some((w) => w.includes('vượt quá tổng số tuần')));
  assert.ok(summary.warnings.some((w) => w.includes('4 đợt kiểm tra')));
});

test('getLessonIdsForExamCheckpoint maps midterm and final exam scopes accurately', () => {
  const rows = buildDefaultPlanRows();
  const gk1Lessons = getLessonIdsForExamCheckpoint(rows, 'pl_exam_gk1');
  assert.deepEqual(gk1Lessons, ['b1', 'b2', 'b3', 'b4']);

  const ck1Lessons = getLessonIdsForExamCheckpoint(rows, 'pl_exam_ck1');
  assert.deepEqual(ck1Lessons, ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8']);

  const gk2Lessons = getLessonIdsForExamCheckpoint(rows, 'pl_exam_gk2');
  assert.deepEqual(gk2Lessons, ['b9', 'b10', 'b11']);
});

test('getNextWeekRange and buildPlanCsv produce expected structure', () => {
  const rows = buildDefaultPlanRows();
  const next = getNextWeekRange(rows, 2);
  assert.equal(next.startWeek, 36);
  assert.equal(next.endWeek, 37);
  assert.equal(next.semester, 'HK2');

  const ppct = deriveAppendix3FromAppendix1(rows);
  const csv1 = buildPlanCsv(rows, ppct, 'appendix1', { showNls: true, showAi: false });
  assert.ok(csv1.includes('Năng lực số (TT 02/2025)'));
  assert.ok(!csv1.includes('Giáo dục AI (QĐ 2422)'));
  assert.ok(csv1.includes('Bài 1. Thông tin và dữ liệu'));

  const csv3 = buildPlanCsv(rows, ppct, 'appendix3', { showNls: false, showAi: true });
  assert.ok(csv3.includes('Tiết PPCT'));
  assert.ok(csv3.includes('Giáo dục AI (QĐ 2422)'));
});

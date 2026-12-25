import {
  CognitiveLevel,
  ExamConfig,
  ExamVariant,
  Lesson,
  LessonAllocation,
  LevelCounts,
  MatrixAllocations,
  MatrixTotals,
  Question,
  QuestionType,
  RowTotalSummary,
  ScoreConfig,
  SelectedQuestions,
  ShuffledMcQuestion,
  ShuffledTfQuestion,
  TargetCounts,
  Topic,
} from '../types/exam';

export const COGNITIVE_LEVELS: CognitiveLevel[] = ['B', 'H', 'VD'];
export const QUESTION_TYPES: QuestionType[] = ['mc', 'tf', 'short', 'essay'];
export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function emptyLevelCounts(): LevelCounts {
  return { B: 0, H: 0, VD: 0 };
}

export function emptyLessonAllocation(): LessonAllocation {
  return {
    mc: emptyLevelCounts(),
    tf: emptyLevelCounts(),
    short: emptyLevelCounts(),
    essay: emptyLevelCounts(),
  };
}

/** Deterministic PRNG (Mulberry32) */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function stringToSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function shuffleArray<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Count available questions in the bank grouped by lessonId -> type -> level */
export function buildAvailabilityMap(
  questions: Question[],
): Record<string, LessonAllocation> {
  const map: Record<string, LessonAllocation> = {};
  for (const q of questions) {
    if (!map[q.lessonId]) {
      map[q.lessonId] = emptyLessonAllocation();
    }
    map[q.lessonId][q.type][q.level] += 1;
  }
  return map;
}

/** Count available questions for a specific cell */
export function getAvailableCount(
  availability: Record<string, LessonAllocation>,
  lessonId: string,
  type: QuestionType,
  level: CognitiveLevel,
): number {
  return availability[lessonId]?.[type]?.[level] ?? 0;
}

/** Round to 2 decimals safely */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Format numeric point value cleanly (Vietnamese-style clean decimal) */
export function formatScore(value: number): string {
  return round2(value).toFixed(2);
}

export function formatPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

/**
 * Compute full CV 7991 matrix totals, row summaries, cognitive level ratios,
 * and exact point allocations.
 */
export function computeMatrixTotals(
  selectedLessonIds: string[],
  allocations: MatrixAllocations,
  scores: ScoreConfig,
): MatrixTotals {
  const byTypeAndLevel: Record<QuestionType, LevelCounts> = {
    mc: emptyLevelCounts(),
    tf: emptyLevelCounts(),
    short: emptyLevelCounts(),
    essay: emptyLevelCounts(),
  };

  for (const lessonId of selectedLessonIds) {
    const alloc = allocations[lessonId];
    if (!alloc) continue;
    for (const type of QUESTION_TYPES) {
      for (const level of COGNITIVE_LEVELS) {
        byTypeAndLevel[type][level] += Math.max(0, Math.floor(alloc[type][level] || 0));
      }
    }
  }

  const byTypeCount: Record<QuestionType, number> = {
    mc: byTypeAndLevel.mc.B + byTypeAndLevel.mc.H + byTypeAndLevel.mc.VD,
    tf: byTypeAndLevel.tf.B + byTypeAndLevel.tf.H + byTypeAndLevel.tf.VD,
    short: byTypeAndLevel.short.B + byTypeAndLevel.short.H + byTypeAndLevel.short.VD,
    essay: byTypeAndLevel.essay.B + byTypeAndLevel.essay.H + byTypeAndLevel.essay.VD,
  };

  const essayUnitScore = byTypeCount.essay > 0 ? scores.essayTotal / byTypeCount.essay : 0;

  const unitScoreByType: Record<QuestionType, number> = {
    mc: Math.max(0, scores.mcPerQuestion),
    tf: Math.max(0, scores.tfPerQuestion),
    short: Math.max(0, scores.shortPerQuestion),
    essay: Math.max(0, essayUnitScore),
  };

  const byTypeScore: Record<QuestionType, number> = {
    mc: round2(byTypeCount.mc * unitScoreByType.mc),
    tf: round2(byTypeCount.tf * unitScoreByType.tf),
    short: round2(byTypeCount.short * unitScoreByType.short),
    essay: round2(byTypeCount.essay > 0 ? scores.essayTotal : 0),
  };

  const totalQuestions =
    byTypeCount.mc + byTypeCount.tf + byTypeCount.short + byTypeCount.essay;
  const totalScore = round2(
    byTypeScore.mc + byTypeScore.tf + byTypeScore.short + byTypeScore.essay,
  );

  const byLevelCount: LevelCounts = emptyLevelCounts();
  const byLevelScoreRaw: Record<CognitiveLevel, number> = { B: 0, H: 0, VD: 0 };

  for (const type of QUESTION_TYPES) {
    for (const level of COGNITIVE_LEVELS) {
      const c = byTypeAndLevel[type][level];
      byLevelCount[level] += c;
      byLevelScoreRaw[level] += c * unitScoreByType[type];
    }
  }

  const byLevelScore: Record<CognitiveLevel, number> = {
    B: round2(byLevelScoreRaw.B),
    H: round2(byLevelScoreRaw.H),
    VD: round2(byLevelScoreRaw.VD),
  };

  const byTypePercent: Record<QuestionType, number> = {
    mc: totalScore > 0 ? round2((byTypeScore.mc / totalScore) * 100) : 0,
    tf: totalScore > 0 ? round2((byTypeScore.tf / totalScore) * 100) : 0,
    short: totalScore > 0 ? round2((byTypeScore.short / totalScore) * 100) : 0,
    essay: totalScore > 0 ? round2((byTypeScore.essay / totalScore) * 100) : 0,
  };

  const byLevelPercent: Record<CognitiveLevel, number> = {
    B: totalScore > 0 ? round2((byLevelScore.B / totalScore) * 100) : 0,
    H: totalScore > 0 ? round2((byLevelScore.H / totalScore) * 100) : 0,
    VD: totalScore > 0 ? round2((byLevelScore.VD / totalScore) * 100) : 0,
  };

  const perLesson: Record<string, RowTotalSummary> = {};
  for (const lessonId of selectedLessonIds) {
    const alloc = allocations[lessonId] ?? emptyLessonAllocation();
    const lc: LevelCounts = { B: 0, H: 0, VD: 0 };
    let lessonScore = 0;
    let lessonCount = 0;

    for (const type of QUESTION_TYPES) {
      for (const level of COGNITIVE_LEVELS) {
        const count = Math.max(0, Math.floor(alloc[type][level] || 0));
        lc[level] += count;
        lessonCount += count;
        lessonScore += count * unitScoreByType[type];
      }
    }

    const roundedScore = round2(lessonScore);
    perLesson[lessonId] = {
      lessonId,
      levelCounts: lc,
      totalQuestions: lessonCount,
      totalScore: roundedScore,
      percent: totalScore > 0 ? round2((roundedScore / totalScore) * 100) : 0,
    };
  }

  return {
    perLesson,
    byTypeAndLevel,
    byTypeCount,
    byTypeScore,
    byTypePercent,
    byLevelCount,
    byLevelScore,
    byLevelPercent,
    totalQuestions,
    totalScore,
    essayUnitScore: round2(essayUnitScore),
  };
}

/**
 * Automatically distribute target question counts across selected lessons,
 * strictly respecting bank availability and aiming for balanced B/H/VD levels.
 */
export function autoDistributeMatrix(
  selectedLessonIds: string[],
  bankQuestions: Question[],
  targets: TargetCounts,
): MatrixAllocations {
  const result: MatrixAllocations = {};
  for (const id of selectedLessonIds) {
    result[id] = emptyLessonAllocation();
  }
  if (selectedLessonIds.length === 0) return result;

  const availability = buildAvailabilityMap(bankQuestions);

  // Preferred cognitive level ordering to balance Biết (40%) / Hiểu (30%) / VD (30%)
  const levelCycle: CognitiveLevel[] = ['B', 'H', 'VD', 'B', 'H', 'B', 'VD', 'H', 'B', 'VD'];

  for (const type of QUESTION_TYPES) {
    const target = Math.max(0, Math.floor(targets[type] || 0));
    if (target === 0) continue;

    // Track remaining capacity per cell
    const remaining: Record<string, LevelCounts> = {};
    let totalAvailable = 0;
    for (const lessonId of selectedLessonIds) {
      remaining[lessonId] = {
        B: getAvailableCount(availability, lessonId, type, 'B'),
        H: getAvailableCount(availability, lessonId, type, 'H'),
        VD: getAvailableCount(availability, lessonId, type, 'VD'),
      };
      totalAvailable +=
        remaining[lessonId].B + remaining[lessonId].H + remaining[lessonId].VD;
    }

    const goal = Math.min(target, totalAvailable);
    let assigned = 0;
    let lessonCursor = 0;
    let cycleCursor = 0;
    let safety = 0;

    while (assigned < goal && safety < goal * selectedLessonIds.length * 10 + 100) {
      safety += 1;
      const lessonId = selectedLessonIds[lessonCursor % selectedLessonIds.length];
      lessonCursor += 1;

      const preferred = levelCycle[cycleCursor % levelCycle.length];
      const fallbackOrder: CognitiveLevel[] = [
        preferred,
        ...COGNITIVE_LEVELS.filter((lvl) => lvl !== preferred),
      ];

      let placed = false;
      for (const lvl of fallbackOrder) {
        if (remaining[lessonId][lvl] > 0) {
          remaining[lessonId][lvl] -= 1;
          result[lessonId][type][lvl] += 1;
          assigned += 1;
          cycleCursor += 1;
          placed = true;
          break;
        }
      }

      if (!placed) {
        // Check if any capacity remains anywhere
        const stillHas = selectedLessonIds.some(
          (id) => remaining[id].B + remaining[id].H + remaining[id].VD > 0,
        );
        if (!stillHas) break;
      }
    }
  }

  return result;
}

/**
 * Deterministic selection of actual Question items matching the matrix counts.
 * Preserves existing manual picks if they still match lesson/type/level and exist.
 */
export function selectQuestionsForMatrix(
  selectedLessonIds: string[],
  allocations: MatrixAllocations,
  bankQuestions: Question[],
  existing?: SelectedQuestions,
): SelectedQuestions {
  const output: SelectedQuestions = {
    mc: [],
    tf: [],
    short: [],
    essay: [],
  };

  const byId = new Map(bankQuestions.map((q) => [q.id, q]));

  for (const type of QUESTION_TYPES) {
    const usedIds = new Set<string>();
    const keptByCell = new Map<string, Question[]>();

    if (existing) {
      for (const prev of existing[type]) {
        const fresh = byId.get(prev.id);
        if (!fresh) continue;
        const key = `${fresh.lessonId}__${fresh.level}`;
        const list = keptByCell.get(key) ?? [];
        list.push(fresh);
        keptByCell.set(key, list);
      }
    }

    for (const lessonId of selectedLessonIds) {
      const alloc = allocations[lessonId];
      if (!alloc) continue;

      for (const level of COGNITIVE_LEVELS) {
        const need = Math.max(0, Math.floor(alloc[type][level] || 0));
        if (need === 0) continue;

        const cellKey = `${lessonId}__${level}`;
        const pool = bankQuestions.filter(
          (q) =>
            q.lessonId === lessonId &&
            q.type === type &&
            q.level === level &&
            !usedIds.has(q.id),
        );

        const picked: Question[] = [];
        const previouslyPicked = keptByCell.get(cellKey) ?? [];
        for (const prevQ of previouslyPicked) {
          if (picked.length >= need) break;
          if (!usedIds.has(prevQ.id)) {
            picked.push(prevQ);
            usedIds.add(prevQ.id);
          }
        }

        for (const candidate of pool) {
          if (picked.length >= need) break;
          if (!usedIds.has(candidate.id)) {
            picked.push(candidate);
            usedIds.add(candidate.id);
          }
        }

        output[type].push(...picked);
      }
    }
  }

  return output;
}

/**
 * Generate deterministic shuffled exam variants with accurately remapped answer keys.
 */
export function createShuffledVariants(
  selected: SelectedQuestions,
  codes: string[],
): ExamVariant[] {
  return codes.map((code) => {
    const rng = createSeededRng(stringToSeed(`variant-${code}`));

    const mcIndexed = selected.mc.map((q, idx) => ({ q, originalNumber: idx + 1 }));
    const shuffledMcRaw = shuffleArray(mcIndexed, rng);
    const mc: ShuffledMcQuestion[] = shuffledMcRaw.map(({ q, originalNumber }) => {
      const options = q.options ?? ['', '', '', ''];
      const correctIdx = q.correctOptionIndex ?? 0;
      const optionPairs = options.map((text, idx) => ({
        text,
        isCorrect: idx === correctIdx,
      }));
      const shuffledOptions = shuffleArray(optionPairs, rng);
      const displayCorrectIndex = Math.max(
        0,
        shuffledOptions.findIndex((o) => o.isCorrect),
      );
      return {
        ...q,
        originalNumber,
        displayOptions: shuffledOptions.map((o) => o.text),
        displayCorrectIndex,
      };
    });

    const tfIndexed = selected.tf.map((q, idx) => ({ q, originalNumber: idx + 1 }));
    const shuffledTfRaw = shuffleArray(tfIndexed, rng);
    const tf: ShuffledTfQuestion[] = shuffledTfRaw.map(({ q, originalNumber }) => {
      const statements = q.statements ?? [];
      const shuffledStatements = shuffleArray(statements, rng).map((stmt, sIdx) => ({
        ...stmt,
        id: (['a', 'b', 'c', 'd'][sIdx] ?? 'a') as 'a' | 'b' | 'c' | 'd',
      }));
      return {
        ...q,
        originalNumber,
        displayStatements: shuffledStatements,
      };
    });

    const short = shuffleArray(selected.short, rng);
    const essay = [...selected.essay]; // keep essay ordering logical for grading

    return { code, mc, tf, short, essay };
  });
}

/** Validate matrix against target counts and standard 10.00-point scale */
export interface MatrixValidation {
  isScoreTen: boolean;
  scoreDiff: number;
  matchesTargets: boolean;
  mismatches: string[];
  hasQuestions: boolean;
}

export function validateMatrix(
  totals: MatrixTotals,
  targets: TargetCounts,
): MatrixValidation {
  const scoreDiff = round2(totals.totalScore - 10);
  const isScoreTen = Math.abs(scoreDiff) < 0.01;
  const mismatches: string[] = [];

  if (totals.byTypeCount.mc !== targets.mc) {
    mismatches.push(`Nhiều lựa chọn: đang có ${totals.byTypeCount.mc}/${targets.mc} câu`);
  }
  if (totals.byTypeCount.tf !== targets.tf) {
    mismatches.push(`Đúng - Sai: đang có ${totals.byTypeCount.tf}/${targets.tf} câu`);
  }
  if (totals.byTypeCount.short !== targets.short) {
    mismatches.push(`Trả lời ngắn: đang có ${totals.byTypeCount.short}/${targets.short} câu`);
  }
  if (totals.byTypeCount.essay !== targets.essay) {
    mismatches.push(`Tự luận: đang có ${totals.byTypeCount.essay}/${targets.essay} câu`);
  }

  return {
    isScoreTen,
    scoreDiff,
    matchesTargets: mismatches.length === 0,
    mismatches,
    hasQuestions: totals.totalQuestions > 0,
  };
}

/** Format compact question index references per lesson for Specification table (CV 7991) */
export function buildSpecQuestionRefs(
  selected: SelectedQuestions,
  lessonId: string,
  type: QuestionType,
  level: CognitiveLevel,
): string[] {
  const refs: string[] = [];
  if (type === 'tf') {
    selected.tf.forEach((q, qIdx) => {
      if (q.lessonId !== lessonId || !q.statements) return;
      const matchingStmts = q.statements
        .filter((s) => s.level === level)
        .map((s) => s.id);
      if (matchingStmts.length > 0) {
        refs.push(`ý ${matchingStmts.join(', ')} c${qIdx + 1}`);
      }
    });
    return refs;
  }

  selected[type].forEach((q, qIdx) => {
    if (q.lessonId === lessonId && q.level === level) {
      refs.push(`c${qIdx + 1}`);
    }
  });
  return refs;
}

/** Count TF sub-statements by cognitive level for a specific lesson (for Spec view) */
export function countTfStatementsByLevel(
  selected: SelectedQuestions,
  lessonId: string,
  level: CognitiveLevel,
): number {
  let count = 0;
  for (const q of selected.tf) {
    if (q.lessonId !== lessonId || !q.statements) continue;
    count += q.statements.filter((s) => s.level === level).length;
  }
  return count;
}

/** Escape special characters for LaTeX export */
function escapeLatex(text: string): string {
  return text
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}');
}

/** Generate clean LaTeX source export of the exam + answer key */
export function buildLatexExport(
  config: ExamConfig,
  topics: Topic[],
  lessons: Lesson[],
  selected: SelectedQuestions,
  totals: MatrixTotals,
  scores: ScoreConfig,
): string {
  const lines: string[] = [
    '\\documentclass[12pt,a4paper]{article}',
    '\\usepackage[utf8]{vietnam}',
    '\\usepackage[top=2cm,bottom=2cm,left=2cm,right=1.8cm]{geometry}',
    '\\usepackage{enumitem}',
    '\\usepackage{booktabs}',
    '\\begin{document}',
    '',
    '\\begin{center}',
    `\\textbf{${escapeLatex(config.department.toUpperCase())}} \\\\`,
    `\\textbf{${escapeLatex(config.school.toUpperCase())}} \\\\[6pt]`,
    `\\large\\textbf{${escapeLatex(config.title.toUpperCase())}} \\\\`,
    `\\textbf{MÔN: ${escapeLatex(config.subject.toUpperCase())} - LỚP ${escapeLatex(config.grade)}} \\\\`,
    `\\textit{Thời gian làm bài: ${config.durationMinutes} phút (không kể thời gian giao đề)}`,
    '\\end{center}',
    '\\vspace{6pt}',
  ];

  const usedTopics = topics.filter((t) =>
    lessons.some((l) => l.topicId === t.id && (totals.perLesson[l.id]?.totalQuestions ?? 0) > 0),
  );
  if (usedTopics.length > 0) {
    lines.push(
      `% Phạm vi: ${usedTopics.map((t) => t.shortTitle).join('; ')}`,
      '',
    );
  }

  let sectionNum = 1;
  const roman = ['I', 'II', 'III', 'IV'];

  if (selected.mc.length > 0) {
    lines.push(
      `\\section*{PHẦN ${roman[sectionNum - 1]} (${formatScore(totals.byTypeScore.mc)} điểm). Câu trắc nghiệm nhiều phương án lựa chọn}`,
      `\\textit{Thí sinh trả lời từ câu 1 đến câu ${selected.mc.length}. Mỗi câu đúng được ${scores.mcPerQuestion} điểm.}`,
      '\\begin{enumerate}[label=\\textbf{Câu \\arabic*:}]',
    );
    sectionNum += 1;
    for (const q of selected.mc) {
      lines.push(`  \\item ${escapeLatex(q.prompt)}`);
      lines.push('  \\begin{enumerate}[label=\\textbf{\\Alph*.}]');
      (q.options ?? []).forEach((opt, idx) => {
        const mark = idx === q.correctOptionIndex ? '*' : '';
        lines.push(`    \\item ${mark}${escapeLatex(opt)}`);
      });
      lines.push('  \\end{enumerate}');
    }
    lines.push('\\end{enumerate}', '');
  }

  if (selected.tf.length > 0) {
    lines.push(
      `\\section*{PHẦN ${roman[sectionNum - 1]} (${formatScore(totals.byTypeScore.tf)} điểm). Câu trắc nghiệm đúng sai}`,
      `\\textit{Mỗi câu hỏi đúng trọn vẹn 4 ý được ${scores.tfPerQuestion} điểm (1 ý: 0.1đ; 2 ý: 0.25đ; 3 ý: 0.5đ; 4 ý: ${scores.tfPerQuestion}đ).}`,
      '\\begin{enumerate}[label=\\textbf{Câu \\arabic*:}]',
    );
    sectionNum += 1;
    for (const q of selected.tf) {
      lines.push(`  \\item ${escapeLatex(q.prompt)}`);
      lines.push('  \\begin{enumerate}[label=\\textbf{\\alph*)}]');
      for (const s of q.statements ?? []) {
        lines.push(
          `    \\item ${escapeLatex(s.text)} \\textit{(${s.isTrue ? 'Đúng' : 'Sai'})}`,
        );
      }
      lines.push('  \\end{enumerate}');
    }
    lines.push('\\end{enumerate}', '');
  }

  if (selected.short.length > 0) {
    lines.push(
      `\\section*{PHẦN ${roman[sectionNum - 1]} (${formatScore(totals.byTypeScore.short)} điểm). Câu trắc nghiệm trả lời ngắn}`,
      '\\begin{enumerate}[label=\\textbf{Câu \\arabic*:}]',
    );
    sectionNum += 1;
    for (const q of selected.short) {
      lines.push(
        `  \\item ${escapeLatex(q.prompt)} \\\\ \\textit{Đáp án: ${escapeLatex(q.shortAnswer ?? '')}}`,
      );
    }
    lines.push('\\end{enumerate}', '');
  }

  if (selected.essay.length > 0) {
    lines.push(
      `\\section*{PHẦN ${roman[sectionNum - 1]} (${formatScore(totals.byTypeScore.essay)} điểm). Tự luận}`,
      '\\begin{enumerate}[label=\\textbf{Câu \\arabic*:}]',
    );
    for (const q of selected.essay) {
      lines.push(`  \\item ${escapeLatex(q.prompt)}`);
    }
    lines.push('\\end{enumerate}', '');
  }

  lines.push('\\newpage', '\\section*{ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM}');
  if (selected.mc.length > 0) {
    const keyList = selected.mc
      .map((q, i) => `${i + 1}-${OPTION_LETTERS[q.correctOptionIndex ?? 0]}`)
      .join(', ');
    lines.push(`\\textbf{Phần Trắc nghiệm:} ${keyList} \\\\[6pt]`);
  }
  if (selected.tf.length > 0) {
    const tfList = selected.tf
      .map(
        (q, i) =>
          `Câu ${i + 1}: ${(q.statements ?? []).map((s) => (s.isTrue ? 'Đ' : 'S')).join('')}`,
      )
      .join('; ');
    lines.push(`\\textbf{Phần Đúng - Sai:} ${tfList} \\\\[6pt]`);
  }
  if (selected.essay.length > 0) {
    lines.push('\\textbf{Phần Tự luận:} \\begin{enumerate}');
    for (const q of selected.essay) {
      lines.push(
        `  \\item (${formatScore(totals.essayUnitScore)} điểm) ${escapeLatex(q.essayAnswer ?? '')}`,
      );
    }
    lines.push('\\end{enumerate}');
  }

  lines.push('', '\\end{document}');
  return lines.join('\n');
}

/** Generate default variant codes array ['001', '002', ...] */
export function generateVariantCodes(count: number, existing: string[] = []): string[] {
  const safeCount = Math.max(1, Math.min(8, Math.floor(count || 1)));
  return Array.from({ length: safeCount }, (_, idx) => {
    if (existing[idx] && existing[idx].trim()) return existing[idx].trim();
    return String(idx + 1).padStart(3, '0');
  });
}

/** Trigger browser file download from Blob */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

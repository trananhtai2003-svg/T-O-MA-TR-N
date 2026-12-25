import { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  BookOpen,
  Check,
  Download,
  FileCode2,
  FileText,
  Loader2,
  Printer,
} from 'lucide-react';
import { LESSONS, LEVEL_LABELS, TOPICS } from '../data/curriculum';
import {
  ExamConfig,
  MatrixAllocations,
  MatrixTotals,
  Question,
  ScoreConfig,
  SelectedQuestions,
} from '../types/exam';
import {
  buildSpecQuestionRefs,
  COGNITIVE_LEVELS,
  countTfStatementsByLevel,
  formatPercent,
  formatScore,
  OPTION_LETTERS,
  QUESTION_TYPES,
} from '../utils/matrixLogic';

interface StepResultProps {
  config: ExamConfig;
  selectedLessonIds: string[];
  allocations: MatrixAllocations;
  totals: MatrixTotals;
  selectedQuestions: SelectedQuestions;
  bankQuestions: Question[];
  scores: ScoreConfig;
  onExportWord: () => Promise<void>;
  onExportLatex: () => void;
  onSaveExam: () => void;
}

export function StepResult({
  config,
  selectedLessonIds,
  allocations,
  totals,
  selectedQuestions,
  bankQuestions,
  scores,
  onExportWord,
  onExportLatex,
  onSaveExam,
}: StepResultProps) {
  const [viewMode, setViewMode] = useState<'full' | 'guide'>('full');
  const [exportingWord, setExportingWord] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const activeGroups = useMemo(
    () =>
      TOPICS.map((topic) => ({
        topic,
        lessons: LESSONS.filter(
          (l) => l.topicId === topic.id && selectedLessonIds.includes(l.id),
        ),
      })).filter((g) => g.lessons.length > 0),
    [selectedLessonIds],
  );

  const studyGuideQuestions = useMemo(
    () => bankQuestions.filter((q) => selectedLessonIds.includes(q.lessonId)),
    [bankQuestions, selectedLessonIds],
  );

  const handleWordClick = async () => {
    setExportingWord(true);
    try {
      await onExportWord();
    } finally {
      setExportingWord(false);
    }
  };

  const handleSaveClick = () => {
    onSaveExam();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode('full')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'full'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Hồ sơ đề thi đầy đủ</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('guide')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'guide'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Đề cương ôn tập</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Đã lưu vào Đề đã lưu</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-4 h-4" />
                <span>Lưu đề</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>In / Lưu PDF</span>
          </button>

          <button
            type="button"
            onClick={onExportLatex}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCode2 className="w-4 h-4" />
            <span>Xuất LaTeX</span>
          </button>

          <button
            type="button"
            onClick={handleWordClick}
            disabled={exportingWord}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:bg-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {exportingWord ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{exportingWord ? 'Đang xuất Word...' : 'Xuất Toàn Bộ Ra Word (.docx)'}</span>
          </button>
        </div>
      </div>

      {viewMode === 'full' ? (
        <article className="print-only-area bg-white border border-slate-200 rounded-xl p-6 sm:p-10 exam-paper space-y-10">
          {/* Document Header */}
          <header className="text-center space-y-1">
            <div className="text-xs uppercase text-slate-600">{config.department}</div>
            <div className="text-sm font-bold uppercase text-slate-900">{config.school}</div>
            <h2 className="text-xl font-bold uppercase text-slate-900 pt-2">
              {config.title}
            </h2>
            <div className="text-sm font-bold uppercase text-slate-800">
              MÔN: {config.subject.toUpperCase()} — LỚP {config.grade}
            </div>
            <div className="text-xs italic text-slate-600">
              Thời gian làm bài: {config.durationMinutes} phút · Năm học {config.academicYear}
            </div>
          </header>

          {/* I. Matrix */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-blue-900">I. MA TRẬN ĐỀ KIỂM TRA</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[11px] font-sans min-w-[780px]">
                <thead>
                  <tr className="bg-slate-50">
                    <th rowSpan={3} className="border border-slate-800 px-1.5 py-1.5 text-center w-8">
                      TT
                    </th>
                    <th rowSpan={3} className="border border-slate-800 px-2 py-1.5 text-left w-32">
                      Chủ đề/Chương
                    </th>
                    <th rowSpan={3} className="border border-slate-800 px-2 py-1.5 text-left">
                      Nội dung/Đơn vị kiến thức
                    </th>
                    <th colSpan={12} className="border border-slate-800 px-1 py-1 text-center">
                      Mức độ đánh giá
                    </th>
                    <th colSpan={3} className="border border-slate-800 px-1 py-1 text-center">
                      Tổng
                    </th>
                    <th rowSpan={3} className="border border-slate-800 px-1.5 py-1.5 text-center w-14">
                      Tỉ lệ %
                    </th>
                  </tr>
                  <tr className="bg-slate-50">
                    <th colSpan={3} className="border border-slate-800 px-1 py-1 text-center">
                      Nhiều lựa chọn
                    </th>
                    <th colSpan={3} className="border border-slate-800 px-1 py-1 text-center">
                      Đúng - Sai
                    </th>
                    <th colSpan={3} className="border border-slate-800 px-1 py-1 text-center">
                      Trả lời ngắn
                    </th>
                    <th colSpan={3} className="border border-slate-800 px-1 py-1 text-center">
                      Tự luận
                    </th>
                    <th rowSpan={2} className="border border-slate-800 px-1 py-1 text-center w-9">
                      B
                    </th>
                    <th rowSpan={2} className="border border-slate-800 px-1 py-1 text-center w-9">
                      H
                    </th>
                    <th rowSpan={2} className="border border-slate-800 px-1 py-1 text-center w-9">
                      VD
                    </th>
                  </tr>
                  <tr className="bg-slate-50">
                    {QUESTION_TYPES.flatMap((t) =>
                      COGNITIVE_LEVELS.map((l) => (
                        <th key={`${t}-${l}`} className="border border-slate-800 px-1 py-1 text-center w-7">
                          {l}
                        </th>
                      )),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {activeGroups.map((group, gIdx) =>
                    group.lessons.map((lesson, lIdx) => {
                      const alloc = allocations[lesson.id];
                      const rt = totals.perLesson[lesson.id];
                      return (
                        <tr key={lesson.id}>
                          {lIdx === 0 && (
                            <>
                              <td
                                rowSpan={group.lessons.length}
                                className="border border-slate-800 px-1 py-1 text-center font-semibold align-top"
                              >
                                {gIdx + 1}
                              </td>
                              <td
                                rowSpan={group.lessons.length}
                                className="border border-slate-800 px-2 py-1 font-semibold align-top"
                              >
                                {group.topic.shortTitle}
                              </td>
                            </>
                          )}
                          <td className="border border-slate-800 px-2 py-1">{lesson.title}</td>
                          {QUESTION_TYPES.flatMap((t) =>
                            COGNITIVE_LEVELS.map((l) => {
                              const v = alloc?.[t]?.[l] ?? 0;
                              return (
                                <td key={`${lesson.id}-${t}-${l}`} className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                                  {v > 0 ? v : ''}
                                </td>
                              );
                            }),
                          )}
                          <td className="border border-slate-800 px-1 py-1 text-center font-semibold tabular-nums">
                            {rt?.levelCounts.B ?? 0}
                          </td>
                          <td className="border border-slate-800 px-1 py-1 text-center font-semibold tabular-nums">
                            {rt?.levelCounts.H ?? 0}
                          </td>
                          <td className="border border-slate-800 px-1 py-1 text-center font-semibold tabular-nums">
                            {rt?.levelCounts.VD ?? 0}
                          </td>
                          <td className="border border-slate-800 px-1 py-1 text-center font-semibold tabular-nums">
                            {formatPercent(rt?.percent ?? 0)}
                          </td>
                        </tr>
                      );
                    }),
                  )}
                  <tr className="bg-slate-50 font-semibold">
                    <td colSpan={3} className="border border-slate-800 px-2 py-1.5 text-right">
                      Tổng số câu
                    </td>
                    {QUESTION_TYPES.flatMap((t) =>
                      COGNITIVE_LEVELS.map((l) => (
                        <td key={`f-${t}-${l}`} className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                          {totals.byTypeAndLevel[t][l]}
                        </td>
                      )),
                    )}
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {totals.byLevelCount.B}
                    </td>
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {totals.byLevelCount.H}
                    </td>
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {totals.byLevelCount.VD}
                    </td>
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {totals.totalQuestions}
                    </td>
                  </tr>
                  <tr className="font-semibold">
                    <td colSpan={3} className="border border-slate-800 px-2 py-1.5 text-right">
                      Tổng số điểm
                    </td>
                    {QUESTION_TYPES.map((t) => (
                      <td key={`fs-${t}`} colSpan={3} className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                        {formatScore(totals.byTypeScore[t])}
                      </td>
                    ))}
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {formatScore(totals.byLevelScore.B)}
                    </td>
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {formatScore(totals.byLevelScore.H)}
                    </td>
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {formatScore(totals.byLevelScore.VD)}
                    </td>
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {formatScore(totals.totalScore)}đ
                    </td>
                  </tr>
                  <tr className="font-semibold bg-slate-50">
                    <td colSpan={3} className="border border-slate-800 px-2 py-1.5 text-right">
                      Tỉ lệ %
                    </td>
                    {QUESTION_TYPES.map((t) => (
                      <td key={`fp-${t}`} colSpan={3} className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                        {formatPercent(totals.byTypePercent[t])}
                      </td>
                    ))}
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {formatPercent(totals.byLevelPercent.B)}
                    </td>
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {formatPercent(totals.byLevelPercent.H)}
                    </td>
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      {formatPercent(totals.byLevelPercent.VD)}
                    </td>
                    <td className="border border-slate-800 px-1 py-1 text-center tabular-nums">
                      100%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* II. Specification */}
          <section className="space-y-3 page-break-before">
            <h3 className="text-base font-bold text-blue-900">II. BẢN ĐẶC TẢ ĐỀ KIỂM TRA</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[11px] font-sans min-w-[780px]">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-800 px-2 py-1.5 w-8 text-center">TT</th>
                    <th className="border border-slate-800 px-2 py-1.5 w-40 text-left">
                      Nội dung kiến thức
                    </th>
                    <th className="border border-slate-800 px-2 py-1.5 text-left">
                      Yêu cầu cần đạt (YCCĐ)
                    </th>
                    <th className="border border-slate-800 px-2 py-1.5 w-52 text-left">
                      Phân bổ câu hỏi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {activeGroups.flatMap((g) => g.lessons).map((lesson, idx) => {
                    const refSummary: string[] = [];
                    for (const t of QUESTION_TYPES) {
                      const tName =
                        t === 'mc' ? 'TN' : t === 'tf' ? 'Đ/S' : t === 'short' ? 'TLN' : 'TL';
                      const lvlParts: string[] = [];
                      for (const l of COGNITIVE_LEVELS) {
                        const refs = buildSpecQuestionRefs(selectedQuestions, lesson.id, t, l);
                        const num =
                          t === 'tf'
                            ? countTfStatementsByLevel(selectedQuestions, lesson.id, l)
                            : (allocations[lesson.id]?.[t]?.[l] ?? 0);
                        if (num > 0) {
                          lvlParts.push(`${l}: ${num} (${refs.join(', ')})`);
                        }
                      }
                      if (lvlParts.length > 0) {
                        refSummary.push(`${tName}: ${lvlParts.join('; ')}`);
                      }
                    }

                    return (
                      <tr key={lesson.id} className="align-top">
                        <td className="border border-slate-800 px-2 py-2 text-center tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="border border-slate-800 px-2 py-2 font-semibold">
                          {lesson.title}
                          {config.showCompetence && (
                            <span className="block font-normal text-blue-800">
                              Mã năng lực: {lesson.competence}
                            </span>
                          )}
                        </td>
                        <td className="border border-slate-800 px-2 py-2 space-y-1">
                          {COGNITIVE_LEVELS.map((lvl) => (
                            <div key={lvl}>
                              <strong>{LEVEL_LABELS[lvl]}:</strong> {lesson.yccd[lvl].join(' ')}
                            </div>
                          ))}
                        </td>
                        <td className="border border-slate-800 px-2 py-2 space-y-1">
                          {refSummary.length > 0 ? (
                            refSummary.map((line, i) => <div key={i}>{line}</div>)
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* III. Exam Paper */}
          <section className="space-y-4 page-break-before text-[14px] leading-relaxed">
            <h3 className="text-base font-bold text-blue-900 font-sans">III. ĐỀ KIỂM TRA</h3>
            {selectedQuestions.mc.length > 0 && (
              <div className="space-y-3">
                <p className="font-bold">
                  PHẦN TRẮC NGHIỆM ({formatScore(totals.byTypeScore.mc)} điểm). Chọn một phương án đúng nhất.
                </p>
                {selectedQuestions.mc.map((q, idx) => (
                  <div key={q.id} className="avoid-break">
                    <p>
                      <strong>Câu {idx + 1}:</strong> {q.prompt}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5 pl-4">
                      {(q.options ?? []).map((opt, oIdx) => (
                        <p key={oIdx}>
                          <strong>{OPTION_LETTERS[oIdx]}.</strong> {opt}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedQuestions.tf.length > 0 && (
              <div className="space-y-3 pt-2">
                <p className="font-bold">
                  PHẦN ĐÚNG - SAI ({formatScore(totals.byTypeScore.tf)} điểm). Chọn Đúng hoặc Sai cho mỗi ý.
                </p>
                {selectedQuestions.tf.map((q, idx) => (
                  <div key={q.id} className="avoid-break">
                    <p>
                      <strong>Câu {idx + 1}:</strong> {q.prompt}
                    </p>
                    <ul className="pl-4 space-y-0.5">
                      {(q.statements ?? []).map((s) => (
                        <li key={s.id}>
                          <strong>{s.id})</strong> {s.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {selectedQuestions.short.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="font-bold">
                  PHẦN TRẢ LỜI NGẮN ({formatScore(totals.byTypeScore.short)} điểm).
                </p>
                {selectedQuestions.short.map((q, idx) => (
                  <p key={q.id}>
                    <strong>Câu {idx + 1}:</strong> {q.prompt}
                  </p>
                ))}
              </div>
            )}

            {selectedQuestions.essay.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="font-bold">
                  PHẦN TỰ LUẬN ({formatScore(totals.byTypeScore.essay)} điểm).
                </p>
                {selectedQuestions.essay.map((q, idx) => (
                  <p key={q.id}>
                    <strong>
                      Câu {idx + 1} ({formatScore(totals.essayUnitScore)} điểm):
                    </strong>{' '}
                    {q.prompt}
                  </p>
                ))}
              </div>
            )}
          </section>

          {/* IV. Answer Key */}
          <section className="space-y-4 page-break-before">
            <h3 className="text-base font-bold text-blue-900 font-sans">
              IV. ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM
            </h3>
            {selectedQuestions.mc.length > 0 && (
              <p className="text-sm font-sans">
                <strong>Trắc nghiệm ({scores.mcPerQuestion}đ/câu):</strong>{' '}
                {selectedQuestions.mc
                  .map((q, i) => `${i + 1}-${OPTION_LETTERS[q.correctOptionIndex ?? 0]}`)
                  .join('  |  ')}
              </p>
            )}
            {selectedQuestions.tf.length > 0 && (
              <div className="text-sm font-sans space-y-1">
                <strong>Đúng - Sai ({scores.tfPerQuestion}đ/câu):</strong>
                {selectedQuestions.tf.map((q, i) => (
                  <div key={q.id} className="pl-3">
                    Câu {i + 1}:{' '}
                    {(q.statements ?? [])
                      .map((s) => `${s.id}:${s.isTrue ? 'Đúng' : 'Sai'}`)
                      .join(' · ')}
                  </div>
                ))}
              </div>
            )}
            {selectedQuestions.short.length > 0 && (
              <div className="text-sm font-sans space-y-1">
                <strong>Trả lời ngắn ({scores.shortPerQuestion}đ/câu):</strong>
                {selectedQuestions.short.map((q, i) => (
                  <div key={q.id} className="pl-3">
                    Câu {i + 1}: <strong>{q.shortAnswer}</strong>
                  </div>
                ))}
              </div>
            )}
            {selectedQuestions.essay.length > 0 && (
              <div className="space-y-2 text-sm">
                <strong className="font-sans">Tự luận ({formatScore(totals.essayUnitScore)}đ/câu):</strong>
                {selectedQuestions.essay.map((q, i) => (
                  <div key={q.id} className="pl-3 border-b border-slate-100 pb-2 whitespace-pre-line">
                    <strong>Câu {i + 1}:</strong> {q.essayAnswer}
                  </div>
                ))}
              </div>
            )}
          </section>
        </article>
      ) : (
        /* Study Guide / Đề cương ôn tập */
        <article className="print-only-area bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-8">
          <header className="text-center border-b border-slate-200 pb-5">
            <h2 className="text-xl font-bold uppercase text-slate-900">
              ĐỀ CƯƠNG ÔN TẬP — {config.subject.toUpperCase()} LỚP {config.grade}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Tổng hợp toàn bộ yêu cầu cần đạt và câu hỏi luyện tập theo phạm vi đã chọn ({selectedLessonIds.length} bài học · {studyGuideQuestions.length} câu).
            </p>
          </header>

          {activeGroups.map((group) => (
            <section key={group.topic.id} className="space-y-5">
              <h3 className="text-base font-bold text-blue-900 border-b border-blue-100 pb-2">
                {group.topic.title}
              </h3>
              {group.lessons.map((lesson) => {
                const lessonQs = studyGuideQuestions.filter((q) => q.lessonId === lesson.id);
                return (
                  <div key={lesson.id} className="space-y-2.5">
                    <h4 className="text-sm font-semibold text-slate-900">{lesson.title}</h4>
                    <div className="text-xs text-slate-600 bg-slate-50 rounded-lg p-3 space-y-1">
                      {COGNITIVE_LEVELS.map((lvl) => (
                        <div key={lvl}>
                          <strong className="text-slate-800">{LEVEL_LABELS[lvl]}:</strong>{' '}
                          {lesson.yccd[lvl].join(' ')}
                        </div>
                      ))}
                    </div>
                    <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-800">
                      {lessonQs.map((q) => (
                        <li key={q.id}>
                          <span>{q.prompt}</span>{' '}
                          <span className="text-xs text-slate-500">
                            ({q.type === 'mc' ? 'Trắc nghiệm' : q.type === 'tf' ? 'Đúng/Sai' : q.type === 'short' ? 'TL ngắn' : 'Tự luận'} · {LEVEL_LABELS[q.level]})
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </section>
          ))}
        </article>
      )}
    </div>
  );
}

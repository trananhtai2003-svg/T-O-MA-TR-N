import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Minus,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Wand2,
} from 'lucide-react';
import { LESSONS, TOPICS } from '../data/curriculum';
import {
  CognitiveLevel,
  LessonAllocation,
  MatrixAllocations,
  MatrixTotals,
  Question,
  QuestionType,
  ScoreConfig,
  TargetCounts,
} from '../types/exam';
import {
  buildAvailabilityMap,
  COGNITIVE_LEVELS,
  formatPercent,
  formatScore,
  getAvailableCount,
  QUESTION_TYPES,
  validateMatrix,
} from '../utils/matrixLogic';

interface StepMatrixProps {
  selectedLessonIds: string[];
  allocations: MatrixAllocations;
  totals: MatrixTotals;
  targets: TargetCounts;
  scores: ScoreConfig;
  bankQuestions: Question[];
  onToggleLesson: (lessonId: string) => void;
  onToggleTopic: (topicId: string) => void;
  onUpdateCell: (
    lessonId: string,
    type: QuestionType,
    level: CognitiveLevel,
    value: number,
  ) => void;
  onChangeTargets: (patch: Partial<TargetCounts>) => void;
  onChangeScores: (patch: Partial<ScoreConfig>) => void;
  onAutoDistribute: () => void;
  onBack: () => void;
  onNext: () => void;
}

const TYPE_HEADERS: Record<QuestionType, { label: string; color: string }> = {
  mc: { label: 'Nhiều lựa chọn', color: 'text-blue-700' },
  tf: { label: 'Đúng - Sai', color: 'text-amber-700' },
  short: { label: 'Trả lời ngắn', color: 'text-emerald-700' },
  essay: { label: 'Tự luận', color: 'text-slate-800' },
};

export function StepMatrix({
  selectedLessonIds,
  allocations,
  totals,
  targets,
  scores,
  bankQuestions,
  onToggleLesson,
  onToggleTopic,
  onUpdateCell,
  onChangeTargets,
  onChangeScores,
  onAutoDistribute,
  onBack,
  onNext,
}: StepMatrixProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const availability = useMemo(
    () => buildAvailabilityMap(bankQuestions),
    [bankQuestions],
  );

  const validation = useMemo(
    () => validateMatrix(totals, targets),
    [totals, targets],
  );

  const lessonCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const q of bankQuestions) {
      map[q.lessonId] = (map[q.lessonId] ?? 0) + 1;
    }
    return map;
  }, [bankQuestions]);

  const activeTopicGroups = useMemo(
    () =>
      TOPICS.map((topic) => ({
        topic,
        lessons: LESSONS.filter(
          (l) => l.topicId === topic.id && selectedLessonIds.includes(l.id),
        ),
      })).filter((g) => g.lessons.length > 0),
    [selectedLessonIds],
  );

  const getCellAvail = (lessonId: string, type: QuestionType, level: CognitiveLevel) =>
    getAvailableCount(availability, lessonId, type, level);

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {/* Left Curriculum Sidebar */}
      {sidebarOpen ? (
        <aside className="w-full lg:w-[272px] shrink-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Phạm vi kiến thức
              </h3>
              <p className="text-xs text-slate-500 tabular-nums">
                Đã chọn {selectedLessonIds.length}/{LESSONS.length} bài học
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Thu gọn phạm vi kiến thức"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-3 max-h-[620px] overflow-y-auto">
            {TOPICS.map((topic) => {
              const topicLessons = LESSONS.filter((l) => l.topicId === topic.id);
              const allSelected = topicLessons.every((l) =>
                selectedLessonIds.includes(l.id),
              );
              const someSelected = topicLessons.some((l) =>
                selectedLessonIds.includes(l.id),
              );
              return (
                <div key={topic.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-slate-100/80 border border-slate-200/80">
                    <span className="text-xs font-semibold text-slate-800 leading-snug">
                      {topic.shortTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleTopic(topic.id)}
                      aria-label={
                        allSelected
                          ? `Bỏ chọn ${topic.shortTitle}`
                          : `Chọn tất cả ${topic.shortTitle}`
                      }
                      className={`w-7 h-7 rounded-md inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        allSelected
                          ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                          : someSelected
                            ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      {allSelected ? (
                        <Minus className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="space-y-1 pl-1">
                    {topicLessons.map((lesson) => {
                      const isAdded = selectedLessonIds.includes(lesson.id);
                      const count = lessonCountMap[lesson.id] ?? 0;
                      return (
                        <div
                          key={lesson.id}
                          className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border transition-colors ${
                            isAdded
                              ? 'bg-blue-50/50 border-blue-200'
                              : 'bg-white border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-slate-800 leading-snug">
                              {lesson.title}
                            </div>
                            <div className="text-[11px] text-slate-500 tabular-nums">
                              {count} câu trong ngân hàng
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleLesson(lesson.id)}
                            aria-label={
                              isAdded ? `Xóa ${lesson.title}` : `Thêm ${lesson.title}`
                            }
                            className={`w-7 h-7 rounded-md inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              isAdded
                                ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            }`}
                          >
                            {isAdded ? (
                              <Minus className="w-3.5 h-3.5" />
                            ) : (
                              <Plus className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <PanelLeftOpen className="w-4 h-4" />
          <span>Phạm vi ({selectedLessonIds.length})</span>
        </button>
      )}

      {/* Main Matrix Panel */}
      <div className="flex-1 min-w-0 w-full space-y-5">
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-900">
              1. Ma trận đề kiểm tra định kì
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
                <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                  Số câu cần lấy:
                </span>
                {(
                  [
                    { key: 'mc', label: 'Trắc nghiệm', color: 'text-blue-700' },
                    { key: 'tf', label: 'Đúng/Sai', color: 'text-amber-700' },
                    { key: 'short', label: 'TL ngắn', color: 'text-emerald-700' },
                    { key: 'essay', label: 'Tự luận', color: 'text-slate-800' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="inline-flex items-center gap-1.5 text-xs">
                    <span className={`font-semibold whitespace-nowrap ${item.color}`}>
                      {item.label}:
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={40}
                      aria-label={`Mục tiêu số câu ${item.label}`}
                      value={targets[item.key]}
                      onChange={(e) =>
                        onChangeTargets({
                          [item.key]: Math.max(0, Math.min(40, Number(e.target.value) || 0)),
                        })
                      }
                      className="w-12 h-7 px-1.5 text-center rounded border border-slate-300 bg-white text-xs font-semibold tabular-nums text-slate-900"
                    />
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={onAutoDistribute}
                disabled={selectedLessonIds.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Tự động dàn câu</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs min-w-[980px]">
              <thead>
                <tr className="bg-slate-50 text-slate-700">
                  <th rowSpan={3} className="border border-slate-200 px-2 py-2 w-10 text-center font-semibold">
                    TT
                  </th>
                  <th rowSpan={3} className="border border-slate-200 px-2.5 py-2 w-36 text-left font-semibold">
                    Chủ đề/Chương
                  </th>
                  <th rowSpan={3} className="border border-slate-200 px-2.5 py-2 min-w-[165px] text-left font-semibold">
                    Nội dung / Đơn vị kiến thức
                  </th>
                  <th colSpan={12} className="border border-slate-200 px-2 py-1.5 text-center font-semibold">
                    Mức độ đánh giá
                  </th>
                  <th colSpan={3} className="border border-slate-200 px-2 py-1.5 text-center font-semibold">
                    Tổng
                  </th>
                  <th rowSpan={3} className="border border-slate-200 px-2 py-2 w-16 text-center font-semibold">
                    Tỉ lệ % điểm
                  </th>
                </tr>
                <tr className="bg-slate-50">
                  {QUESTION_TYPES.map((t) => (
                    <th
                      key={t}
                      colSpan={3}
                      className={`border border-slate-200 px-1.5 py-1.5 text-center font-semibold whitespace-nowrap ${TYPE_HEADERS[t].color}`}
                    >
                      {TYPE_HEADERS[t].label}
                    </th>
                  ))}
                  <th rowSpan={2} className="border border-slate-200 px-1.5 py-1 w-10 text-center font-semibold">
                    Biết
                  </th>
                  <th rowSpan={2} className="border border-slate-200 px-1.5 py-1 w-10 text-center font-semibold">
                    Hiểu
                  </th>
                  <th rowSpan={2} className="border border-slate-200 px-1.5 py-1 w-10 text-center font-semibold">
                    VD
                  </th>
                </tr>
                <tr className="bg-slate-50 text-slate-600">
                  {QUESTION_TYPES.flatMap((t) =>
                    COGNITIVE_LEVELS.map((l) => (
                      <th
                        key={`${t}-${l}`}
                        className="border border-slate-200 px-1 py-1 text-center font-medium w-[54px]"
                      >
                        {l}
                      </th>
                    )),
                  )}
                </tr>
              </thead>
              <tbody>
                {activeTopicGroups.length === 0 ? (
                  <tr>
                    <td
                      colSpan={19}
                      className="border border-slate-200 py-12 text-center text-sm text-slate-500"
                    >
                      Chưa có bài học nào được chọn. Hãy bấm nút <strong>+</strong> ở cột Phạm vi kiến thức bên trái để đưa bài học vào ma trận.
                    </td>
                  </tr>
                ) : (
                  activeTopicGroups.map((group, gIdx) =>
                    group.lessons.map((lesson, lIdx) => {
                      const alloc: LessonAllocation | undefined = allocations[lesson.id];
                      const rowTotal = totals.perLesson[lesson.id];
                      return (
                        <tr key={lesson.id} className="hover:bg-slate-50/70">
                          {lIdx === 0 && (
                            <>
                              <td
                                rowSpan={group.lessons.length}
                                className="border border-slate-200 px-2 py-2 text-center font-semibold text-slate-600 tabular-nums align-top"
                              >
                                {gIdx + 1}
                              </td>
                              <td
                                rowSpan={group.lessons.length}
                                className="border border-slate-200 px-2.5 py-2 font-semibold text-slate-800 align-top leading-snug"
                              >
                                {group.topic.shortTitle}
                              </td>
                            </>
                          )}
                          <td className="border border-slate-200 px-2.5 py-2 text-slate-700 leading-snug">
                            {lesson.title}
                          </td>

                          {QUESTION_TYPES.flatMap((type) =>
                            COGNITIVE_LEVELS.map((level) => {
                              const val = alloc?.[type]?.[level] ?? 0;
                              const avail = getCellAvail(lesson.id, type, level);
                              const overLimit = val > avail;
                              return (
                                <td
                                  key={`${lesson.id}-${type}-${level}`}
                                  className={`border border-slate-200 px-1 py-1 text-center ${
                                    overLimit ? 'bg-red-50' : ''
                                  }`}
                                >
                                  <div className="inline-flex items-center gap-0.5 justify-center">
                                    <input
                                      type="number"
                                      min={0}
                                      max={avail}
                                      aria-label={`${lesson.code} ${TYPE_HEADERS[type].label} mức ${level}`}
                                      value={val === 0 ? '' : val}
                                      placeholder="0"
                                      onChange={(e) => {
                                        const raw = e.target.value;
                                        const num = raw === '' ? 0 : Math.max(0, Number(raw) || 0);
                                        onUpdateCell(lesson.id, type, level, num);
                                      }}
                                      className={`w-7 h-7 text-center rounded border text-xs font-semibold tabular-nums focus:outline-none focus:ring-1 focus:ring-blue-600 ${
                                        val > 0
                                          ? 'border-blue-300 bg-blue-50/70 text-blue-900'
                                          : 'border-slate-200 bg-white text-slate-500'
                                      } ${overLimit ? 'border-red-400 text-red-700 bg-red-50' : ''}`}
                                    />
                                    <span
                                      className="text-[10px] text-slate-400 tabular-nums"
                                      title={`Ngân hàng có ${avail} câu`}
                                    >
                                      /{avail}
                                    </span>
                                  </div>
                                </td>
                              );
                            }),
                          )}

                          <td className="border border-slate-200 px-1.5 py-2 text-center font-semibold text-slate-800 tabular-nums">
                            {rowTotal?.levelCounts.B ?? 0}
                          </td>
                          <td className="border border-slate-200 px-1.5 py-2 text-center font-semibold text-slate-800 tabular-nums">
                            {rowTotal?.levelCounts.H ?? 0}
                          </td>
                          <td className="border border-slate-200 px-1.5 py-2 text-center font-semibold text-slate-800 tabular-nums">
                            {rowTotal?.levelCounts.VD ?? 0}
                          </td>
                          <td className="border border-slate-200 px-1.5 py-2 text-center font-semibold text-slate-900 tabular-nums">
                            {formatPercent(rowTotal?.percent ?? 0)}
                          </td>
                        </tr>
                      );
                    }),
                  )
                )}

                {/* Summary Rows */}
                <tr className="bg-slate-50 font-semibold text-slate-800">
                  <td colSpan={3} className="border border-slate-200 px-3 py-2 text-right">
                    Tổng số câu
                  </td>
                  {QUESTION_TYPES.flatMap((t) =>
                    COGNITIVE_LEVELS.map((l) => (
                      <td
                        key={`sum-${t}-${l}`}
                        className="border border-slate-200 px-1 py-2 text-center tabular-nums"
                      >
                        {totals.byTypeAndLevel[t][l]}
                      </td>
                    )),
                  )}
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {totals.byLevelCount.B}
                  </td>
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {totals.byLevelCount.H}
                  </td>
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {totals.byLevelCount.VD}
                  </td>
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {totals.totalQuestions}
                  </td>
                </tr>

                <tr className="bg-amber-50/70 font-semibold text-slate-900">
                  <td colSpan={3} className="border border-slate-200 px-3 py-2 text-right">
                    Tổng số điểm
                  </td>
                  {QUESTION_TYPES.map((t) => (
                    <td
                      key={`score-${t}`}
                      colSpan={3}
                      className="border border-slate-200 px-1 py-2 text-center tabular-nums"
                    >
                      {formatScore(totals.byTypeScore[t])}
                    </td>
                  ))}
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {formatScore(totals.byLevelScore.B)}
                  </td>
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {formatScore(totals.byLevelScore.H)}
                  </td>
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {formatScore(totals.byLevelScore.VD)}
                  </td>
                  <td
                    className={`border border-slate-200 px-1.5 py-2 text-center tabular-nums ${
                      validation.isScoreTen ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {formatScore(totals.totalScore)}đ
                  </td>
                </tr>

                <tr className="bg-blue-50/60 font-semibold text-slate-800">
                  <td colSpan={3} className="border border-slate-200 px-3 py-2 text-right">
                    Tỉ lệ %
                  </td>
                  {QUESTION_TYPES.map((t) => (
                    <td
                      key={`pct-${t}`}
                      colSpan={3}
                      className="border border-slate-200 px-1 py-2 text-center tabular-nums"
                    >
                      {formatPercent(totals.byTypePercent[t])}
                    </td>
                  ))}
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {formatPercent(totals.byLevelPercent.B)}
                  </td>
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {formatPercent(totals.byLevelPercent.H)}
                  </td>
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    {formatPercent(totals.byLevelPercent.VD)}
                  </td>
                  <td className="border border-slate-200 px-1.5 py-2 text-center tabular-nums">
                    100%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Bottom Score Config + Navigation */}
        <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                Cấu hình điểm:
              </span>
              <label className="inline-flex items-center gap-1.5 text-xs">
                <span className="font-medium text-blue-700 whitespace-nowrap">
                  Trắc nghiệm (đ/câu)
                </span>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  value={scores.mcPerQuestion}
                  onChange={(e) =>
                    onChangeScores({ mcPerQuestion: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-16 h-8 px-2 rounded border border-slate-300 text-xs font-semibold tabular-nums text-center"
                />
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs">
                <span className="font-medium text-amber-700 whitespace-nowrap">
                  Đúng/Sai (đ/câu)
                </span>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  value={scores.tfPerQuestion}
                  onChange={(e) =>
                    onChangeScores({ tfPerQuestion: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-16 h-8 px-2 rounded border border-slate-300 text-xs font-semibold tabular-nums text-center"
                />
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs">
                <span className="font-medium text-emerald-700 whitespace-nowrap">
                  TL ngắn (đ/câu)
                </span>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  value={scores.shortPerQuestion}
                  onChange={(e) =>
                    onChangeScores({ shortPerQuestion: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-16 h-8 px-2 rounded border border-slate-300 text-xs font-semibold tabular-nums text-center"
                />
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs">
                <span className="font-medium text-slate-800 whitespace-nowrap">
                  Tự luận (Tổng điểm)
                </span>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={scores.essayTotal}
                  onChange={(e) =>
                    onChangeScores({ essayTotal: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-16 h-8 px-2 rounded border border-slate-300 text-xs font-semibold tabular-nums text-center"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {validation.isScoreTen && validation.hasQuestions ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Đạt chuẩn tổng điểm 10.00đ
                  {validation.matchesTargets ? ' và khớp số câu mục tiêu.' : '.'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-amber-800 font-medium">
                  <AlertTriangle className="w-4 h-4" />
                  {!validation.hasQuestions
                    ? 'Hãy chọn bài học và bấm "Tự động dàn câu" hoặc nhập số câu.'
                    : `Tổng điểm hiện tại là ${formatScore(totals.totalScore)}đ (lệch ${validation.scoreDiff > 0 ? '+' : ''}${formatScore(validation.scoreDiff)}đ so với 10.00đ).`}
                </span>
              )}
              {!validation.matchesTargets && validation.hasQuestions && (
                <span className="text-slate-500">
                  · {validation.mismatches.join(' · ')}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!validation.hasQuestions}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Tiếp: Đặc Tả</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

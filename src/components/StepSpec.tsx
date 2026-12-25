import { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Replace } from 'lucide-react';
import { LESSONS, LEVEL_LABELS, TOPICS } from '../data/curriculum';
import {
  MatrixAllocations,
  QuestionType,
  SelectedQuestions,
} from '../types/exam';
import {
  buildSpecQuestionRefs,
  COGNITIVE_LEVELS,
  countTfStatementsByLevel,
  QUESTION_TYPES,
} from '../utils/matrixLogic';

interface StepSpecProps {
  selectedLessonIds: string[];
  allocations: MatrixAllocations;
  selectedQuestions: SelectedQuestions;
  showCompetence: boolean;
  onToggleCompetence: () => void;
  onOpenPicker: (lessonId: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const TYPE_LABELS: Record<QuestionType, string> = {
  mc: 'Nhiều lựa chọn',
  tf: 'Đúng - Sai',
  short: 'Trả lời ngắn',
  essay: 'Tự luận',
};

export function StepSpec({
  selectedLessonIds,
  allocations,
  selectedQuestions,
  showCompetence,
  onToggleCompetence,
  onOpenPicker,
  onBack,
  onNext,
}: StepSpecProps) {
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

  return (
    <div className="space-y-5">
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              2. Bản đặc tả đề kiểm tra (theo Công văn 7991)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Câu hỏi được chọn tự động từ ngân hàng đề theo ma trận. Bấm &ldquo;Chọn câu khác&rdquo; ở từng bài học nếu muốn thay đổi.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showCompetence}
              onChange={onToggleCompetence}
              className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>Hiện mã năng lực (NLa, NLb, NLc, NLd)</span>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs min-w-[1040px]">
            <thead>
              <tr className="bg-slate-50 text-slate-700">
                <th rowSpan={2} className="border border-slate-200 px-2 py-2 w-10 text-center font-semibold">
                  TT
                </th>
                <th rowSpan={2} className="border border-slate-200 px-2.5 py-2 w-36 text-left font-semibold">
                  Chủ đề/Chương
                </th>
                <th rowSpan={2} className="border border-slate-200 px-2.5 py-2 w-48 text-left font-semibold">
                  Nội dung / Đơn vị kiến thức
                </th>
                <th rowSpan={2} className="border border-slate-200 px-3 py-2 text-left font-semibold min-w-[290px]">
                  Mức độ đánh giá (Mô tả YCCĐ)
                </th>
                {QUESTION_TYPES.map((type) => (
                  <th
                    key={type}
                    colSpan={3}
                    className="border border-slate-200 px-1.5 py-1.5 text-center font-semibold whitespace-nowrap"
                  >
                    {TYPE_LABELS[type]}
                  </th>
                ))}
              </tr>
              <tr className="bg-slate-50 text-slate-600">
                {QUESTION_TYPES.flatMap((t) =>
                  COGNITIVE_LEVELS.map((l) => (
                    <th key={`${t}-${l}`} className="border border-slate-200 px-1.5 py-1 w-14 text-center font-medium">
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
                  const activeLevels = COGNITIVE_LEVELS.filter((lvl) => {
                    const hasRegular = QUESTION_TYPES.some(
                      (t) => t !== 'tf' && (alloc?.[t]?.[lvl] ?? 0) > 0,
                    );
                    const hasTf = countTfStatementsByLevel(selectedQuestions, lesson.id, lvl) > 0;
                    return hasRegular || hasTf;
                  });
                  const levelsToDisplay =
                    activeLevels.length > 0 ? activeLevels : COGNITIVE_LEVELS;

                  return (
                    <tr key={lesson.id} className="align-top hover:bg-slate-50/60">
                      {lIdx === 0 && (
                        <>
                          <td
                            rowSpan={group.lessons.length}
                            className="border border-slate-200 px-2 py-3 text-center font-semibold text-slate-600 tabular-nums"
                          >
                            {gIdx + 1}
                          </td>
                          <td
                            rowSpan={group.lessons.length}
                            className="border border-slate-200 px-2.5 py-3 font-semibold text-slate-800 leading-snug"
                          >
                            {group.topic.shortTitle}
                          </td>
                        </>
                      )}

                      <td className="border border-slate-200 px-2.5 py-3">
                        <div className="font-medium text-slate-800 leading-snug mb-2.5">
                          {lesson.title}
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenPicker(lesson.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-blue-200 bg-blue-50 text-blue-700 text-[11px] font-semibold hover:bg-blue-100 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Replace className="w-3 h-3" />
                          <span>Chọn câu khác</span>
                        </button>
                      </td>

                      <td className="border border-slate-200 px-3 py-3 space-y-2 text-slate-700 leading-relaxed">
                        {levelsToDisplay.map((lvl) => (
                          <div key={lvl}>
                            <div className="font-semibold text-slate-900">
                              + {LEVEL_LABELS[lvl]}:
                            </div>
                            <ul className="pl-3 space-y-0.5 mt-0.5">
                              {lesson.yccd[lvl].map((item, idx) => (
                                <li key={idx}>- {item}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </td>

                      {QUESTION_TYPES.flatMap((type) =>
                        COGNITIVE_LEVELS.map((level) => {
                          const refs = buildSpecQuestionRefs(
                            selectedQuestions,
                            lesson.id,
                            type,
                            level,
                          );
                          const num =
                            type === 'tf'
                              ? countTfStatementsByLevel(selectedQuestions, lesson.id, level)
                              : (alloc?.[type]?.[level] ?? 0);

                          return (
                            <td
                              key={`${lesson.id}-${type}-${level}`}
                              className="border border-slate-200 px-1.5 py-3 text-center tabular-nums"
                            >
                              {num > 0 ? (
                                <div className="space-y-0.5">
                                  <div className="text-sm font-semibold text-slate-900">
                                    {num}
                                  </div>
                                  {showCompetence && (
                                    <div className="text-[11px] font-medium text-blue-700">
                                      ({lesson.competence})
                                    </div>
                                  )}
                                  {refs.length > 0 && (
                                    <div className="text-[11px] text-slate-500 leading-tight">
                                      ({refs.join('; ')})
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                          );
                        }),
                      )}
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Ma Trận</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
        >
          <span>Tiếp: Tạo Đề</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

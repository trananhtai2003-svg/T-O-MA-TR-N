import { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { LESSONS, LEVEL_LABELS, QUESTION_TYPE_LABELS } from '../data/curriculum';
import {
  MatrixAllocations,
  Question,
  QuestionType,
  SelectedQuestions,
} from '../types/exam';
import { OPTION_LETTERS, QUESTION_TYPES } from '../utils/matrixLogic';

interface QuestionPickerModalProps {
  lessonId: string;
  bankQuestions: Question[];
  selectedQuestions: SelectedQuestions;
  allocations: MatrixAllocations;
  onToggleQuestion: (question: Question) => void;
  onClose: () => void;
}

export function QuestionPickerModal({
  lessonId,
  bankQuestions,
  selectedQuestions,
  allocations,
  onToggleQuestion,
  onClose,
}: QuestionPickerModalProps) {
  const [filterType, setFilterType] = useState<QuestionType>('mc');
  const lesson = LESSONS.find((l) => l.id === lessonId);

  const selectedIds = useMemo(
    () =>
      new Set([
        ...selectedQuestions.mc.map((q) => q.id),
        ...selectedQuestions.tf.map((q) => q.id),
        ...selectedQuestions.short.map((q) => q.id),
        ...selectedQuestions.essay.map((q) => q.id),
      ]),
    [selectedQuestions],
  );

  const filteredQuestions = useMemo(
    () =>
      bankQuestions.filter(
        (q) => q.lessonId === lessonId && q.type === filterType,
      ),
    [bankQuestions, lessonId, filterType],
  );

  const requiredForType =
    (allocations[lessonId]?.[filterType]?.B ?? 0) +
    (allocations[lessonId]?.[filterType]?.H ?? 0) +
    (allocations[lessonId]?.[filterType]?.VD ?? 0);

  const currentForType = filteredQuestions.filter((q) => selectedIds.has(q.id)).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Chọn câu hỏi cho ${lesson?.title ?? ''}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Chọn câu hỏi — {lesson?.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Loại đang xem: {QUESTION_TYPE_LABELS[filterType]} · Đã chọn {currentForType} câu (Ma trận yêu cầu {requiredForType} câu)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại chọn câu hỏi"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex flex-wrap gap-2">
          {QUESTION_TYPES.map((t) => {
            const total = bankQuestions.filter(
              (q) => q.lessonId === lessonId && q.type === t,
            ).length;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filterType === t
                    ? 'bg-blue-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {QUESTION_TYPE_LABELS[t]} ({total})
              </button>
            );
          })}
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-3">
          {filteredQuestions.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Chưa có câu hỏi loại {QUESTION_TYPE_LABELS[filterType]} cho bài học này.
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const isSelected = selectedIds.has(q.id);
              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'border-blue-400 bg-blue-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="text-xs text-slate-500 font-medium">
                        {LEVEL_LABELS[q.level]} · {q.competence}
                        {q.isCustom ? ' · Câu tự thêm' : ''}
                      </div>
                      <p className="text-sm font-medium text-slate-900 leading-snug">
                        {q.prompt}
                      </p>

                      {q.type === 'mc' && q.options && (
                        <ul className="text-xs text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 pt-1">
                          {q.options.map((opt, idx) => (
                            <li
                              key={idx}
                              className={
                                idx === q.correctOptionIndex
                                  ? 'font-semibold text-emerald-700'
                                  : ''
                              }
                            >
                              {OPTION_LETTERS[idx]}. {opt}
                            </li>
                          ))}
                        </ul>
                      )}

                      {q.type === 'tf' && q.statements && (
                        <ul className="text-xs text-slate-600 space-y-0.5 pt-1">
                          {q.statements.map((s) => (
                            <li key={s.id}>
                              <strong>{s.id})</strong> {s.text}{' '}
                              <span
                                className={
                                  s.isTrue
                                    ? 'text-emerald-700 font-semibold'
                                    : 'text-red-700 font-semibold'
                                }
                              >
                                ({s.isTrue ? 'Đúng' : 'Sai'})
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {q.type === 'short' && (
                        <p className="text-xs text-emerald-700 font-semibold pt-1">
                          Đáp án: {q.shortAnswer}
                        </p>
                      )}

                      {q.type === 'essay' && (
                        <p className="text-xs text-slate-600 pt-1 line-clamp-2">
                          Gợi ý chấm: {q.essayAnswer}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleQuestion(q)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-700 text-white hover:bg-blue-800'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đang chọn</span>
                        </>
                      ) : (
                        <span>Chọn câu này</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 flex justify-end bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            Hoàn tất
          </button>
        </div>
      </div>
    </div>
  );
}

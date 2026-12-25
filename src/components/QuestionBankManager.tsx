import { FormEvent, useMemo, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import {
  LESSONS,
  LEVEL_LABELS,
  QUESTION_TYPE_LABELS,
  TOPICS,
} from '../data/curriculum';
import {
  CognitiveLevel,
  CompetenceCode,
  Question,
  QuestionType,
} from '../types/exam';
import { OPTION_LETTERS } from '../utils/matrixLogic';

interface QuestionBankManagerProps {
  bankQuestions: Question[];
  onAddQuestion: (q: Question) => void;
  onDeleteQuestion: (id: string) => void;
}

export function QuestionBankManager({
  bankQuestions,
  onAddQuestion,
  onDeleteQuestion,
}: QuestionBankManagerProps) {
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | CognitiveLevel>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add form state
  const [lessonId, setLessonId] = useState('b1');
  const [type, setType] = useState<QuestionType>('mc');
  const [level, setLevel] = useState<CognitiveLevel>('B');
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0);
  const [shortAnswer, setShortAnswer] = useState('');
  const [essayAnswer, setEssayAnswer] = useState('');
  const [tfStatements, setTfStatements] = useState<
    { text: string; isTrue: boolean; level: CognitiveLevel }[]
  >([
    { text: '', isTrue: true, level: 'B' },
    { text: '', isTrue: true, level: 'B' },
    { text: '', isTrue: false, level: 'H' },
    { text: '', isTrue: false, level: 'VD' },
  ]);
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return bankQuestions.filter((q) => {
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (levelFilter !== 'all' && q.level !== levelFilter) return false;
      if (qLower && !q.prompt.toLowerCase().includes(qLower)) return false;
      return true;
    });
  }, [bankQuestions, search, topicFilter, typeFilter, levelFilter]);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!prompt.trim()) {
      setFormError('Vui lòng nhập nội dung câu hỏi.');
      return;
    }

    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) return;

    const base: Question = {
      id: `custom_${Date.now()}`,
      grade: '6',
      subject: 'Tin học',
      topicId: lesson.topicId,
      lessonId: lesson.id,
      type,
      level,
      competence: lesson.competence as CompetenceCode,
      prompt: prompt.trim(),
      isCustom: true,
    };

    if (type === 'mc') {
      if (options.some((o) => !o.trim())) {
        setFormError('Vui lòng điền đủ 4 phương án A, B, C, D.');
        return;
      }
      base.options = options.map((o) => o.trim());
      base.correctOptionIndex = correctOptionIndex;
    } else if (type === 'tf') {
      if (tfStatements.some((s) => !s.text.trim())) {
        setFormError('Vui lòng điền đủ 4 phát biểu a, b, c, d.');
        return;
      }
      base.statements = tfStatements.map((s, idx) => ({
        id: (['a', 'b', 'c', 'd'][idx] ?? 'a') as 'a' | 'b' | 'c' | 'd',
        text: s.text.trim(),
        isTrue: s.isTrue,
        level: s.level,
      }));
    } else if (type === 'short') {
      if (!shortAnswer.trim()) {
        setFormError('Vui lòng nhập đáp án ngắn.');
        return;
      }
      base.shortAnswer = shortAnswer.trim();
    } else {
      if (!essayAnswer.trim()) {
        setFormError('Vui lòng nhập hướng dẫn chấm / đáp án mẫu.');
        return;
      }
      base.essayAnswer = essayAnswer.trim();
    }

    onAddQuestion(base);
    setPrompt('');
    setOptions(['', '', '', '']);
    setShortAnswer('');
    setEssayAnswer('');
    setTfStatements([
      { text: '', isTrue: true, level: 'B' },
      { text: '', isTrue: true, level: 'B' },
      { text: '', isTrue: false, level: 'H' },
      { text: '', isTrue: false, level: 'VD' },
    ]);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Kho câu hỏi Tin học 6
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Tổng {bankQuestions.length} câu hỏi · Đang hiển thị {filtered.length} câu · Câu hỏi tự thêm được lưu trực tiếp trên trình duyệt.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAddForm ? 'Đóng biểu mẫu' : 'Thêm câu hỏi mới'}</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-blue-200 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <h3 className="text-sm font-semibold text-slate-900">
            Biên soạn câu hỏi mới
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bài học
              </label>
              <select
                value={lessonId}
                onChange={(e) => setLessonId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs bg-white"
              >
                {LESSONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Loại câu hỏi
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as QuestionType)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="mc">Nhiều lựa chọn (Trắc nghiệm)</option>
                <option value="tf">Đúng - Sai (4 ý)</option>
                <option value="short">Trả lời ngắn</option>
                <option value="essay">Tự luận</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Mức độ nhận thức
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as CognitiveLevel)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="B">Nhận biết (B)</option>
                <option value="H">Thông hiểu (H)</option>
                <option value="VD">Vận dụng (VD)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="new-q-prompt" className="block text-xs font-medium text-slate-700 mb-1">
              Nội dung câu hỏi
            </label>
            <textarea
              id="new-q-prompt"
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Nhập đề bài câu hỏi..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          {type === 'mc' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correct-opt"
                    aria-label={`Đáp án đúng là ${OPTION_LETTERS[idx]}`}
                    checked={correctOptionIndex === idx}
                    onChange={() => setCorrectOptionIndex(idx)}
                  />
                  <span className="text-xs font-bold text-slate-700 w-4">
                    {OPTION_LETTERS[idx]}.
                  </span>
                  <input
                    type="text"
                    value={opt}
                    placeholder={`Phương án ${OPTION_LETTERS[idx]}`}
                    onChange={(e) => {
                      const next = [...options];
                      next[idx] = e.target.value;
                      setOptions(next);
                    }}
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {type === 'tf' && (
            <div className="space-y-2">
              {tfStatements.map((s, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold w-5">
                    {['a', 'b', 'c', 'd'][idx]})
                  </span>
                  <input
                    type="text"
                    value={s.text}
                    placeholder={`Phát biểu ý ${['a', 'b', 'c', 'd'][idx]}`}
                    onChange={(e) => {
                      const next = [...tfStatements];
                      next[idx] = { ...s, text: e.target.value };
                      setTfStatements(next);
                    }}
                    className="flex-1 min-w-[200px] h-9 px-3 rounded-lg border border-slate-300 text-xs"
                  />
                  <select
                    value={s.isTrue ? 'true' : 'false'}
                    onChange={(e) => {
                      const next = [...tfStatements];
                      next[idx] = { ...s, isTrue: e.target.value === 'true' };
                      setTfStatements(next);
                    }}
                    className="h-9 px-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="true">Đúng</option>
                    <option value="false">Sai</option>
                  </select>
                </div>
              ))}
            </div>
          )}

          {type === 'short' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Đáp án ngắn
              </label>
              <input
                type="text"
                value={shortAnswer}
                onChange={(e) => setShortAnswer(e.target.value)}
                placeholder="Ví dụ: CPU"
                className="w-full sm:w-80 h-9 px-3 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          )}

          {type === 'essay' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Đáp án mẫu / Hướng dẫn chấm
              </label>
              <textarea
                rows={3}
                value={essayAnswer}
                onChange={(e) => setEssayAnswer(e.target.value)}
                placeholder="Nhập ý chính và biểu điểm..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          )}

          {formError && (
            <p className="text-xs font-medium text-red-700">{formError}</p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Lưu câu hỏi
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm nội dung câu hỏi..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 text-xs"
          />
        </div>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white"
        >
          <option value="all">Tất cả chủ đề</option>
          {TOPICS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.shortTitle}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | QuestionType)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white"
        >
          <option value="all">Mọi dạng câu</option>
          <option value="mc">Nhiều lựa chọn</option>
          <option value="tf">Đúng - Sai</option>
          <option value="short">Trả lời ngắn</option>
          <option value="essay">Tự luận</option>
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value as 'all' | CognitiveLevel)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white"
        >
          <option value="all">Mọi mức độ</option>
          <option value="B">Nhận biết</option>
          <option value="H">Thông hiểu</option>
          <option value="VD">Vận dụng</option>
        </select>
      </div>

      {/* Question Table */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Không tìm thấy câu hỏi nào khớp bộ lọc.
          </div>
        ) : (
          filtered.map((q) => {
            const lesson = LESSONS.find((l) => l.id === q.lessonId);
            return (
              <div key={q.id} className="p-4 hover:bg-slate-50/70 transition-colors flex items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{lesson?.code ?? q.lessonId}</span>
                    <span aria-hidden="true">·</span>
                    <span>{QUESTION_TYPE_LABELS[q.type]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{LEVEL_LABELS[q.level]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.competence}</span>
                    {q.isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-blue-700 font-medium">Tự thêm</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-slate-900 font-medium leading-snug">{q.prompt}</p>
                  {q.type === 'mc' && q.options && (
                    <div className="text-xs text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 pt-0.5">
                      {q.options.map((opt, idx) => (
                        <span
                          key={idx}
                          className={
                            idx === q.correctOptionIndex
                              ? 'text-emerald-700 font-semibold'
                              : ''
                          }
                        >
                          {OPTION_LETTERS[idx]}. {opt}
                        </span>
                      ))}
                    </div>
                  )}
                  {q.type === 'short' && (
                    <div className="text-xs text-emerald-700 font-semibold">
                      Đáp án: {q.shortAnswer}
                    </div>
                  )}
                </div>

                {q.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteQuestion(q.id)}
                    aria-label={`Xóa câu hỏi ${q.prompt.slice(0, 20)}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

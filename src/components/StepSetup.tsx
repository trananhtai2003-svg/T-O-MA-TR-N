import { ArrowRight, BookOpen, CheckCircle2, Layers } from 'lucide-react';
import { GRADES, LESSONS, SUBJECTS, TOPICS } from '../data/curriculum';
import { ExamConfig, Question } from '../types/exam';

interface StepSetupProps {
  config: ExamConfig;
  bankQuestions: Question[];
  selectedLessonCount: number;
  onChangeConfig: (patch: Partial<ExamConfig>) => void;
  onQuickSelectTopic: (topicId: string) => void;
  onNext: () => void;
}

export function StepSetup({
  config,
  bankQuestions,
  selectedLessonCount,
  onChangeConfig,
  onQuickSelectTopic,
  onNext,
}: StepSetupProps) {
  const isTin6 = config.grade === '6' && config.subject === 'Tin học';
  const totalMatching = bankQuestions.filter(
    (q) => q.grade === config.grade && q.subject === config.subject,
  ).length;
  const mcCount = bankQuestions.filter(
    (q) => q.grade === config.grade && q.subject === config.subject && q.type === 'mc',
  ).length;
  const tfCount = bankQuestions.filter(
    (q) => q.grade === config.grade && q.subject === config.subject && q.type === 'tf',
  ).length;
  const shortCount = bankQuestions.filter(
    (q) => q.grade === config.grade && q.subject === config.subject && q.type === 'short',
  ).length;
  const essayCount = bankQuestions.filter(
    (q) => q.grade === config.grade && q.subject === config.subject && q.type === 'essay',
  ).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 lg:p-6 flex flex-col justify-between">
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Chọn Lớp, Môn và Thông tin Đề thi
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cấu hình thông tin cơ bản trước khi chọn phạm vi kiến thức và lập ma trận theo Công văn 7991.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="exam-grade" className="block text-xs font-medium text-slate-700 mb-1">
                Lớp
              </label>
              <select
                id="exam-grade"
                value={config.grade}
                onChange={(e) => onChangeConfig({ grade: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    Lớp {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="exam-subject" className="block text-xs font-medium text-slate-700 mb-1">
                Môn học
              </label>
              <select
                id="exam-subject"
                value={config.subject}
                onChange={(e) => onChangeConfig({ subject: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              >
                {SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="exam-title" className="block text-xs font-medium text-slate-700 mb-1">
                Tiêu đề đề thi
              </label>
              <input
                id="exam-title"
                type="text"
                value={config.title}
                onChange={(e) => onChangeConfig({ title: e.target.value })}
                placeholder="Ví dụ: ĐỀ KIỂM TRA GIỮA KÌ I"
                className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label htmlFor="exam-duration" className="block text-xs font-medium text-slate-700 mb-1">
                Thời gian làm bài (phút)
              </label>
              <input
                id="exam-duration"
                type="number"
                min={10}
                max={180}
                value={config.durationMinutes}
                onChange={(e) =>
                  onChangeConfig({
                    durationMinutes: Math.max(10, Math.min(180, Number(e.target.value) || 45)),
                  })
                }
                className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label htmlFor="exam-year" className="block text-xs font-medium text-slate-700 mb-1">
                Năm học
              </label>
              <input
                id="exam-year"
                type="text"
                value={config.academicYear}
                onChange={(e) => onChangeConfig({ academicYear: e.target.value })}
                placeholder="2025 - 2026"
                className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label htmlFor="exam-dept" className="block text-xs font-medium text-slate-700 mb-1">
                Đơn vị chủ quản (Sở/Phòng GD&amp;ĐT)
              </label>
              <input
                id="exam-dept"
                type="text"
                value={config.department}
                onChange={(e) => onChangeConfig({ department: e.target.value })}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label htmlFor="exam-school" className="block text-xs font-medium text-slate-700 mb-1">
                Tên trường
              </label>
              <input
                id="exam-school"
                type="text"
                value={config.school}
                onChange={(e) => onChangeConfig({ school: e.target.value })}
                className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          {!isTin6 && (
            <div className="mt-4 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900">
              Ngân hàng có sẵn hiện được biên soạn đầy đủ cho môn <strong>Tin học Lớp 6</strong>. Bạn vẫn có thể thêm câu hỏi riêng trong mục <strong>Kho câu hỏi</strong> cho các môn/lớp khác.
            </div>
          )}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            {selectedLessonCount > 0
              ? `Đang giữ ${selectedLessonCount} bài học đã chọn trong ma trận.`
              : 'Chọn bài học ở bước tiếp theo hoặc bấm nhanh một chủ đề bên phải.'}
          </div>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Tiếp: Tạo Ma Trận</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 lg:p-6 flex flex-col">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Kho câu hỏi sẵn sàng
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {config.subject} Lớp {config.grade} · Chuẩn chương trình GDPT 2018
            </p>
          </div>
          <Layers className="w-5 h-5 text-blue-700 shrink-0" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 mb-4">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="text-[11px] text-slate-500">Tổng câu hỏi</div>
            <div className="text-xl font-semibold text-slate-900 tabular-nums">
              {totalMatching}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="text-[11px] text-slate-500">Nhiều lựa chọn</div>
            <div className="text-xl font-semibold text-blue-700 tabular-nums">
              {mcCount}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="text-[11px] text-slate-500">Đúng - Sai</div>
            <div className="text-xl font-semibold text-amber-700 tabular-nums">
              {tfCount}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="text-[11px] text-slate-500">TL ngắn / Tự luận</div>
            <div className="text-xl font-semibold text-emerald-700 tabular-nums">
              {shortCount} / {essayCount}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="text-xs font-semibold text-slate-500 mb-1.5">
            6 Chủ đề chương trình Tin học 6 (bấm để chọn nhanh &amp; vào Ma trận)
          </div>
          <ul className="divide-y divide-slate-100 border-t border-b border-slate-100">
            {TOPICS.map((topic) => {
              const lessonCount = LESSONS.filter((l) => l.topicId === topic.id).length;
              const qCount = bankQuestions.filter((q) => q.topicId === topic.id).length;
              return (
                <li key={topic.id}>
                  <button
                    type="button"
                    onClick={() => onQuickSelectTopic(topic.id)}
                    className="w-full py-1.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">
                        {topic.shortTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {lessonCount} bài học · {qCount} câu hỏi
                      </div>
                    </div>
                    <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-3.5 flex items-start gap-2 text-[11px] text-slate-600">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            Đầy đủ 4 thành phần hồ sơ kiểm tra định kì theo Công văn 7991: Ma trận, Bản đặc tả, Đề kiểm tra và Hướng dẫn chấm.
          </span>
        </div>
      </aside>
    </div>
  );
}

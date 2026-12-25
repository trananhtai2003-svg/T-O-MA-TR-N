import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  Loader2,
  Replace,
  Shuffle,
} from 'lucide-react';
import {
  ExamConfig,
  ExamVariant,
  MatrixTotals,
  ScoreConfig,
  SelectedQuestions,
} from '../types/exam';
import {
  formatScore,
  generateVariantCodes,
  OPTION_LETTERS,
} from '../utils/matrixLogic';

interface StepExamProps {
  config: ExamConfig;
  selectedQuestions: SelectedQuestions;
  variants: ExamVariant[];
  totals: MatrixTotals;
  scores: ScoreConfig;
  activeVariantCode: string;
  onChangeConfig: (patch: Partial<ExamConfig>) => void;
  onSelectVariant: (code: string) => void;
  onSwapQuestion: (lessonId: string) => void;
  onExportZip: () => Promise<void>;
  onExportLatex: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepExam({
  config,
  selectedQuestions,
  variants,
  totals,
  scores,
  activeVariantCode,
  onChangeConfig,
  onSelectVariant,
  onSwapQuestion,
  onExportZip,
  onExportLatex,
  onBack,
  onNext,
}: StepExamProps) {
  const [exportingZip, setExportingZip] = useState(false);

  const activeVariant = useMemo(
    () =>
      activeVariantCode === 'origin'
        ? null
        : variants.find((v) => v.code === activeVariantCode) ?? null,
    [activeVariantCode, variants],
  );

  const handleZipClick = async () => {
    setExportingZip(true);
    try {
      await onExportZip();
    } finally {
      setExportingZip(false);
    }
  };

  const handleVariantCountChange = (newCount: number) => {
    const clamped = Math.max(1, Math.min(8, newCount || 1));
    const codes = generateVariantCodes(clamped, config.variantCodes);
    onChangeConfig({ variantCount: clamped, variantCodes: codes });
    if (activeVariantCode !== 'origin' && !codes.includes(activeVariantCode)) {
      onSelectVariant('origin');
    }
  };

  const handleCodeChange = (index: number, value: string) => {
    const next = [...config.variantCodes];
    next[index] = value;
    onChangeConfig({ variantCodes: next });
  };

  const mcDisplay = activeVariant
    ? activeVariant.mc.map((q) => ({
        id: q.id,
        lessonId: q.lessonId,
        prompt: q.prompt,
        options: q.displayOptions,
        correctIndex: q.displayCorrectIndex,
      }))
    : selectedQuestions.mc.map((q) => ({
        id: q.id,
        lessonId: q.lessonId,
        prompt: q.prompt,
        options: q.options ?? [],
        correctIndex: q.correctOptionIndex ?? 0,
      }));

  const tfDisplay = activeVariant
    ? activeVariant.tf.map((q) => ({
        id: q.id,
        lessonId: q.lessonId,
        prompt: q.prompt,
        statements: q.displayStatements,
      }))
    : selectedQuestions.tf.map((q) => ({
        id: q.id,
        lessonId: q.lessonId,
        prompt: q.prompt,
        statements: q.statements ?? [],
      }));

  const shortDisplay = activeVariant ? activeVariant.short : selectedQuestions.short;
  const essayDisplay = activeVariant ? activeVariant.essay : selectedQuestions.essay;

  const roman = ['I', 'II', 'III', 'IV'];
  let sectionIdx = 0;

  return (
    <div className="space-y-5">
      {/* Shuffle & Export Configuration Panel */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Cấu hình Trộn Đề &amp; Xuất Word / LaTeX
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chỉnh thông tin đầu trang, số lượng mã đề cần trộn rồi tải trọn bộ đề Word + bảng đáp án dạng ZIP.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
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
              onClick={handleZipClick}
              disabled={exportingZip || totals.totalQuestions === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:bg-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {exportingZip ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{exportingZip ? 'Đang tạo gói ZIP...' : 'Trộn Đề & Tải ZIP (.docx)'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Sở / Phòng GD&amp;ĐT
            </label>
            <input
              type="text"
              value={config.department}
              onChange={(e) => onChangeConfig({ department: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Trường
            </label>
            <input
              type="text"
              value={config.school}
              onChange={(e) => onChangeConfig({ school: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Tiêu đề kì thi
            </label>
            <input
              type="text"
              value={config.title}
              onChange={(e) => onChangeConfig({ title: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Môn &amp; Lớp
            </label>
            <input
              type="text"
              readOnly
              value={`MÔN: ${config.subject.toUpperCase()} - KHỐI ${config.grade}`}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Thời gian làm bài (phút)
            </label>
            <input
              type="number"
              min={10}
              max={180}
              value={config.durationMinutes}
              onChange={(e) =>
                onChangeConfig({ durationMinutes: Math.max(10, Number(e.target.value) || 45) })
              }
              className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs tabular-nums text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Số lượng đề cần trộn (Mã đề)
            </label>
            <input
              type="number"
              min={1}
              max={8}
              value={config.variantCount}
              onChange={(e) => handleVariantCountChange(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs tabular-nums text-slate-900"
            />
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600 mr-1">Chỉnh mã đề:</span>
            {config.variantCodes.slice(0, config.variantCount).map((code, idx) => (
              <input
                key={idx}
                type="text"
                maxLength={6}
                aria-label={`Mã đề thứ ${idx + 1}`}
                value={code}
                onChange={(e) => handleCodeChange(idx, e.target.value)}
                className="w-16 h-8 px-2 text-center rounded-md border border-slate-300 text-xs font-mono font-semibold text-slate-800"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => onChangeConfig({ showAnswersInPreview: !config.showAnswersInPreview })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {config.showAnswersInPreview ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Ẩn đáp án trên đề</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Hiện đáp án (*A) để rà soát</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Variant Preview Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 inline-flex items-center gap-1.5 mr-1">
          <Shuffle className="w-3.5 h-3.5" />
          Xem trước:
        </span>
        <button
          type="button"
          onClick={() => onSelectVariant('origin')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeVariantCode === 'origin'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Đề gốc
        </button>
        {variants.map((v) => (
          <button
            key={v.code}
            type="button"
            onClick={() => onSelectVariant(v.code)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeVariantCode === v.code
                ? 'bg-blue-700 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Mã đề {v.code}
          </button>
        ))}
      </div>

      {/* Authentic Exam Paper Preview */}
      <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 lg:p-12 exam-paper max-w-4xl mx-auto">
        <header className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-center pb-5 mb-6 border-b border-slate-300">
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-700">
              {config.department}
            </div>
            <div className="text-sm font-bold uppercase text-slate-900 mt-0.5">
              {config.school}
            </div>
          </div>
          <div>
            <div className="text-sm font-bold uppercase text-slate-900">
              {config.title}
            </div>
            <div className="text-xs font-semibold uppercase text-slate-800 mt-0.5">
              MÔN: {config.subject.toUpperCase()} — LỚP {config.grade}
            </div>
            <div className="text-xs italic text-slate-600 mt-0.5">
              Thời gian làm bài: {config.durationMinutes} phút
            </div>
          </div>
        </header>

        {activeVariant && (
          <div className="flex justify-end mb-4">
            <span className="inline-block border border-slate-900 px-3 py-1 text-xs font-bold font-mono tracking-wider">
              MÃ ĐỀ: {activeVariant.code}
            </span>
          </div>
        )}

        <div className="space-y-7 text-[15px] leading-relaxed">
          {/* Part I: MC */}
          {mcDisplay.length > 0 && (() => {
            const label = roman[sectionIdx++];
            return (
              <section>
                <p className="font-bold mb-3">
                  PHẦN {label} ({formatScore(totals.byTypeScore.mc)} điểm). Câu trắc nghiệm nhiều phương án lựa chọn.{' '}
                  <span className="font-normal italic">
                    Thí sinh trả lời từ câu 1 đến câu {mcDisplay.length}. Mỗi câu hỏi thí sinh chỉ chọn một phương án ({scores.mcPerQuestion} điểm/câu).
                  </span>
                </p>
                <div className="space-y-4">
                  {mcDisplay.map((q, idx) => (
                    <div key={`${q.id}-${idx}`} className="group">
                      <div className="flex items-start justify-between gap-3">
                        <p>
                          <strong>Câu {idx + 1}:</strong> {q.prompt}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSwapQuestion(q.lessonId)}
                          title="Đổi câu hỏi khác cùng bài học"
                          className="no-print opacity-0 group-hover:opacity-100 focus:opacity-100 inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-[11px] font-sans text-slate-600 hover:text-blue-700 hover:border-blue-200 shrink-0 transition-opacity cursor-pointer"
                        >
                          <Replace className="w-3 h-3" />
                          <span>Đổi câu</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pl-4 mt-1.5">
                        {q.options.map((opt, oIdx) => {
                          const isCorrect = config.showAnswersInPreview && q.correctIndex === oIdx;
                          return (
                            <p
                              key={oIdx}
                              className={
                                isCorrect ? 'font-semibold text-blue-800 bg-blue-50/70 rounded px-1 -mx-1' : ''
                              }
                            >
                              <strong>
                                {isCorrect ? '*' : ''}
                                {OPTION_LETTERS[oIdx]}.
                              </strong>{' '}
                              {opt}
                            </p>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Part II: TF */}
          {tfDisplay.length > 0 && (() => {
            const label = roman[sectionIdx++];
            return (
              <section>
                <p className="font-bold mb-3">
                  PHẦN {label} ({formatScore(totals.byTypeScore.tf)} điểm). Câu trắc nghiệm đúng sai.{' '}
                  <span className="font-normal italic">
                    Thí sinh trả lời từ câu 1 đến câu {tfDisplay.length}. Trong mỗi ý a), b), c), d) thí sinh chọn Đúng hoặc Sai (tối đa {scores.tfPerQuestion} điểm/câu).
                  </span>
                </p>
                <div className="space-y-4">
                  {tfDisplay.map((q, idx) => (
                    <div key={`${q.id}-${idx}`} className="group">
                      <div className="flex items-start justify-between gap-3">
                        <p>
                          <strong>Câu {idx + 1}:</strong> {q.prompt}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSwapQuestion(q.lessonId)}
                          className="no-print opacity-0 group-hover:opacity-100 focus:opacity-100 inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-[11px] font-sans text-slate-600 hover:text-blue-700 hover:border-blue-200 shrink-0 transition-opacity cursor-pointer"
                        >
                          <Replace className="w-3 h-3" />
                          <span>Đổi câu</span>
                        </button>
                      </div>
                      <ul className="pl-4 mt-1.5 space-y-1">
                        {q.statements.map((stmt) => (
                          <li key={stmt.id}>
                            <strong>{stmt.id})</strong> {stmt.text}{' '}
                            {config.showAnswersInPreview && (
                              <span
                                className={`font-sans text-xs font-semibold ml-1 ${
                                  stmt.isTrue ? 'text-emerald-700' : 'text-red-700'
                                }`}
                              >
                                [{stmt.isTrue ? 'Đúng' : 'Sai'}]
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Part III: Short answer */}
          {shortDisplay.length > 0 && (() => {
            const label = roman[sectionIdx++];
            return (
              <section>
                <p className="font-bold mb-3">
                  PHẦN {label} ({formatScore(totals.byTypeScore.short)} điểm). Câu trắc nghiệm trả lời ngắn.{' '}
                  <span className="font-normal italic">
                    Mỗi câu trả lời đúng được {scores.shortPerQuestion} điểm.
                  </span>
                </p>
                <div className="space-y-3">
                  {shortDisplay.map((q, idx) => (
                    <div key={q.id}>
                      <p>
                        <strong>Câu {idx + 1}:</strong> {q.prompt}
                      </p>
                      {config.showAnswersInPreview && (
                        <p className="pl-4 text-sm font-sans text-blue-800 mt-0.5">
                          Đáp án: <strong>{q.shortAnswer}</strong>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Part IV: Essay */}
          {essayDisplay.length > 0 && (() => {
            const label = roman[sectionIdx++];
            return (
              <section>
                <p className="font-bold mb-3">
                  PHẦN {label} ({formatScore(totals.byTypeScore.essay)} điểm). Tự luận.
                </p>
                <div className="space-y-4">
                  {essayDisplay.map((q, idx) => (
                    <div key={q.id} className="group">
                      <div className="flex items-start justify-between gap-3">
                        <p>
                          <strong>
                            Câu {idx + 1} ({formatScore(totals.essayUnitScore)} điểm):
                          </strong>{' '}
                          {q.prompt}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSwapQuestion(q.lessonId)}
                          className="no-print opacity-0 group-hover:opacity-100 focus:opacity-100 inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-[11px] font-sans text-slate-600 hover:text-blue-700 hover:border-blue-200 shrink-0 transition-opacity cursor-pointer"
                        >
                          <Replace className="w-3 h-3" />
                          <span>Đổi câu</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })()}

          <div className="text-center pt-6 font-bold tracking-widest text-sm text-slate-700">
            ————— HẾT —————
          </div>
        </div>
      </article>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Đặc Tả</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
        >
          <span>Tiếp: Xem Đáp Án</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

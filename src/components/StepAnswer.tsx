import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  ExamVariant,
  MatrixTotals,
  ScoreConfig,
  SelectedQuestions,
} from '../types/exam';
import { formatScore, OPTION_LETTERS } from '../utils/matrixLogic';

interface StepAnswerProps {
  selectedQuestions: SelectedQuestions;
  variants: ExamVariant[];
  totals: MatrixTotals;
  scores: ScoreConfig;
  activeVariantCode: string;
  onSelectVariant: (code: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepAnswer({
  selectedQuestions,
  variants,
  totals,
  scores,
  activeVariantCode,
  onSelectVariant,
  onBack,
  onNext,
}: StepAnswerProps) {
  const activeVariant =
    activeVariantCode === 'origin'
      ? null
      : variants.find((v) => v.code === activeVariantCode) ?? null;

  const mcKeys = activeVariant
    ? activeVariant.mc.map((q) => OPTION_LETTERS[q.displayCorrectIndex])
    : selectedQuestions.mc.map((q) => OPTION_LETTERS[q.correctOptionIndex ?? 0]);

  const tfKeys = activeVariant
    ? activeVariant.tf.map((q) => ({
        id: q.id,
        seq: q.displayStatements.map((s) => (s.isTrue ? 'Đ' : 'S')).join(''),
        details: q.displayStatements.map((s) => `${s.id}:${s.isTrue ? 'Đúng' : 'Sai'}`),
      }))
    : selectedQuestions.tf.map((q) => ({
        id: q.id,
        seq: (q.statements ?? []).map((s) => (s.isTrue ? 'Đ' : 'S')).join(''),
        details: (q.statements ?? []).map((s) => `${s.id}:${s.isTrue ? 'Đúng' : 'Sai'}`),
      }));

  const shortItems = activeVariant ? activeVariant.short : selectedQuestions.short;
  const essayItems = activeVariant ? activeVariant.essay : selectedQuestions.essay;

  return (
    <div className="space-y-5">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-blue-700" />
            <h2 className="text-base font-semibold text-slate-900">
              Đáp án &amp; Hướng dẫn chấm
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectVariant('origin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeVariantCode === 'origin'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Đề gốc
            </button>
            {variants.map((v) => (
              <button
                key={v.code}
                type="button"
                onClick={() => onSelectVariant(v.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                  activeVariantCode === v.code
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Mã đề {v.code}
              </button>
            ))}
          </div>
        </div>

        <div className="exam-paper max-w-4xl mx-auto space-y-7">
          <div className="text-center">
            <h3 className="text-lg font-bold text-blue-900 uppercase tracking-wide">
              ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM
              {activeVariant ? ` — MÃ ĐỀ ${activeVariant.code}` : ' — ĐỀ GỐC'}
            </h3>
          </div>

          {/* Part I MC Table */}
          {mcKeys.length > 0 && (
            <div>
              <p className="font-bold text-[15px] mb-2.5">
                1. Phần trắc nghiệm nhiều lựa chọn. Mỗi câu đúng được {scores.mcPerQuestion} điểm.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm font-sans">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-slate-800 px-3 py-2 w-24 text-center font-semibold">
                        Câu
                      </th>
                      {mcKeys.map((_, idx) => (
                        <th
                          key={idx}
                          className="border border-slate-800 px-2 py-2 text-center font-semibold tabular-nums min-w-[40px]"
                        >
                          {idx + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-800 px-3 py-2 text-center font-semibold bg-slate-50">
                        Đáp án
                      </td>
                      {mcKeys.map((key, idx) => (
                        <td
                          key={idx}
                          className="border border-slate-800 px-2 py-2 text-center font-bold text-blue-800"
                        >
                          {key}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Part II TF Rubric */}
          {tfKeys.length > 0 && (
            <div>
              <p className="font-bold text-[15px] mb-2">
                2. Phần Đúng - Sai. Mỗi câu đúng trọn vẹn được {scores.tfPerQuestion} điểm{' '}
                <span className="font-normal">
                  (đúng 1 ý: 0,1đ · 2 ý: 0,25đ · 3 ý: 0,5đ · 4 ý: {formatScore(scores.tfPerQuestion)}đ).
                </span>
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm font-sans">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-slate-800 px-3 py-2 w-24 text-center font-semibold">
                        Câu
                      </th>
                      <th className="border border-slate-800 px-3 py-2 w-28 text-center font-semibold">
                        Chuỗi Đ/S
                      </th>
                      <th className="border border-slate-800 px-3 py-2 text-left font-semibold">
                        Chi tiết từng ý a, b, c, d
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tfKeys.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="border border-slate-800 px-3 py-2 text-center font-semibold tabular-nums">
                          Câu {idx + 1}
                        </td>
                        <td className="border border-slate-800 px-3 py-2 text-center font-mono font-bold text-blue-800 tracking-widest">
                          {item.seq}
                        </td>
                        <td className="border border-slate-800 px-3 py-2 text-slate-800">
                          {item.details.join('  ·  ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Part III Short answer */}
          {shortItems.length > 0 && (
            <div>
              <p className="font-bold text-[15px] mb-2">
                3. Phần trả lời ngắn. Mỗi câu đúng được {scores.shortPerQuestion} điểm.
              </p>
              <table className="w-full border-collapse text-sm font-sans">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-800 px-3 py-2 w-24 text-center font-semibold">
                      Câu
                    </th>
                    <th className="border border-slate-800 px-3 py-2 text-left font-semibold">
                      Đáp án
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shortItems.map((q, idx) => (
                    <tr key={q.id}>
                      <td className="border border-slate-800 px-3 py-2 text-center font-semibold tabular-nums">
                        Câu {idx + 1}
                      </td>
                      <td className="border border-slate-800 px-3 py-2 font-semibold text-blue-800">
                        {q.shortAnswer}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Part IV Essay Rubric */}
          {essayItems.length > 0 && (
            <div>
              <p className="font-bold text-[15px] mb-2">4. Phần tự luận.</p>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 font-sans">
                    <th className="border border-slate-800 px-3 py-2 w-24 text-center font-semibold">
                      Phần / Câu
                    </th>
                    <th className="border border-slate-800 px-3 py-2 text-left font-semibold">
                      Nội dung đáp án
                    </th>
                    <th className="border border-slate-800 px-3 py-2 w-20 text-center font-semibold">
                      Điểm
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {essayItems.map((q, idx) => (
                    <tr key={q.id} className="align-top">
                      <td className="border border-slate-800 px-3 py-3 text-center font-semibold font-sans tabular-nums">
                        Câu {idx + 1}
                      </td>
                      <td className="border border-slate-800 px-3 py-3 whitespace-pre-line leading-relaxed text-slate-900">
                        {q.essayAnswer}
                      </td>
                      <td className="border border-slate-800 px-3 py-3 text-center font-bold font-sans tabular-nums">
                        {formatScore(totals.essayUnitScore)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Tạo Đề</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
        >
          <span>Tiếp: Kết Quả &amp; Xuất Bản</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

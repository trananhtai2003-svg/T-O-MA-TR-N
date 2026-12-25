import { FolderOpen, Trash2 } from 'lucide-react';
import { SavedExamRecord } from '../types/exam';
import { formatScore } from '../utils/matrixLogic';

interface SavedExamsViewProps {
  savedExams: SavedExamRecord[];
  onLoadExam: (record: SavedExamRecord) => void;
  onDeleteExam: (id: string) => void;
  onStartNew: () => void;
}

export function SavedExamsView({
  savedExams,
  onLoadExam,
  onDeleteExam,
  onStartNew,
}: SavedExamsViewProps) {
  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Đề đã lưu</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {savedExams.length} bản đề đã lưu trên trình duyệt. Có thể mở lại để chỉnh sửa ma trận hoặc xuất Word.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNew}
          className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer"
        >
          Tạo đề mới
        </button>
      </div>

      {savedExams.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700">Chưa có đề kiểm tra nào được lưu.</p>
          <p className="text-xs text-slate-500">
            Sau khi hoàn thiện bước 6 (Kết quả), bấm nút &ldquo;Lưu đề&rdquo; để lưu trữ hồ sơ đề thi tại đây.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {savedExams.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900">
                  {item.config.title}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <span>
                    {item.config.subject} Lớp {item.config.grade}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.config.durationMinutes} phút</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.totalQuestions} câu hỏi</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatScore(item.totalScore)} điểm</span>
                  <span aria-hidden="true">·</span>
                  <span>Lưu lúc {new Date(item.savedAt).toLocaleString('vi-VN')}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLoadExam(item)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Mở lại</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteExam(item.id)}
                  aria-label={`Xóa đề ${item.config.title}`}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

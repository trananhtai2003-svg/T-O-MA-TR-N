import { X } from 'lucide-react';

interface GuideModalProps {
  onClose: () => void;
}

export function GuideModal({ onClose }: GuideModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Hướng dẫn sử dụng theo Công văn 7991"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
          <h3 className="text-base font-semibold text-slate-900">
            Hướng dẫn tạo đề kiểm tra theo Công văn 7991
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm text-slate-700 leading-relaxed">
          <ol className="space-y-3 list-decimal pl-5">
            <li>
              <strong>Chọn Lớp &amp; Môn:</strong> Thiết lập thông tin đơn vị, trường, tiêu đề kì thi và thời gian làm bài. Mặc định sẵn ngân hàng <strong>Tin học 6</strong> đầy đủ 6 chủ đề.
            </li>
            <li>
              <strong>Lập Ma trận đề:</strong> Bấm dấu <strong>+</strong> ở cột <em>Phạm vi kiến thức</em> để đưa chủ đề hoặc từng bài học vào bảng. Nhập số câu cần lấy rồi bấm <strong>Tự động dàn câu</strong> hoặc chỉnh tay từng ô. Đảm bảo tổng điểm đạt <strong>10.00đ</strong>.
            </li>
            <li>
              <strong>Rà soát Bản đặc tả:</strong> Kiểm tra mô tả Yêu cầu cần đạt (YCCĐ) và vị trí câu hỏi tương ứng. Có thể bật/tắt mã năng lực (NLa–NLd) và bấm <strong>Chọn câu khác</strong> để đổi câu theo ý muốn.
            </li>
            <li>
              <strong>Tạo đề &amp; Trộn mã đề:</strong> Chọn số lượng mã đề cần trộn (001, 002, 003, 004...). Hệ thống tự động xáo trộn thứ tự câu hỏi và đảo đáp án A/B/C/D cùng ý Đúng/Sai a–d chính xác, sau đó tải trọn bộ file Word + bảng đáp án CSV trong một gói <strong>.zip</strong>.
            </li>
            <li>
              <strong>Đáp án &amp; Kết quả:</strong> Xem bảng đáp án theo từng mã đề, in trực tiếp ra PDF, hoặc xuất trọn bộ hồ sơ Ma trận + Đặc tả + Đề + Đáp án sang file <strong>Word (.docx)</strong> hoặc <strong>LaTeX (.tex)</strong>.
            </li>
          </ol>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5">
            <div className="font-semibold text-slate-900">
              Quy tắc chấm điểm câu Đúng - Sai theo chuẩn Công văn 7991:
            </div>
            <div>- Học sinh chỉ lựa chọn chính xác 01 ý trong 1 câu hỏi được <strong>0,10 điểm</strong>.</div>
            <div>- Học sinh chỉ lựa chọn chính xác 02 ý trong 1 câu hỏi được <strong>0,25 điểm</strong>.</div>
            <div>- Học sinh chỉ lựa chọn chính xác 03 ý trong 1 câu hỏi được <strong>0,50 điểm</strong>.</div>
            <div>- Học sinh lựa chọn chính xác cả 04 ý trong 1 câu hỏi được <strong>1,00 điểm</strong>.</div>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 flex justify-end bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}

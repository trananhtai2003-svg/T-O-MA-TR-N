import {
  PlanRow,
  PlanSummary,
  PpctPeriodRow,
  SemesterCode,
  TeachingPlanMeta,
} from '../types/plan';

export const TEACHING_PLAN_STORAGE_KEY = 'qbank_7991_teaching_plan_v1';

export const DEFAULT_PLAN_META: TeachingPlanMeta = {
  department: 'SỞ GIÁO DỤC VÀ ĐÀO TẠO',
  school: 'TRƯỜNG THCS NGUYỄN DU',
  team: 'Tổ Toán - Tin',
  teacher: 'Nguyễn Văn An',
  subject: 'Tin học',
  grade: '6',
  textbook: 'Kết nối tri thức',
  academicYear: '2025 - 2026',
  totalWeeks: 35,
  showNls: true,
  showAi: true,
};

/**
 * Default 35-week / 35-period Grade 6 Informatics Teaching Plan
 * aligned with CV 5512/BGDĐT-GDTrH (Appendix 1 & Appendix 3),
 * Thông tư 02/2025 (NLS) and Quyết định 2422 (AI education).
 */
export function buildDefaultPlanRows(): PlanRow[] {
  return [
    // ==================== HỌC KÌ I (18 tuần / 18 tiết) ====================
    {
      id: 'pl_b1',
      topicId: 'cd1',
      lessonId: 'b1',
      semester: 'HK1',
      kind: 'lesson',
      title: 'Bài 1. Thông tin và dữ liệu',
      periods: 2,
      startWeek: 1,
      endWeek: 2,
      yccd: 'Phân biệt thông tin, dữ liệu và vật mang tin; nêu được ví dụ về tầm quan trọng của thông tin.',
      equipment: 'Máy chiếu, tranh ảnh vật mang tin, phiếu học tập',
      location: 'Phòng học',
      nlsCode: '1.1.TC1a — Nhận diện nguồn dữ liệu số cơ bản',
      aiNote: 'Làm quen khái niệm dữ liệu đầu vào cho hệ thống thông minh',
    },
    {
      id: 'pl_b2',
      topicId: 'cd1',
      lessonId: 'b2',
      semester: 'HK1',
      kind: 'lesson',
      title: 'Bài 2. Xử lý thông tin',
      periods: 2,
      startWeek: 3,
      endWeek: 4,
      yccd: 'Nêu được 4 hoạt động xử lí thông tin của con người và bộ phận tương ứng trong máy tính.',
      equipment: 'Máy chiếu, mô hình/tranh cấu trúc máy tính',
      location: 'Phòng học',
      nlsCode: '1.2.TC1a — Hiểu quy trình xử lí thông tin số',
      aiNote: 'So sánh cách máy tính xử lí dữ liệu và suy luận đơn giản',
    },
    {
      id: 'pl_b3',
      topicId: 'cd1',
      lessonId: 'b3',
      semester: 'HK1',
      kind: 'lesson',
      title: 'Bài 3. Thông tin trong máy tính',
      periods: 2,
      startWeek: 5,
      endWeek: 6,
      yccd: 'Hiểu bit, byte và các đơn vị đo dung lượng (KB, MB, GB); quy đổi và ước lượng dung lượng tệp.',
      equipment: 'Máy chiếu, thẻ nhớ/USB minh họa, bảng quy đổi',
      location: 'Phòng học',
      nlsCode: '1.3.TC1a — Ước lượng dung lượng lưu trữ dữ liệu',
      aiNote: '',
    },
    {
      id: 'pl_b4',
      topicId: 'cd2',
      lessonId: 'b4',
      semester: 'HK1',
      kind: 'lesson',
      title: 'Bài 4. Mạng máy tính',
      periods: 2,
      startWeek: 7,
      endWeek: 8,
      yccd: 'Kể tên thành phần mạng máy tính; phân biệt mạng có dây và mạng không dây.',
      equipment: 'Dây cáp mạng, bộ phát Wi-Fi/Switch minh họa, máy chiếu',
      location: 'Phòng máy Tin học',
      nlsCode: '2.1.TC1a — Nhận diện kết nối và chia sẻ qua mạng',
      aiNote: '',
    },
    {
      id: 'pl_rev_gk1',
      topicId: 'cd1',
      semester: 'HK1',
      kind: 'review',
      title: 'Ôn tập giữa học kì I',
      periods: 1,
      startWeek: 9,
      endWeek: 9,
      yccd: 'Hệ thống hóa kiến thức Chủ đề 1 và Bài 4 Chủ đề 2; luyện tập câu hỏi trắc nghiệm và tự luận.',
      equipment: 'Đề cương ôn tập, máy chiếu',
      location: 'Phòng học',
      nlsCode: '',
      aiNote: '',
    },
    {
      id: 'pl_exam_gk1',
      semester: 'HK1',
      kind: 'exam',
      title: 'Kiểm tra giữa học kì I',
      periods: 1,
      startWeek: 10,
      endWeek: 10,
      yccd: 'Đánh giá kiến thức, kĩ năng theo ma trận và bản đặc tả Công văn 7991 (Chủ đề 1 & Bài 4).',
      equipment: 'Đề kiểm tra in sẵn (nhiều mã đề)',
      location: 'Phòng học',
      nlsCode: '',
      aiNote: '',
    },
    {
      id: 'pl_b5',
      topicId: 'cd2',
      lessonId: 'b5',
      semester: 'HK1',
      kind: 'lesson',
      title: 'Bài 5. Internet',
      periods: 1,
      startWeek: 11,
      endWeek: 11,
      yccd: 'Nêu đặc điểm và lợi ích của Internet; phân biệt Internet với mạng nội bộ (LAN).',
      equipment: 'Máy chiếu, máy tính có kết nối Internet',
      location: 'Phòng máy Tin học',
      nlsCode: '2.2.TC1a — Khai thác dịch vụ Internet học tập',
      aiNote: 'Nhận biết các dịch vụ trực tuyến ứng dụng AI quen thuộc',
    },
    {
      id: 'pl_b6',
      topicId: 'cd3',
      lessonId: 'b6',
      semester: 'HK1',
      kind: 'lesson',
      title: 'Bài 6. Mạng thông tin toàn cầu',
      periods: 2,
      startWeek: 12,
      endWeek: 13,
      yccd: 'Phân biệt trang web, website, trình duyệt và siêu liên kết; sử dụng trình duyệt truy cập website học tập.',
      equipment: 'Máy tính thực hành có cài trình duyệt web',
      location: 'Phòng máy Tin học',
      nlsCode: '1.1.TC1b — Điều hướng và đánh giá nguồn web',
      aiNote: '',
    },
    {
      id: 'pl_b7',
      topicId: 'cd3',
      lessonId: 'b7',
      semester: 'HK1',
      kind: 'lesson',
      title: 'Bài 7. Tìm kiếm thông tin trên Internet',
      periods: 2,
      startWeek: 14,
      endWeek: 15,
      yccd: 'Xác định từ khóa phù hợp, sử dụng máy tìm kiếm hiệu quả và chọn lọc thông tin tin cậy.',
      equipment: 'Máy tính thực hành có kết nối Internet',
      location: 'Phòng máy Tin học',
      nlsCode: '1.2.TC1b — Lọc, kiểm chứng thông tin trực tuyến',
      aiNote: 'So sánh cách đặt từ khóa tìm kiếm và đặt câu hỏi (prompt) ngắn gọn',
    },
    {
      id: 'pl_b8',
      topicId: 'cd3',
      lessonId: 'b8',
      semester: 'HK1',
      kind: 'lesson',
      title: 'Bài 8. Thư điện tử',
      periods: 1,
      startWeek: 16,
      endWeek: 16,
      yccd: 'Nhận biết cấu trúc địa chỉ email; biết soạn, gửi, đính kèm tệp và phân biệt To/Cc/Bcc.',
      equipment: 'Máy tính thực hành, tài khoản email mẫu',
      location: 'Phòng máy Tin học',
      nlsCode: '2.3.TC1a — Giao tiếp lịch sự qua thư điện tử',
      aiNote: '',
    },
    {
      id: 'pl_rev_ck1',
      topicId: 'cd3',
      semester: 'HK1',
      kind: 'review',
      title: 'Ôn tập cuối học kì I',
      periods: 1,
      startWeek: 17,
      endWeek: 17,
      yccd: 'Tổng hợp kiến thức trọng tâm học kì I (Chủ đề 1, 2, 3); luyện tập câu hỏi Đúng - Sai và tự luận.',
      equipment: 'Đề cương ôn tập, máy chiếu',
      location: 'Phòng học',
      nlsCode: '',
      aiNote: '',
    },
    {
      id: 'pl_exam_ck1',
      semester: 'HK1',
      kind: 'exam',
      title: 'Kiểm tra cuối học kì I',
      periods: 1,
      startWeek: 18,
      endWeek: 18,
      yccd: 'Đánh giá tổng hợp kết quả học tập học kì I theo chuẩn Công văn 7991.',
      equipment: 'Đề kiểm tra in sẵn (nhiều mã đề)',
      location: 'Phòng học',
      nlsCode: '',
      aiNote: '',
    },

    // ==================== HỌC KÌ II (17 tuần / 17 tiết) ====================
    {
      id: 'pl_b9',
      topicId: 'cd4',
      lessonId: 'b9',
      semester: 'HK2',
      kind: 'lesson',
      title: 'Bài 9. An toàn thông tin trên Internet',
      periods: 2,
      startWeek: 19,
      endWeek: 20,
      yccd: 'Nhận diện rủi ro mạng, tạo mật khẩu mạnh và thực hiện quy tắc bảo vệ thông tin cá nhân.',
      equipment: 'Máy chiếu, video tình huống an toàn mạng, phiếu bài tập',
      location: 'Phòng học',
      nlsCode: '4.1.TC1a — Bảo mật tài khoản và thông tin cá nhân',
      aiNote: 'Nhận diện tin giả, hình ảnh/âm thanh giả mạo tạo bởi AI',
    },
    {
      id: 'pl_b10',
      topicId: 'cd5',
      lessonId: 'b10',
      semester: 'HK2',
      kind: 'lesson',
      title: 'Bài 10. Sơ đồ tư duy',
      periods: 2,
      startWeek: 21,
      endWeek: 22,
      yccd: 'Thiết kế sơ đồ tư duy mạch lạc bằng từ khóa, nhánh chính/phụ trên giấy và phần mềm.',
      equipment: 'Giấy A3, bút màu, máy tính cài phần mềm sơ đồ tư duy',
      location: 'Phòng máy Tin học',
      nlsCode: '3.1.TC1a — Tạo sản phẩm số trực quan trình bày ý tưởng',
      aiNote: '',
    },
    {
      id: 'pl_b11',
      topicId: 'cd5',
      lessonId: 'b11',
      semester: 'HK2',
      kind: 'lesson',
      title: 'Bài 11. Định dạng văn bản',
      periods: 2,
      startWeek: 23,
      endWeek: 24,
      yccd: 'Thực hiện định dạng kí tự, đoạn văn bản và thiết lập trang in cơ bản.',
      equipment: 'Máy tính thực hành cài phần mềm soạn thảo (Word/Writer)',
      location: 'Phòng máy Tin học',
      nlsCode: '3.1.TC1b — Biên tập và định dạng tài liệu số',
      aiNote: '',
    },
    {
      id: 'pl_rev_gk2',
      topicId: 'cd5',
      semester: 'HK2',
      kind: 'review',
      title: 'Ôn tập giữa học kì II',
      periods: 1,
      startWeek: 25,
      endWeek: 25,
      yccd: 'Ôn tập Chủ đề 4 và các bài 10, 11 Chủ đề 5; thực hành định dạng văn bản.',
      equipment: 'Đề cương ôn tập, máy chiếu',
      location: 'Phòng máy Tin học',
      nlsCode: '',
      aiNote: '',
    },
    {
      id: 'pl_exam_gk2',
      semester: 'HK2',
      kind: 'exam',
      title: 'Kiểm tra giữa học kì II',
      periods: 1,
      startWeek: 26,
      endWeek: 26,
      yccd: 'Đánh giá giữa kì II theo chuẩn ma trận và bản đặc tả Công văn 7991.',
      equipment: 'Đề kiểm tra in sẵn (nhiều mã đề)',
      location: 'Phòng học',
      nlsCode: '',
      aiNote: '',
    },
    {
      id: 'pl_b12',
      topicId: 'cd5',
      lessonId: 'b12',
      semester: 'HK2',
      kind: 'lesson',
      title: 'Bài 12. Trình bày thông tin ở dạng bảng',
      periods: 2,
      startWeek: 27,
      endWeek: 28,
      yccd: 'Tạo bảng, chèn/xóa dòng cột, gộp tách ô và trình bày thông tin khoa học dạng bảng.',
      equipment: 'Máy tính thực hành cài phần mềm soạn thảo',
      location: 'Phòng máy Tin học',
      nlsCode: '3.2.TC1a — Tổ chức dữ liệu học tập dạng bảng',
      aiNote: '',
    },
    {
      id: 'pl_b13',
      topicId: 'cd5',
      lessonId: 'b13',
      semester: 'HK2',
      kind: 'lesson',
      title: 'Bài 13. Thực hành: Tìm kiếm và thay thế',
      periods: 1,
      startWeek: 29,
      endWeek: 29,
      yccd: 'Sử dụng thành thạo công cụ Find & Replace (Ctrl+F, Ctrl+H) để biên tập văn bản dài.',
      equipment: 'Máy tính thực hành, tệp văn bản mẫu',
      location: 'Phòng máy Tin học',
      nlsCode: '3.2.TC1b — Biên tập nhanh nội dung văn bản số',
      aiNote: '',
    },
    {
      id: 'pl_b15',
      topicId: 'cd6',
      lessonId: 'b15',
      semester: 'HK2',
      kind: 'lesson',
      title: 'Bài 15. Thuật toán',
      periods: 2,
      startWeek: 30,
      endWeek: 31,
      yccd: 'Xác định Input/Output; mô tả thuật toán bằng liệt kê các bước và sơ đồ khối.',
      equipment: 'Máy chiếu, bảng kí hiệu sơ đồ khối',
      location: 'Phòng học',
      nlsCode: '5.1.TC1a — Tư duy giải quyết vấn đề từng bước',
      aiNote: 'Liên hệ thuật toán với cách máy tính học và ra quyết định',
    },
    {
      id: 'pl_b16',
      topicId: 'cd6',
      lessonId: 'b16',
      semester: 'HK2',
      kind: 'lesson',
      title: 'Bài 16. Các cấu trúc điều khiển',
      periods: 1,
      startWeek: 32,
      endWeek: 32,
      yccd: 'Phân biệt và vận dụng 3 cấu trúc điều khiển: tuần tự, rẽ nhánh và lặp.',
      equipment: 'Máy chiếu, phiếu bài tập tình huống',
      location: 'Phòng học',
      nlsCode: '5.1.TC1b — Mô hình hóa điều kiện và lặp',
      aiNote: '',
    },
    {
      id: 'pl_b17',
      topicId: 'cd6',
      lessonId: 'b17',
      semester: 'HK2',
      kind: 'lesson',
      title: 'Bài 17. Chương trình máy tính',
      periods: 1,
      startWeek: 33,
      endWeek: 33,
      yccd: 'Hiểu mối liên hệ giữa thuật toán và chương trình; chạy chuỗi lệnh trực quan đơn giản (Scratch).',
      equipment: 'Máy tính thực hành cài Scratch',
      location: 'Phòng máy Tin học',
      nlsCode: '3.4.TC1a — Bước đầu lắp ghép chương trình trực quan',
      aiNote: 'Trải nghiệm trò chơi logic đơn giản mô phỏng trí tuệ nhân tạo',
    },
    {
      id: 'pl_rev_ck2',
      topicId: 'cd6',
      semester: 'HK2',
      kind: 'review',
      title: 'Ôn tập cuối học kì II',
      periods: 1,
      startWeek: 34,
      endWeek: 34,
      yccd: 'Tổng kết kiến thức học kì II (Chủ đề 4, 5, 6); chữa bài tập thuật toán và bảng biểu.',
      equipment: 'Đề cương ôn tập, máy chiếu',
      location: 'Phòng học',
      nlsCode: '',
      aiNote: '',
    },
    {
      id: 'pl_exam_ck2',
      semester: 'HK2',
      kind: 'exam',
      title: 'Kiểm tra cuối học kì II',
      periods: 1,
      startWeek: 35,
      endWeek: 35,
      yccd: 'Đánh giá tổng hợp kết quả học tập học kì II theo chuẩn Công văn 7991.',
      equipment: 'Đề kiểm tra in sẵn (nhiều mã đề)',
      location: 'Phòng học',
      nlsCode: '',
      aiNote: '',
    },
  ];
}

/**
 * Automatically expands Appendix 1 rows into period-by-period PPCT rows (Appendix 3)
 * guaranteeing 100% synchronization between lesson names, periods, and weeks.
 */
export function deriveAppendix3FromAppendix1(rows: PlanRow[]): PpctPeriodRow[] {
  const output: PpctPeriodRow[] = [];
  let periodCounter = 1;

  for (const row of rows) {
    const count = Math.max(1, Math.floor(row.periods || 1));
    const span = Math.max(0, row.endWeek - row.startWeek);

    for (let i = 0; i < count; i += 1) {
      const weekOffset = count === 1 ? 0 : Math.round((i * span) / (count - 1));
      const week = row.startWeek + weekOffset;
      const partLabel = count > 1 ? `Tiết ${i + 1}/${count}` : 'Tiết 1/1';
      output.push({
        periodNumber: periodCounter,
        week,
        semester: row.semester,
        sourceRowId: row.id,
        kind: row.kind,
        title: count > 1 ? `${row.title} (${partLabel})` : row.title,
        partLabel,
        equipment: row.equipment,
        location: row.location,
        nlsCode: row.nlsCode,
        aiNote: row.aiNote,
        note: row.note ?? '',
      });
      periodCounter += 1;
    }
  }

  return output;
}

/**
 * Compute totals, semester breakdown, covered weeks, and sync warnings.
 */
export function computePlanSummary(
  rows: PlanRow[],
  ppctRows: PpctPeriodRow[],
  totalWeeks: number,
): PlanSummary {
  let totalPeriods = 0;
  let hk1Periods = 0;
  let hk2Periods = 0;
  let lessonCount = 0;
  let reviewPeriods = 0;
  let examPeriods = 0;
  let maxWeek = 0;
  const weekSet = new Set<number>();
  const warnings: string[] = [];

  for (const row of rows) {
    const p = Math.max(0, Math.floor(row.periods || 0));
    totalPeriods += p;
    if (row.semester === 'HK1') hk1Periods += p;
    else hk2Periods += p;

    if (row.kind === 'lesson') lessonCount += 1;
    else if (row.kind === 'review') reviewPeriods += p;
    else examPeriods += p;

    if (row.endWeek > maxWeek) maxWeek = row.endWeek;
    for (let w = row.startWeek; w <= row.endWeek; w += 1) {
      weekSet.add(w);
    }

    if (row.endWeek < row.startWeek) {
      warnings.push(`"${row.title}" có tuần kết thúc nhỏ hơn tuần bắt đầu.`);
    }
  }

  if (maxWeek > totalWeeks) {
    warnings.push(`Tuần cao nhất (${maxWeek}) vượt quá tổng số tuần năm học (${totalWeeks}).`);
  }
  if (totalPeriods !== ppctRows.length) {
    warnings.push(`Lệch số tiết giữa Phụ lục 1 (${totalPeriods}) và Phụ lục 3 (${ppctRows.length}).`);
  }

  const examTitles = rows.filter((r) => r.kind === 'exam').length;
  if (examTitles < 4) {
    warnings.push(`Mới có ${examTitles}/4 đợt kiểm tra định kì (GK1, CK1, GK2, CK2).`);
  }

  return {
    totalPeriods,
    hk1Periods,
    hk2Periods,
    lessonCount,
    reviewPeriods,
    examPeriods,
    coveredWeeks: weekSet.size,
    maxWeek,
    warnings,
    isSynced: totalPeriods === ppctRows.length && warnings.length === 0,
  };
}

/** Suggest next week range when appending a new row */
export function getNextWeekRange(rows: PlanRow[], periods: number): { startWeek: number; endWeek: number; semester: SemesterCode } {
  const maxWeek = rows.reduce((acc, r) => Math.max(acc, r.endWeek), 0);
  const startWeek = maxWeek + 1;
  const endWeek = startWeek + Math.max(1, periods) - 1;
  const semester: SemesterCode = startWeek <= 18 ? 'HK1' : 'HK2';
  return { startWeek, endWeek, semester };
}

/** Build clean UTF-8 CSV export for Appendix 1 or Appendix 3 */
export function buildPlanCsv(
  rows: PlanRow[],
  ppctRows: PpctPeriodRow[],
  mode: 'appendix1' | 'appendix3',
  options: { showNls: boolean; showAi: boolean },
): string {
  const esc = (value: string | number) => {
    const str = String(value ?? '');
    return `"${str.replace(/"/g, '""')}"`;
  };

  if (mode === 'appendix1') {
    const header = [
      'STT',
      'Học kì',
      'Bài học / Chủ đề',
      'Số tiết',
      'Tuần',
      'Yêu cầu cần đạt',
      'Thiết bị dạy học',
      'Địa điểm',
      ...(options.showNls ? ['Năng lực số (TT 02/2025)'] : []),
      ...(options.showAi ? ['Giáo dục AI (QĐ 2422)'] : []),
    ];
    const body = rows.map((r, i) => [
      i + 1,
      r.semester === 'HK1' ? 'HK I' : 'HK II',
      r.title,
      r.periods,
      r.startWeek === r.endWeek ? `Tuần ${r.startWeek}` : `Tuần ${r.startWeek} - ${r.endWeek}`,
      r.yccd,
      r.equipment,
      r.location,
      ...(options.showNls ? [r.nlsCode] : []),
      ...(options.showAi ? [r.aiNote] : []),
    ]);
    return '\uFEFF' + [header, ...body].map((line) => line.map(esc).join(',')).join('\n');
  }

  const header = [
    'Tiết PPCT',
    'Tuần',
    'Học kì',
    'Tên bài dạy',
    'Thiết bị dạy học',
    'Địa điểm dạy học',
    ...(options.showNls ? ['Năng lực số (TT 02/2025)'] : []),
    ...(options.showAi ? ['Giáo dục AI (QĐ 2422)'] : []),
  ];
  const body = ppctRows.map((p) => [
    p.periodNumber,
    `Tuần ${p.week}`,
    p.semester === 'HK1' ? 'HK I' : 'HK II',
    p.title,
    p.equipment,
    p.location,
    ...(options.showNls ? [p.nlsCode] : []),
    ...(options.showAi ? [p.aiNote] : []),
  ]);
  return '\uFEFF' + [header, ...body].map((line) => line.map(esc).join(',')).join('\n');
}

/** Return lesson IDs preceding a periodic exam checkpoint for one-click CV 7991 exam generation */
export function getLessonIdsForExamCheckpoint(rows: PlanRow[], examRowId: string): string[] {
  const idx = rows.findIndex((r) => r.id === examRowId);
  if (idx === -1) return [];
  const target = rows[idx];

  // Collect lessons from the same semester up to this exam row, excluding lessons already tested in an earlier exam of the same semester
  let startIdx = 0;
  for (let i = idx - 1; i >= 0; i -= 1) {
    if (rows[i].semester !== target.semester || rows[i].kind === 'exam') {
      startIdx = i + 1;
      break;
    }
  }

  const ids = rows
    .slice(startIdx, idx)
    .filter((r) => r.kind === 'lesson' && r.lessonId)
    .map((r) => r.lessonId as string);

  // For final semester exams (CK1 / CK2), if the slice after midterm is small, include the whole semester
  if (target.title.toLowerCase().includes('cuối')) {
    return rows
      .slice(0, idx)
      .filter((r) => r.semester === target.semester && r.kind === 'lesson' && r.lessonId)
      .map((r) => r.lessonId as string);
  }

  return ids;
}

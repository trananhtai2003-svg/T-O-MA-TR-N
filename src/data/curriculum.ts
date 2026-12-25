import { Lesson, Topic } from '../types/exam';

export const GRADES = ['6', '7', '8', '9', '10', '11', '12'] as const;

export const SUBJECTS = [
  'Tin học',
  'Toán học',
  'Khoa học tự nhiên',
  'Lịch sử và Địa lí',
  'Giáo dục công dân',
  'Công nghệ',
  'Ngữ văn',
] as const;

export const TOPICS: Topic[] = [
  {
    id: 'cd1',
    grade: '6',
    subject: 'Tin học',
    index: 1,
    title: 'Chủ đề 1. Máy tính và cộng đồng',
    shortTitle: 'Chủ đề 1. Máy tính và cộng đồng',
  },
  {
    id: 'cd2',
    grade: '6',
    subject: 'Tin học',
    index: 2,
    title: 'Chủ đề 2. Mạng máy tính và Internet',
    shortTitle: 'Chủ đề 2. Mạng máy tính và Internet',
  },
  {
    id: 'cd3',
    grade: '6',
    subject: 'Tin học',
    index: 3,
    title: 'Chủ đề 3. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin',
    shortTitle: 'Chủ đề 3. Lưu trữ, tìm kiếm & trao đổi',
  },
  {
    id: 'cd4',
    grade: '6',
    subject: 'Tin học',
    index: 4,
    title: 'Chủ đề 4. Đạo đức, pháp luật và văn hóa trong môi trường số',
    shortTitle: 'Chủ đề 4. Đạo đức & văn hóa số',
  },
  {
    id: 'cd5',
    grade: '6',
    subject: 'Tin học',
    index: 5,
    title: 'Chủ đề 5. Ứng dụng tin học',
    shortTitle: 'Chủ đề 5. Ứng dụng tin học',
  },
  {
    id: 'cd6',
    grade: '6',
    subject: 'Tin học',
    index: 6,
    title: 'Chủ đề 6. Giải quyết vấn đề với sự trợ giúp của máy tính',
    shortTitle: 'Chủ đề 6. Giải quyết vấn đề',
  },
];

export const LESSONS: Lesson[] = [
  {
    id: 'b1',
    topicId: 'cd1',
    code: 'Bài 1',
    title: 'Bài 1. Thông tin và dữ liệu',
    competence: 'NLa',
    yccd: {
      B: [
        'Nhận biết được khái niệm thông tin, dữ liệu và vật mang tin.',
        'Phân biệt được thông tin với vật mang tin qua ví dụ quen thuộc.',
      ],
      H: [
        'Giải thích được mối liên hệ giữa thông tin và dữ liệu trong hoạt động hằng ngày.',
        'Phân loại được các dạng dữ liệu cơ bản (văn bản, hình ảnh, âm thanh).',
      ],
      VD: [
        'Nêu được ví dụ về tầm quan trọng của thông tin trong việc ra quyết định thực tế.',
        'Vận dụng kiến thức về thông tin và dữ liệu để phân tích một tình huống đời sống.',
      ],
    },
  },
  {
    id: 'b2',
    topicId: 'cd1',
    code: 'Bài 2',
    title: 'Bài 2. Xử lý thông tin',
    competence: 'NLa',
    yccd: {
      B: [
        'Nêu được các hoạt động cơ bản trong quá trình xử lí thông tin (thu nhận, lưu trữ, xử lí, truyền).',
        'Kể được tên thiết bị thực hiện từng bước xử lí thông tin của máy tính.',
      ],
      H: [
        'Giải thích được vai trò của bộ nhớ, bộ xử lí và thiết bị vào/ra trong máy tính.',
        'So sánh được quá trình xử lí thông tin của con người với máy tính.',
      ],
      VD: [
        'Phân tích được một quá trình xử lí thông tin cụ thể thành bốn hoạt động cơ bản.',
        'Đánh giá được vai trò của việc lưu trữ thông tin đối với học tập và công việc.',
      ],
    },
  },
  {
    id: 'b3',
    topicId: 'cd1',
    code: 'Bài 3',
    title: 'Bài 3. Thông tin trong máy tính',
    competence: 'NLa',
    yccd: {
      B: [
        'Nhận biết được bit là đơn vị nhỏ nhất để biểu diễn thông tin trong máy tính.',
        'Nêu được các đơn vị đo dung lượng bộ nhớ (B, KB, MB, GB, TB).',
      ],
      H: [
        'Giải thích được vì sao mọi dữ liệu trong máy tính đều được mã hóa thành dãy bit (0 và 1).',
        'Quy đổi được giữa các đơn vị đo dung lượng bộ nhớ cơ bản.',
      ],
      VD: [
        'Ước lượng và tính toán được số lượng tệp ảnh/tài liệu lưu trữ vừa trên USB hoặc thẻ nhớ.',
        'Lựa chọn thiết bị lưu trữ có dung lượng phù hợp với nhu cầu thực tế.',
      ],
    },
  },
  {
    id: 'b4',
    topicId: 'cd2',
    code: 'Bài 4',
    title: 'Bài 4. Mạng máy tính',
    competence: 'NLc',
    yccd: {
      B: [
        'Nêu được khái niệm và lợi ích của mạng máy tính.',
        'Kể được tên các thành phần chính cấu tạo nên một mạng máy tính.',
      ],
      H: [
        'Phân biệt được mạng có dây và mạng không dây (Wi-Fi) theo đặc điểm kết nối.',
        'Giải thích được vai trò của thiết bị mạng (Switch, Router/Access Point).',
      ],
      VD: [
        'Đề xuất giải pháp kết nối mạng phù hợp cho phòng học, gia đình hoặc thiết bị di động.',
        'Nêu ví dụ thực tế thể hiện tính tiện dụng của mạng không dây so với mạng có dây.',
      ],
    },
  },
  {
    id: 'b5',
    topicId: 'cd2',
    code: 'Bài 5',
    title: 'Bài 5. Internet',
    competence: 'NLb',
    yccd: {
      B: [
        'Nêu được khái niệm Internet và một số đặc điểm chính của Internet.',
        'Kể tên được các lợi ích cơ bản của Internet trong học tập và đời sống.',
      ],
      H: [
        'Phân biệt được phạm vi hoạt động của Internet so với mạng nội bộ (LAN).',
        'Giải thích được điều kiện để một thiết bị có thể kết nối vào Internet.',
      ],
      VD: [
        'Lựa chọn và sử dụng đúng các dịch vụ Internet hỗ trợ học tập nhóm.',
        'Nhận diện được nguy cơ tiềm ẩn và cách khai thác Internet hiệu quả.',
      ],
    },
  },
  {
    id: 'b6',
    topicId: 'cd3',
    code: 'Bài 6',
    title: 'Bài 6. Mạng thông tin toàn cầu',
    competence: 'NLb',
    yccd: {
      B: [
        'Nhận biết được khái niệm World Wide Web (WWW), trang web, website, trình duyệt và siêu liên kết.',
        'Nêu được cấu trúc cơ bản của địa chỉ trang web (URL).',
      ],
      H: [
        'Phân biệt được trang web, website và trình duyệt web.',
        'Giải thích được vai trò của siêu liên kết trong việc tổ chức thông tin trên web.',
      ],
      VD: [
        'Sử dụng trình duyệt để truy cập đúng địa chỉ website học tập và điều hướng qua siêu liên kết.',
        'Phân tích được tính chính thống của một tên miền/địa chỉ trang web quen thuộc.',
      ],
    },
  },
  {
    id: 'b7',
    topicId: 'cd3',
    code: 'Bài 7',
    title: 'Bài 7. Tìm kiếm thông tin trên Internet',
    competence: 'NLc',
    yccd: {
      B: [
        'Nêu được khái niệm máy tìm kiếm và từ khóa tìm kiếm.',
        'Kể tên được một số máy tìm kiếm phổ biến hiện nay.',
      ],
      H: [
        'Giải thích được vai trò của việc lựa chọn từ khóa phù hợp đối với kết quả tìm kiếm.',
        'Phân biệt được tìm kiếm theo cụm từ chính xác bằng dấu ngoặc kép.',
      ],
      VD: [
        'Xác định được từ khóa tối ưu để tìm thông tin phục vụ bài học cụ thể.',
        'Lọc và đánh giá nhanh độ tin cậy của kết quả tìm kiếm trên Internet.',
      ],
    },
  },
  {
    id: 'b8',
    topicId: 'cd3',
    code: 'Bài 8',
    title: 'Bài 8. Thư điện tử',
    competence: 'NLc',
    yccd: {
      B: [
        'Nhận biết được cấu trúc một địa chỉ thư điện tử (email).',
        'Nêu được ưu điểm của thư điện tử so với thư giấy truyền thống.',
      ],
      H: [
        'Phân biệt được các mục gửi thư (To, Cc, Bcc) và vai trò của tiêu đề thư.',
        'Giải thích được tính năng đính kèm tệp và chuyển tiếp thư.',
      ],
      VD: [
        'Soạn thảo và lựa chọn người nhận hợp lí khi gửi bài tập cho giáo viên qua email.',
        'Xử lí an toàn khi nhận được email lạ có chứa liên kết hoặc tệp đính kèm nghi ngờ.',
      ],
    },
  },
  {
    id: 'b9',
    topicId: 'cd4',
    code: 'Bài 9',
    title: 'Bài 9. An toàn thông tin trên Internet',
    competence: 'NLb',
    yccd: {
      B: [
        'Nêu được một số tác hại và nguy cơ thường gặp khi tham gia Internet (mã độc, lừa đảo, bắt nạt mạng).',
        'Nhận biết được đặc điểm của một mật khẩu mạnh.',
      ],
      H: [
        'Giải thích được vì sao cần bảo vệ thông tin cá nhân và tài khoản trên mạng.',
        'Phân biệt được hành vi an toàn và không an toàn khi chia sẻ thông tin trên mạng xã hội.',
      ],
      VD: [
        'Đề xuất cách phòng tránh rủi ro và ứng xử văn minh trong các tình huống cụ thể trên mạng.',
        'Thiết lập quy tắc bảo mật tài khoản cá nhân khi dùng máy tính công cộng.',
      ],
    },
  },
  {
    id: 'b10',
    topicId: 'cd5',
    code: 'Bài 10',
    title: 'Bài 10. Sơ đồ tư duy',
    competence: 'NLd',
    yccd: {
      B: [
        'Nêu được khái niệm và lợi ích của sơ đồ tư duy trong học tập.',
        'Kể được các thành phần chính của sơ đồ tư duy (chủ đề chính, nhánh chính, nhánh phụ, từ khóa).',
      ],
      H: [
        'Phân biệt được ưu nhược điểm giữa vẽ sơ đồ tư duy trên giấy và bằng phần mềm.',
        'Giải thích được nguyên tắc chọn từ khóa ngắn gọn trên các nhánh.',
      ],
      VD: [
        'Tổ chức và tóm tắt nội dung một bài học thành cấu trúc sơ đồ tư duy mạch lạc.',
        'Đề xuất cách phối hợp màu sắc và biểu tượng để sơ đồ dễ ghi nhớ.',
      ],
    },
  },
  {
    id: 'b11',
    topicId: 'cd5',
    code: 'Bài 11',
    title: 'Bài 11. Định dạng văn bản',
    competence: 'NLd',
    yccd: {
      B: [
        'Nhận biết được chức năng của các nút lệnh định dạng kí tự và đoạn văn bản.',
        'Nêu được tác dụng của việc căn lề và thiết lập trang in.',
      ],
      H: [
        'Phân biệt được định dạng kí tự (phông, cỡ, kiểu chữ) và định dạng đoạn văn (căn lề, giãn dòng).',
        'Giải thích được vì sao cần thiết lập khổ giấy và hướng giấy trước khi in.',
      ],
      VD: [
        'Lựa chọn tổ hợp lệnh định dạng phù hợp để trình bày văn bản rõ ràng, thẩm mĩ.',
        'Phát hiện và đề xuất chỉnh sửa các lỗi trình bày thường gặp trong văn bản.',
      ],
    },
  },
  {
    id: 'b12',
    topicId: 'cd5',
    code: 'Bài 12',
    title: 'Bài 12. Trình bày thông tin ở dạng bảng',
    competence: 'NLd',
    yccd: {
      B: [
        'Nêu được lợi ích của việc trình bày thông tin ở dạng bảng.',
        'Nhận biết được các thao tác cơ bản với bảng (chèn, xóa, gộp, tách ô).',
      ],
      H: [
        'Giải thích được khi nào nên sử dụng bảng thay cho đoạn văn bản thuần túy.',
        'Phân biệt được thao tác thay đổi độ rộng cột và gộp nhiều ô thành một ô.',
      ],
      VD: [
        'Thiết kế cấu trúc bảng (số dòng, số cột, tiêu đề) cho thời khóa biểu hoặc bảng điểm.',
        'Đề xuất cách căn chỉnh nội dung trong bảng để dễ đọc, dễ so sánh.',
      ],
    },
  },
  {
    id: 'b13',
    topicId: 'cd5',
    code: 'Bài 13',
    title: 'Bài 13. Thực hành: Tìm kiếm và thay thế',
    competence: 'NLd',
    yccd: {
      B: [
        'Nêu được công dụng của công cụ Tìm kiếm (Find) và Thay thế (Replace) trong soạn thảo văn bản.',
        'Nhận biết được các tổ hợp phím tắt Ctrl+F và Ctrl+H.',
      ],
      H: [
        'Phân biệt được thao tác Replace và Replace All trong phần mềm soạn thảo.',
        'Giải thích được trường hợp không nên lạm dụng lệnh Replace All.',
      ],
      VD: [
        'Vận dụng công cụ tìm kiếm và thay thế để sửa lỗi chính tả hàng loạt trong văn bản dài.',
        'Xử lí tình huống thay thế từ khóa cần phân biệt chữ hoa/chữ thường.',
      ],
    },
  },
  {
    id: 'b15',
    topicId: 'cd6',
    code: 'Bài 15',
    title: 'Bài 15. Thuật toán',
    competence: 'NLa',
    yccd: {
      B: [
        'Nêu được khái niệm thuật toán, đầu vào (Input) và đầu ra (Output).',
        'Nhận biết được các kí hiệu cơ bản trong sơ đồ khối (hình ô van, chữ nhật, bình hành, hình thoi).',
      ],
      H: [
        'Phân biệt được cách mô tả thuật toán bằng liệt kê các bước và bằng sơ đồ khối.',
        'Giải thích được ý nghĩa của các mũi tên chỉ hướng thực hiện trong sơ đồ khối.',
      ],
      VD: [
        'Mô tả được thuật toán giải một bài toán đơn giản (tính chu vi, tìm số lớn hơn) bằng các bước.',
        'Lần theo sơ đồ khối để xác định đúng kết quả đầu ra với bộ dữ liệu cho trước.',
      ],
    },
  },
  {
    id: 'b16',
    topicId: 'cd6',
    code: 'Bài 16',
    title: 'Bài 16. Các cấu trúc điều khiển',
    competence: 'NLa',
    yccd: {
      B: [
        'Kể được tên ba cấu trúc điều khiển cơ bản: tuần tự, rẽ nhánh và lặp.',
        'Nhận biết được sơ đồ khối của cấu trúc rẽ nhánh dạng thiếu và dạng đủ.',
      ],
      H: [
        'Phân biệt được cấu trúc rẽ nhánh và cấu trúc lặp qua ví dụ thực tế.',
        'Giải thích được vai trò của biểu thức điều kiện trong cấu trúc rẽ nhánh/lặp.',
      ],
      VD: [
        'Xác định đúng cấu trúc điều khiển phù hợp cho một công việc hoặc trò chơi đơn giản.',
        'Tính đúng kết quả thực hiện của một đoạn mô tả thuật toán có rẽ nhánh hoặc lặp.',
      ],
    },
  },
  {
    id: 'b17',
    topicId: 'cd6',
    code: 'Bài 17',
    title: 'Bài 17. Chương trình máy tính',
    competence: 'NLa',
    yccd: {
      B: [
        'Nêu được khái niệm chương trình máy tính và mối liên hệ giữa thuật toán với chương trình.',
        'Kể tên được một số môi trường lập trình trực quan phổ biến (như Scratch).',
      ],
      H: [
        'Giải thích được vì sao máy tính cần chương trình để thực hiện thuật toán.',
        'Phân biệt được bước xây dựng thuật toán và bước viết chương trình.',
      ],
      VD: [
        'Chuyển đổi được một thuật toán đơn giản thành chuỗi lệnh trực quan theo đúng thứ tự.',
        'Phát hiện lỗi thứ tự lệnh làm chương trình chạy sai kết quả mong muốn.',
      ],
    },
  },
];

export const COMPETENCE_LABELS: Record<string, string> = {
  NLa: 'NLa — Sử dụng và quản lí phương tiện CNTT&TT',
  NLb: 'NLb — Ứng xử phù hợp trong môi trường số',
  NLc: 'NLc — Giải quyết vấn đề với sự hỗ trợ của CNTT&TT',
  NLd: 'NLd — Ứng dụng CNTT&TT trong học và tự học',
  NLe: 'NLe — Hợp tác trong môi trường số',
};

export const LEVEL_LABELS: Record<'B' | 'H' | 'VD', string> = {
  B: 'Nhận biết',
  H: 'Thông hiểu',
  VD: 'Vận dụng',
};

export const QUESTION_TYPE_LABELS: Record<'mc' | 'tf' | 'short' | 'essay', string> = {
  mc: 'Nhiều lựa chọn',
  tf: 'Đúng - Sai',
  short: 'Trả lời ngắn',
  essay: 'Tự luận',
};

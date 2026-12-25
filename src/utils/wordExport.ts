import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import JSZip from 'jszip';
import {
  ExamConfig,
  ExamVariant,
  Lesson,
  MatrixAllocations,
  MatrixTotals,
  ScoreConfig,
  SelectedQuestions,
  Topic,
} from '../types/exam';
import {
  buildSpecQuestionRefs,
  COGNITIVE_LEVELS,
  formatPercent,
  formatScore,
  OPTION_LETTERS,
  QUESTION_TYPES,
} from './matrixLogic';

const FONT = 'Times New Roman';
const BORDER_STYLE = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: '333333',
};
const ALL_BORDERS = {
  top: BORDER_STYLE,
  bottom: BORDER_STYLE,
  left: BORDER_STYLE,
  right: BORDER_STYLE,
};

function txt(text: string, opts: { bold?: boolean; italics?: boolean; size?: number; color?: string } = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? 24, // 12pt
    bold: opts.bold,
    italics: opts.italics,
    color: opts.color,
  });
}

function cell(
  text: string | Paragraph[],
  opts: {
    bold?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    colSpan?: number;
    rowSpan?: number;
    shading?: string;
    size?: number;
    widthPct?: number;
  } = {},
) {
  const children =
    typeof text === 'string'
      ? [
          new Paragraph({
            alignment: opts.align ?? AlignmentType.LEFT,
            spacing: { before: 40, after: 40 },
            children: [txt(text, { bold: opts.bold, size: opts.size ?? 20 })],
          }),
        ]
      : text;

  return new TableCell({
    borders: ALL_BORDERS,
    columnSpan: opts.colSpan,
    rowSpan: opts.rowSpan,
    shading: opts.shading
      ? { type: ShadingType.CLEAR, color: 'auto', fill: opts.shading }
      : undefined,
    width: opts.widthPct
      ? { size: opts.widthPct, type: WidthType.PERCENTAGE }
      : undefined,
    margins: { top: 60, bottom: 60, left: 70, right: 70 },
    children,
  });
}

function buildHeaderBlock(config: ExamConfig, variantCode?: string): Paragraph[] {
  const lines = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [txt(config.department.toUpperCase(), { size: 22 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [txt(config.school.toUpperCase(), { bold: true, size: 22 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 80, after: 60 },
      children: [txt(config.title.toUpperCase(), { bold: true, size: 28 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        txt(`MÔN: ${config.subject.toUpperCase()} - LỚP ${config.grade}`, {
          bold: true,
          size: 24,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: variantCode ? 40 : 140 },
      children: [
        txt(`Thời gian làm bài: ${config.durationMinutes} phút (không kể thời gian giao đề)`, {
          italics: true,
          size: 22,
        }),
      ],
    }),
  ];

  if (variantCode) {
    lines.push(
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        spacing: { after: 120 },
        children: [txt(`MÃ ĐỀ: ${variantCode}`, { bold: true, size: 24 })],
      }),
    );
  }

  return lines;
}

function buildMatrixTable(
  topics: Topic[],
  lessons: Lesson[],
  selectedLessonIds: string[],
  allocations: MatrixAllocations,
  totals: MatrixTotals,
): Table {
  const headerRows = [
    new TableRow({
      tableHeader: true,
      children: [
        cell('TT', { bold: true, align: AlignmentType.CENTER, rowSpan: 3, shading: 'EEF2FF' }),
        cell('Chủ đề/Chương', { bold: true, align: AlignmentType.CENTER, rowSpan: 3, shading: 'EEF2FF' }),
        cell('Nội dung/Đơn vị kiến thức', { bold: true, align: AlignmentType.CENTER, rowSpan: 3, shading: 'EEF2FF' }),
        cell('Mức độ đánh giá', { bold: true, align: AlignmentType.CENTER, colSpan: 12, shading: 'EEF2FF' }),
        cell('Tổng', { bold: true, align: AlignmentType.CENTER, colSpan: 3, shading: 'EEF2FF' }),
        cell('Tỉ lệ %', { bold: true, align: AlignmentType.CENTER, rowSpan: 3, shading: 'EEF2FF' }),
      ],
    }),
    new TableRow({
      tableHeader: true,
      children: [
        cell('Nhiều lựa chọn', { bold: true, align: AlignmentType.CENTER, colSpan: 3, shading: 'F8FAFC', size: 18 }),
        cell('Đúng - Sai', { bold: true, align: AlignmentType.CENTER, colSpan: 3, shading: 'F8FAFC', size: 18 }),
        cell('Trả lời ngắn', { bold: true, align: AlignmentType.CENTER, colSpan: 3, shading: 'F8FAFC', size: 18 }),
        cell('Tự luận', { bold: true, align: AlignmentType.CENTER, colSpan: 3, shading: 'F8FAFC', size: 18 }),
        cell('B', { bold: true, align: AlignmentType.CENTER, rowSpan: 2, shading: 'F8FAFC', size: 18 }),
        cell('H', { bold: true, align: AlignmentType.CENTER, rowSpan: 2, shading: 'F8FAFC', size: 18 }),
        cell('VD', { bold: true, align: AlignmentType.CENTER, rowSpan: 2, shading: 'F8FAFC', size: 18 }),
      ],
    }),
    new TableRow({
      tableHeader: true,
      children: [
        ...QUESTION_TYPES.flatMap(() =>
          COGNITIVE_LEVELS.map((lvl) =>
            cell(lvl, { bold: true, align: AlignmentType.CENTER, shading: 'F8FAFC', size: 18 }),
          ),
        ),
      ],
    }),
  ];

  const activeTopics = topics
    .map((topic) => ({
      topic,
      lessons: lessons.filter(
        (l) => l.topicId === topic.id && selectedLessonIds.includes(l.id),
      ),
    }))
    .filter((group) => group.lessons.length > 0);

  const dataRows: TableRow[] = [];
  activeTopics.forEach((group, gIdx) => {
    group.lessons.forEach((lesson, lIdx) => {
      const alloc = allocations[lesson.id];
      const rowTotal = totals.perLesson[lesson.id];
      const cells: TableCell[] = [];

      if (lIdx === 0) {
        cells.push(
          cell(String(gIdx + 1), {
            align: AlignmentType.CENTER,
            rowSpan: group.lessons.length,
            size: 18,
          }),
          cell(group.topic.shortTitle, {
            bold: true,
            rowSpan: group.lessons.length,
            size: 18,
          }),
        );
      }

      cells.push(cell(lesson.title, { size: 18 }));

      for (const type of QUESTION_TYPES) {
        for (const lvl of COGNITIVE_LEVELS) {
          const val = alloc?.[type]?.[lvl] ?? 0;
          cells.push(
            cell(val > 0 ? String(val) : '', {
              align: AlignmentType.CENTER,
              size: 18,
            }),
          );
        }
      }

      cells.push(
        cell(String(rowTotal?.levelCounts.B ?? 0), { bold: true, align: AlignmentType.CENTER, size: 18 }),
        cell(String(rowTotal?.levelCounts.H ?? 0), { bold: true, align: AlignmentType.CENTER, size: 18 }),
        cell(String(rowTotal?.levelCounts.VD ?? 0), { bold: true, align: AlignmentType.CENTER, size: 18 }),
        cell(formatPercent(rowTotal?.percent ?? 0), { bold: true, align: AlignmentType.CENTER, size: 18 }),
      );

      dataRows.push(new TableRow({ children: cells }));
    });
  });

  const footerRows = [
    new TableRow({
      children: [
        cell('Tổng số câu', { bold: true, align: AlignmentType.RIGHT, colSpan: 3, shading: 'F8FAFC', size: 18 }),
        ...QUESTION_TYPES.flatMap((t) =>
          COGNITIVE_LEVELS.map((l) =>
            cell(String(totals.byTypeAndLevel[t][l]), {
              bold: true,
              align: AlignmentType.CENTER,
              shading: 'F8FAFC',
              size: 18,
            }),
          ),
        ),
        cell(String(totals.byLevelCount.B), { bold: true, align: AlignmentType.CENTER, shading: 'F8FAFC', size: 18 }),
        cell(String(totals.byLevelCount.H), { bold: true, align: AlignmentType.CENTER, shading: 'F8FAFC', size: 18 }),
        cell(String(totals.byLevelCount.VD), { bold: true, align: AlignmentType.CENTER, shading: 'F8FAFC', size: 18 }),
        cell(`${totals.totalQuestions} câu`, { bold: true, align: AlignmentType.CENTER, shading: 'F8FAFC', size: 18 }),
      ],
    }),
    new TableRow({
      children: [
        cell('Tổng số điểm', { bold: true, align: AlignmentType.RIGHT, colSpan: 3, shading: 'FEF9C3', size: 18 }),
        ...QUESTION_TYPES.map((t) =>
          cell(formatScore(totals.byTypeScore[t]), {
            bold: true,
            align: AlignmentType.CENTER,
            colSpan: 3,
            shading: 'FEF9C3',
            size: 18,
          }),
        ),
        cell(formatScore(totals.byLevelScore.B), { bold: true, align: AlignmentType.CENTER, shading: 'FEF9C3', size: 18 }),
        cell(formatScore(totals.byLevelScore.H), { bold: true, align: AlignmentType.CENTER, shading: 'FEF9C3', size: 18 }),
        cell(formatScore(totals.byLevelScore.VD), { bold: true, align: AlignmentType.CENTER, shading: 'FEF9C3', size: 18 }),
        cell(`${formatScore(totals.totalScore)}đ`, { bold: true, align: AlignmentType.CENTER, shading: 'FEF9C3', size: 18 }),
      ],
    }),
    new TableRow({
      children: [
        cell('Tỉ lệ %', { bold: true, align: AlignmentType.RIGHT, colSpan: 3, shading: 'EFF6FF', size: 18 }),
        ...QUESTION_TYPES.map((t) =>
          cell(formatPercent(totals.byTypePercent[t]), {
            bold: true,
            align: AlignmentType.CENTER,
            colSpan: 3,
            shading: 'EFF6FF',
            size: 18,
          }),
        ),
        cell(formatPercent(totals.byLevelPercent.B), { bold: true, align: AlignmentType.CENTER, shading: 'EFF6FF', size: 18 }),
        cell(formatPercent(totals.byLevelPercent.H), { bold: true, align: AlignmentType.CENTER, shading: 'EFF6FF', size: 18 }),
        cell(formatPercent(totals.byLevelPercent.VD), { bold: true, align: AlignmentType.CENTER, shading: 'EFF6FF', size: 18 }),
        cell('100%', { bold: true, align: AlignmentType.CENTER, shading: 'EFF6FF', size: 18 }),
      ],
    }),
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [...headerRows, ...dataRows, ...footerRows],
  });
}

function buildExamContentParagraphs(
  mcList: Array<{ prompt: string; options: string[]; correctIndex?: number }>,
  tfList: Array<{ prompt: string; statements: { id: string; text: string; isTrue: boolean }[] }>,
  shortList: Array<{ prompt: string }>,
  essayList: Array<{ prompt: string }>,
  totals: MatrixTotals,
  scores: ScoreConfig,
  showAnswerStar = false,
): Paragraph[] {
  const paras: Paragraph[] = [];
  const roman = ['I', 'II', 'III', 'IV'];
  let sectionIdx = 0;

  if (mcList.length > 0) {
    paras.push(
      new Paragraph({
        spacing: { before: 160, after: 60 },
        children: [
          txt(
            `PHẦN ${roman[sectionIdx]} (${formatScore(totals.byTypeScore.mc)} điểm). Câu trắc nghiệm nhiều phương án lựa chọn. `,
            { bold: true, size: 23 },
          ),
          txt(
            `Thí sinh trả lời từ câu 1 đến câu ${mcList.length}. Mỗi câu đúng được ${scores.mcPerQuestion} điểm.`,
            { italics: true, size: 22 },
          ),
        ],
      }),
    );
    sectionIdx += 1;

    mcList.forEach((q, idx) => {
      paras.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            txt(`Câu ${idx + 1}: `, { bold: true, size: 23 }),
            txt(q.prompt, { size: 23 }),
          ],
        }),
      );
      q.options.forEach((opt, oIdx) => {
        const prefix = showAnswerStar && q.correctIndex === oIdx ? '*' : '';
        paras.push(
          new Paragraph({
            indent: { left: 360 },
            spacing: { after: 20 },
            children: [
              txt(`${prefix}${OPTION_LETTERS[oIdx]}. `, { bold: true, size: 22 }),
              txt(opt, { size: 22 }),
            ],
          }),
        );
      });
    });
  }

  if (tfList.length > 0) {
    paras.push(
      new Paragraph({
        spacing: { before: 180, after: 60 },
        children: [
          txt(
            `PHẦN ${roman[sectionIdx]} (${formatScore(totals.byTypeScore.tf)} điểm). Câu trắc nghiệm đúng sai. `,
            { bold: true, size: 23 },
          ),
          txt(
            `Trong mỗi ý a), b), c), d) thí sinh chọn Đúng hoặc Sai (mỗi câu tối đa ${scores.tfPerQuestion} điểm).`,
            { italics: true, size: 22 },
          ),
        ],
      }),
    );
    sectionIdx += 1;

    tfList.forEach((q, idx) => {
      paras.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            txt(`Câu ${idx + 1}: `, { bold: true, size: 23 }),
            txt(q.prompt, { size: 23 }),
          ],
        }),
      );
      q.statements.forEach((s) => {
        paras.push(
          new Paragraph({
            indent: { left: 360 },
            spacing: { after: 20 },
            children: [
              txt(`${s.id}) `, { bold: true, size: 22 }),
              txt(s.text, { size: 22 }),
            ],
          }),
        );
      });
    });
  }

  if (shortList.length > 0) {
    paras.push(
      new Paragraph({
        spacing: { before: 180, after: 60 },
        children: [
          txt(
            `PHẦN ${roman[sectionIdx]} (${formatScore(totals.byTypeScore.short)} điểm). Câu trắc nghiệm trả lời ngắn. `,
            { bold: true, size: 23 },
          ),
          txt(`Mỗi câu trả lời đúng được ${scores.shortPerQuestion} điểm.`, {
            italics: true,
            size: 22,
          }),
        ],
      }),
    );
    sectionIdx += 1;

    shortList.forEach((q, idx) => {
      paras.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            txt(`Câu ${idx + 1}: `, { bold: true, size: 23 }),
            txt(q.prompt, { size: 23 }),
          ],
        }),
      );
    });
  }

  if (essayList.length > 0) {
    paras.push(
      new Paragraph({
        spacing: { before: 180, after: 60 },
        children: [
          txt(
            `PHẦN ${roman[sectionIdx]} (${formatScore(totals.byTypeScore.essay)} điểm). Tự luận.`,
            { bold: true, size: 23 },
          ),
        ],
      }),
    );

    essayList.forEach((q, idx) => {
      paras.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            txt(`Câu ${idx + 1} (${formatScore(totals.essayUnitScore)} điểm): `, {
              bold: true,
              size: 23,
            }),
            txt(q.prompt, { size: 23 }),
          ],
        }),
      );
    });
  }

  paras.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 240 },
      children: [txt('————— HẾT —————', { bold: true, size: 22 })],
    }),
  );

  return paras;
}

function buildAnswerKeySection(
  mcKeys: string[],
  tfKeys: string[],
  shortKeys: { num: number; answer: string }[],
  essayItems: { num: number; answer: string; score: number }[],
  scores: ScoreConfig,
): (Paragraph | Table)[] {
  const blocks: (Paragraph | Table)[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 120 },
      children: [txt('ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM', { bold: true, size: 26, color: '1D4ED8' })],
    }),
  ];

  if (mcKeys.length > 0) {
    blocks.push(
      new Paragraph({
        spacing: { before: 80, after: 60 },
        children: [
          txt(`1. Trắc nghiệm nhiều lựa chọn (mỗi câu đúng được ${scores.mcPerQuestion} điểm):`, {
            bold: true,
            size: 22,
          }),
        ],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              cell('Câu', { bold: true, align: AlignmentType.CENTER, shading: 'F1F5F9', size: 20 }),
              ...mcKeys.map((_, idx) =>
                cell(String(idx + 1), { bold: true, align: AlignmentType.CENTER, shading: 'F1F5F9', size: 20 }),
              ),
            ],
          }),
          new TableRow({
            children: [
              cell('Đáp án', { bold: true, align: AlignmentType.CENTER, size: 20 }),
              ...mcKeys.map((k) =>
                cell(k, { bold: true, align: AlignmentType.CENTER, size: 20 }),
              ),
            ],
          }),
        ],
      }),
    );
  }

  if (tfKeys.length > 0) {
    blocks.push(
      new Paragraph({
        spacing: { before: 140, after: 60 },
        children: [
          txt(
            `2. Trắc nghiệm Đúng - Sai (mỗi câu đúng trọn vẹn 4 ý được ${scores.tfPerQuestion} điểm):`,
            { bold: true, size: 22 },
          ),
        ],
      }),
      ...tfKeys.map(
        (key, idx) =>
          new Paragraph({
            indent: { left: 240 },
            spacing: { after: 30 },
            children: [txt(`Câu ${idx + 1}: ${key}`, { size: 22 })],
          }),
      ),
    );
  }

  if (shortKeys.length > 0) {
    blocks.push(
      new Paragraph({
        spacing: { before: 140, after: 60 },
        children: [
          txt(`3. Trả lời ngắn (mỗi câu đúng được ${scores.shortPerQuestion} điểm):`, {
            bold: true,
            size: 22,
          }),
        ],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              cell('Câu', { bold: true, align: AlignmentType.CENTER, shading: 'F1F5F9', widthPct: 15 }),
              cell('Đáp án', { bold: true, shading: 'F1F5F9', widthPct: 85 }),
            ],
          }),
          ...shortKeys.map(
            (item) =>
              new TableRow({
                children: [
                  cell(`Câu ${item.num}`, { align: AlignmentType.CENTER }),
                  cell(item.answer),
                ],
              }),
          ),
        ],
      }),
    );
  }

  if (essayItems.length > 0) {
    blocks.push(
      new Paragraph({
        spacing: { before: 140, after: 60 },
        children: [txt('4. Tự luận:', { bold: true, size: 22 })],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              cell('Câu', { bold: true, align: AlignmentType.CENTER, shading: 'F1F5F9', widthPct: 12 }),
              cell('Nội dung đáp án / Hướng dẫn chấm', { bold: true, shading: 'F1F5F9', widthPct: 74 }),
              cell('Điểm', { bold: true, align: AlignmentType.CENTER, shading: 'F1F5F9', widthPct: 14 }),
            ],
          }),
          ...essayItems.map(
            (item) =>
              new TableRow({
                children: [
                  cell(`Câu ${item.num}`, { bold: true, align: AlignmentType.CENTER }),
                  cell(
                    item.answer.split('\n').map(
                      (line) =>
                        new Paragraph({
                          spacing: { before: 20, after: 20 },
                          children: [txt(line, { size: 20 })],
                        }),
                    ),
                  ),
                  cell(formatScore(item.score), { bold: true, align: AlignmentType.CENTER }),
                ],
              }),
          ),
        ],
      }),
    );
  }

  return blocks;
}

/** Export complete CV 7991 package (Matrix + Spec + Exam + Answer Key) as a .docx Blob */
export async function buildCombinedWordBlob(
  config: ExamConfig,
  topics: Topic[],
  lessons: Lesson[],
  selectedLessonIds: string[],
  allocations: MatrixAllocations,
  totals: MatrixTotals,
  selected: SelectedQuestions,
  scores: ScoreConfig,
): Promise<Blob> {
  const activeLessons = lessons.filter((l) => selectedLessonIds.includes(l.id));
  const specRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        cell('TT', { bold: true, align: AlignmentType.CENTER, shading: 'EEF2FF', widthPct: 6 }),
        cell('Nội dung kiến thức', { bold: true, shading: 'EEF2FF', widthPct: 24 }),
        cell('Mức độ đánh giá (Mô tả YCCĐ)', { bold: true, shading: 'EEF2FF', widthPct: 42 }),
        cell('Câu hỏi tương ứng', { bold: true, align: AlignmentType.CENTER, shading: 'EEF2FF', widthPct: 28 }),
      ],
    }),
    ...activeLessons.map((lesson, idx) => {
      const yccdParas: Paragraph[] = [];
      for (const lvl of COGNITIVE_LEVELS) {
        const label = lvl === 'B' ? 'Nhận biết' : lvl === 'H' ? 'Thông hiểu' : 'Vận dụng';
        const items = lesson.yccd[lvl];
        if (items.length > 0) {
          yccdParas.push(
            new Paragraph({
              spacing: { before: 30, after: 20 },
              children: [txt(`+ ${label}:`, { bold: true, size: 18 })],
            }),
          );
          for (const line of items) {
            yccdParas.push(
              new Paragraph({
                indent: { left: 160 },
                spacing: { after: 15 },
                children: [txt(`- ${line}`, { size: 18 })],
              }),
            );
          }
        }
      }

      const refLines: Paragraph[] = [];
      for (const t of QUESTION_TYPES) {
        const tLabel =
          t === 'mc' ? 'TN' : t === 'tf' ? 'Đ/S' : t === 'short' ? 'TLN' : 'TL';
        const parts: string[] = [];
        for (const lvl of COGNITIVE_LEVELS) {
          const refs = buildSpecQuestionRefs(selected, lesson.id, t, lvl);
          if (refs.length > 0) {
            parts.push(`${lvl}: ${refs.join(', ')}`);
          }
        }
        if (parts.length > 0) {
          refLines.push(
            new Paragraph({
              spacing: { after: 20 },
              children: [
                txt(`${tLabel}: `, { bold: true, size: 18 }),
                txt(parts.join(' | '), { size: 18 }),
              ],
            }),
          );
        }
      }

      return new TableRow({
        children: [
          cell(String(idx + 1), { align: AlignmentType.CENTER, size: 18 }),
          cell(
            config.showCompetence
              ? `${lesson.title} (${lesson.competence})`
              : lesson.title,
            { bold: true, size: 18 },
          ),
          cell(yccdParas),
          cell(
            refLines.length > 0
              ? refLines
              : [new Paragraph({ children: [txt('—', { size: 18 })] })],
          ),
        ],
      });
    }),
  ];

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          ...buildHeaderBlock(config),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 80, after: 80 },
            children: [txt('I. MA TRẬN ĐỀ KIỂM TRA', { bold: true, size: 24, color: '1D4ED8' })],
          }),
          buildMatrixTable(topics, lessons, selectedLessonIds, allocations, totals),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 80 },
            children: [txt('II. BẢN ĐẶC TẢ ĐỀ KIỂM TRA', { bold: true, size: 24, color: '1D4ED8' })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: specRows,
          }),
          new Paragraph({ children: [new PageBreak()] }),
          ...buildHeaderBlock(config),
          ...buildExamContentParagraphs(
            selected.mc.map((q) => ({
              prompt: q.prompt,
              options: q.options ?? [],
              correctIndex: q.correctOptionIndex,
            })),
            selected.tf.map((q) => ({
              prompt: q.prompt,
              statements: q.statements ?? [],
            })),
            selected.short.map((q) => ({ prompt: q.prompt })),
            selected.essay.map((q) => ({ prompt: q.prompt })),
            totals,
            scores,
            false,
          ),
          new Paragraph({ children: [new PageBreak()] }),
          ...buildAnswerKeySection(
            selected.mc.map((q) => OPTION_LETTERS[q.correctOptionIndex ?? 0]),
            selected.tf.map((q) =>
              (q.statements ?? []).map((s) => `${s.id}:${s.isTrue ? 'Đ' : 'S'}`).join('  '),
            ),
            selected.short.map((q, idx) => ({ num: idx + 1, answer: q.shortAnswer ?? '' })),
            selected.essay.map((q, idx) => ({
              num: idx + 1,
              answer: q.essayAnswer ?? '',
              score: totals.essayUnitScore,
            })),
            scores,
          ),
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}

/** Export a ZIP containing shuffled Word exam papers + master Word answer key + CSV sheet */
export async function buildShuffledZipBlob(
  config: ExamConfig,
  variants: ExamVariant[],
  totals: MatrixTotals,
  scores: ScoreConfig,
): Promise<Blob> {
  const zip = new JSZip();

  for (const variant of variants) {
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            ...buildHeaderBlock(config, variant.code),
            ...buildExamContentParagraphs(
              variant.mc.map((q) => ({
                prompt: q.prompt,
                options: q.displayOptions,
                correctIndex: q.displayCorrectIndex,
              })),
              variant.tf.map((q) => ({
                prompt: q.prompt,
                statements: q.displayStatements,
              })),
              variant.short.map((q) => ({ prompt: q.prompt })),
              variant.essay.map((q) => ({ prompt: q.prompt })),
              totals,
              scores,
              false,
            ),
          ],
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    zip.file(`De_Ma_${variant.code}.docx`, blob);
  }

  // Master answer key docx
  const keyChildren: (Paragraph | Table)[] = [];
  variants.forEach((variant, vIdx) => {
    if (vIdx > 0) keyChildren.push(new Paragraph({ children: [new PageBreak()] }));
    keyChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [txt(`MÃ ĐỀ ${variant.code}`, { bold: true, size: 28, color: '1D4ED8' })],
      }),
      ...buildAnswerKeySection(
        variant.mc.map((q) => OPTION_LETTERS[q.displayCorrectIndex]),
        variant.tf.map((q) =>
          q.displayStatements.map((s) => `${s.id}:${s.isTrue ? 'Đ' : 'S'}`).join('  '),
        ),
        variant.short.map((q, idx) => ({ num: idx + 1, answer: q.shortAnswer ?? '' })),
        variant.essay.map((q, idx) => ({
          num: idx + 1,
          answer: q.essayAnswer ?? '',
          score: totals.essayUnitScore,
        })),
        scores,
      ),
    );
  });

  const answerDoc = new Document({ sections: [{ properties: {}, children: keyChildren }] });
  zip.file('Dap_An_Tat_Ca_Ma_De.docx', await Packer.toBlob(answerDoc));

  // CSV answer matrix for quick grading/Excel import
  const maxMc = Math.max(0, ...variants.map((v) => v.mc.length));
  const csvRows: string[] = [];
  csvRows.push(['Mã đề', ...Array.from({ length: maxMc }, (_, i) => `Câu ${i + 1}`)].join(','));
  for (const variant of variants) {
    csvRows.push(
      [variant.code, ...variant.mc.map((q) => OPTION_LETTERS[q.displayCorrectIndex])].join(','),
    );
  }
  zip.file('Bang_Dap_An_TN.csv', '\uFEFF' + csvRows.join('\n'));

  return zip.generateAsync({ type: 'blob' });
}

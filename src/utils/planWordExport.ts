import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  PageBreak,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { PlanRow, PpctPeriodRow, TeachingPlanMeta } from '../types/plan';

const FONT = 'Times New Roman';
const BORDER = { style: BorderStyle.SINGLE, size: 4, color: '333333' };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };

function r(text: string, opts: { bold?: boolean; italics?: boolean; size?: number; color?: string } = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? 20, // 10pt for wide landscape official tables
    bold: opts.bold,
    italics: opts.italics,
    color: opts.color,
  });
}

function c(
  text: string,
  opts: {
    bold?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    shading?: string;
    size?: number;
    widthPct?: number;
  } = {},
) {
  return new TableCell({
    borders: BORDERS,
    shading: opts.shading
      ? { type: ShadingType.CLEAR, color: 'auto', fill: opts.shading }
      : undefined,
    width: opts.widthPct
      ? { size: opts.widthPct, type: WidthType.PERCENTAGE }
      : undefined,
    margins: { top: 55, bottom: 55, left: 65, right: 65 },
    children: [
      new Paragraph({
        alignment: opts.align ?? AlignmentType.LEFT,
        spacing: { before: 20, after: 20 },
        children: [r(text, { bold: opts.bold, size: opts.size ?? 19 })],
      }),
    ],
  });
}

/**
 * Export combined CV 5512 Appendix 1 (Tổ chuyên môn) + Appendix 3 (Giáo viên / PPCT)
 * as a Landscape A4 Word (.docx) document.
 */
export async function buildTeachingPlanWordBlob(
  meta: TeachingPlanMeta,
  rows: PlanRow[],
  ppctRows: PpctPeriodRow[],
): Promise<Blob> {
  const showIntegration = meta.showNls || meta.showAi;

  const appendix1HeaderCells = [
    c('STT', { bold: true, align: AlignmentType.CENTER, shading: 'EEF2FF', widthPct: 5 }),
    c('Học kì', { bold: true, align: AlignmentType.CENTER, shading: 'EEF2FF', widthPct: 6 }),
    c('Bài học / Chủ đề', { bold: true, shading: 'EEF2FF', widthPct: showIntegration ? 20 : 25 }),
    c('Số tiết', { bold: true, align: AlignmentType.CENTER, shading: 'EEF2FF', widthPct: 6 }),
    c('Thời điểm (Tuần)', { bold: true, align: AlignmentType.CENTER, shading: 'EEF2FF', widthPct: 9 }),
    c('Yêu cầu cần đạt', { bold: true, shading: 'EEF2FF', widthPct: showIntegration ? 22 : 29 }),
    c('Thiết bị dạy học', { bold: true, shading: 'EEF2FF', widthPct: showIntegration ? 14 : 20 }),
    ...(showIntegration
      ? [c('Tích hợp NLS / Giáo dục AI', { bold: true, shading: 'EEF2FF', widthPct: 18 })]
      : []),
  ];

  const appendix1Rows = [
    new TableRow({ tableHeader: true, children: appendix1HeaderCells }),
    ...rows.map((row, idx) => {
      const integParts: string[] = [];
      if (meta.showNls && row.nlsCode.trim()) integParts.push(`NLS: ${row.nlsCode.trim()}`);
      if (meta.showAi && row.aiNote.trim()) integParts.push(`AI: ${row.aiNote.trim()}`);
      const weekStr =
        row.startWeek === row.endWeek
          ? `Tuần ${row.startWeek}`
          : `Tuần ${row.startWeek}–${row.endWeek}`;

      return new TableRow({
        children: [
          c(String(idx + 1), { align: AlignmentType.CENTER }),
          c(row.semester === 'HK1' ? 'HK I' : 'HK II', { align: AlignmentType.CENTER }),
          c(row.title, { bold: row.kind === 'exam' }),
          c(String(row.periods), { align: AlignmentType.CENTER }),
          c(weekStr, { align: AlignmentType.CENTER }),
          c(row.yccd),
          c(row.equipment),
          ...(showIntegration ? [c(integParts.join('\n') || '—')] : []),
        ],
      });
    }),
  ];

  const appendix3HeaderCells = [
    c('Tiết PPCT', { bold: true, align: AlignmentType.CENTER, shading: 'EEF2FF', widthPct: 8 }),
    c('Tuần', { bold: true, align: AlignmentType.CENTER, shading: 'EEF2FF', widthPct: 7 }),
    c('Học kì', { bold: true, align: AlignmentType.CENTER, shading: 'EEF2FF', widthPct: 7 }),
    c('Tên bài dạy', { bold: true, shading: 'EEF2FF', widthPct: showIntegration ? 28 : 38 }),
    c('Thiết bị dạy học', { bold: true, shading: 'EEF2FF', widthPct: showIntegration ? 18 : 24 }),
    c('Địa điểm', { bold: true, shading: 'EEF2FF', widthPct: 14 }),
    ...(showIntegration
      ? [c('Tích hợp NLS / Giáo dục AI', { bold: true, shading: 'EEF2FF', widthPct: 18 })]
      : []),
  ];

  const appendix3Rows = [
    new TableRow({ tableHeader: true, children: appendix3HeaderCells }),
    ...ppctRows.map((p) => {
      const integParts: string[] = [];
      if (meta.showNls && p.nlsCode.trim()) integParts.push(`NLS: ${p.nlsCode.trim()}`);
      if (meta.showAi && p.aiNote.trim()) integParts.push(`AI: ${p.aiNote.trim()}`);
      return new TableRow({
        children: [
          c(String(p.periodNumber), { align: AlignmentType.CENTER, bold: true }),
          c(`Tuần ${p.week}`, { align: AlignmentType.CENTER }),
          c(p.semester === 'HK1' ? 'HK I' : 'HK II', { align: AlignmentType.CENTER }),
          c(p.title, { bold: p.kind === 'exam' }),
          c(p.equipment),
          c(p.location),
          ...(showIntegration ? [c(integParts.join('\n') || '—')] : []),
        ],
      });
    }),
  ];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              orientation: PageOrientation.LANDSCAPE,
            },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 30 },
            children: [r(meta.department.toUpperCase(), { size: 22 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 30 },
            children: [r(`${meta.school.toUpperCase()} — ${meta.team.toUpperCase()}`, { bold: true, size: 22 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 80, after: 40 },
            children: [r('PHỤ LỤC 1: KẾ HOẠCH DẠY HỌC CỦA TỔ CHUYÊN MÔN', { bold: true, size: 26, color: '1D4ED8' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [
              r(
                `Môn: ${meta.subject} · Lớp: ${meta.grade} · Bộ sách: ${meta.textbook} · Năm học: ${meta.academicYear}`,
                { italics: true, size: 22 },
              ),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: appendix1Rows,
          }),
          new Paragraph({ children: [new PageBreak()] }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 40 },
            children: [r('PHỤ LỤC 3: KẾ HOẠCH GIÁO DỤC CỦA GIÁO VIÊN (PPCT TỪNG TIẾT)', { bold: true, size: 26, color: '1D4ED8' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [
              r(
                `Giáo viên: ${meta.teacher} · Môn: ${meta.subject} ${meta.grade} · Tổng: ${ppctRows.length} tiết / ${meta.totalWeeks} tuần`,
                { italics: true, size: 22 },
              ),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: appendix3Rows,
          }),
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}

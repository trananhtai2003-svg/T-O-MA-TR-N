import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { LESSONS } from '../data/curriculum';
import {
  PlanRow,
  PlanRowKind,
  SemesterCode,
  TeachingPlanMeta,
} from '../types/plan';
import { downloadBlob } from '../utils/matrixLogic';
import {
  buildPlanCsv,
  computePlanSummary,
  deriveAppendix3FromAppendix1,
  getLessonIdsForExamCheckpoint,
  getNextWeekRange,
} from '../utils/planLogic';
import { buildTeachingPlanWordBlob } from '../utils/planWordExport';

interface TeachingPlanViewProps {
  meta: TeachingPlanMeta;
  rows: PlanRow[];
  onChangeMeta: (patch: Partial<TeachingPlanMeta>) => void;
  onChangeRows: (rows: PlanRow[]) => void;
  onResetDefault: () => void;
  onCreateExamForLessons: (lessonIds: string[], title: string) => void;
  onNotify: (message: string) => void;
}

type PlanSubTab = 'appendix1' | 'appendix3' | 'checkpoints';

const KIND_LABELS: Record<PlanRowKind, string> = {
  lesson: 'Bài học',
  review: 'Ôn tập',
  exam: 'Kiểm tra định kì',
};

const EMPTY_FORM = {
  semester: 'HK1' as SemesterCode,
  kind: 'lesson' as PlanRowKind,
  title: '',
  periods: 1,
  startWeek: 1,
  endWeek: 1,
  yccd: '',
  equipment: 'Máy chiếu, phiếu học tập',
  location: 'Phòng học',
  nlsCode: '',
  aiNote: '',
  lessonId: '',
};

export function TeachingPlanView({
  meta,
  rows,
  onChangeMeta,
  onChangeRows,
  onResetDefault,
  onCreateExamForLessons,
  onNotify,
}: TeachingPlanViewProps) {
  const [subTab, setSubTab] = useState<PlanSubTab>('appendix1');
  const [semesterFilter, setSemesterFilter] = useState<'ALL' | SemesterCode>('ALL');
  const [exportingWord, setExportingWord] = useState(false);

  // Add / Edit modal form state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const ppctRows = useMemo(() => deriveAppendix3FromAppendix1(rows), [rows]);
  const summary = useMemo(
    () => computePlanSummary(rows, ppctRows, meta.totalWeeks),
    [rows, ppctRows, meta.totalWeeks],
  );

  const filteredAppendix1 = useMemo(
    () =>
      semesterFilter === 'ALL'
        ? rows
        : rows.filter((r) => r.semester === semesterFilter),
    [rows, semesterFilter],
  );

  const filteredAppendix3 = useMemo(
    () =>
      semesterFilter === 'ALL'
        ? ppctRows
        : ppctRows.filter((p) => p.semester === semesterFilter),
    [ppctRows, semesterFilter],
  );

  const examCheckpoints = useMemo(
    () => rows.filter((r) => r.kind === 'exam'),
    [rows],
  );

  const openAddModal = () => {
    const suggested = getNextWeekRange(rows, 1);
    setEditingRowId(null);
    setForm({
      ...EMPTY_FORM,
      semester: suggested.semester,
      startWeek: suggested.startWeek,
      endWeek: suggested.endWeek,
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (row: PlanRow) => {
    setEditingRowId(row.id);
    setForm({
      semester: row.semester,
      kind: row.kind,
      title: row.title,
      periods: row.periods,
      startWeek: row.startWeek,
      endWeek: row.endWeek,
      yccd: row.yccd,
      equipment: row.equipment,
      location: row.location,
      nlsCode: row.nlsCode,
      aiNote: row.aiNote,
      lessonId: row.lessonId ?? '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveRow = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim()) {
      setFormError('Vui lòng nhập tên bài học / chủ đề.');
      return;
    }
    if (form.endWeek < form.startWeek) {
      setFormError('Tuần kết thúc phải lớn hơn hoặc bằng tuần bắt đầu.');
      return;
    }

    const matchedLesson = form.lessonId
      ? LESSONS.find((l) => l.id === form.lessonId)
      : undefined;

    if (editingRowId) {
      const next = rows.map((row) =>
        row.id === editingRowId
          ? {
              ...row,
              semester: form.semester,
              kind: form.kind,
              title: form.title.trim(),
              periods: Math.max(1, Math.floor(form.periods || 1)),
              startWeek: Math.max(1, Math.floor(form.startWeek || 1)),
              endWeek: Math.max(1, Math.floor(form.endWeek || 1)),
              yccd: form.yccd.trim(),
              equipment: form.equipment.trim(),
              location: form.location.trim(),
              nlsCode: form.nlsCode.trim(),
              aiNote: form.aiNote.trim(),
              lessonId: matchedLesson?.id,
              topicId: matchedLesson?.topicId ?? row.topicId,
            }
          : row,
      );
      onChangeRows(next);
      onNotify('Đã cập nhật dòng kế hoạch và tự động đồng bộ Phụ lục 3.');
    } else {
      const newRow: PlanRow = {
        id: `pl_custom_${Date.now()}`,
        semester: form.semester,
        kind: form.kind,
        title: form.title.trim(),
        periods: Math.max(1, Math.floor(form.periods || 1)),
        startWeek: Math.max(1, Math.floor(form.startWeek || 1)),
        endWeek: Math.max(1, Math.floor(form.endWeek || 1)),
        yccd: form.yccd.trim(),
        equipment: form.equipment.trim(),
        location: form.location.trim(),
        nlsCode: form.nlsCode.trim(),
        aiNote: form.aiNote.trim(),
        lessonId: matchedLesson?.id,
        topicId: matchedLesson?.topicId,
      };
      onChangeRows([...rows, newRow]);
      onNotify('Đã thêm bài mới vào kế hoạch và đồng bộ Phụ lục 3.');
    }
    setModalOpen(false);
  };

  const handleDeleteRow = (id: string) => {
    onChangeRows(rows.filter((r) => r.id !== id));
    onNotify('Đã xóa mục khỏi kế hoạch dạy học.');
  };

  const handleMoveRow = (id: string, direction: -1 | 1) => {
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= rows.length) return;
    const next = [...rows];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    onChangeRows(next);
  };

  const handleExportWord = async () => {
    setExportingWord(true);
    try {
      const blob = await buildTeachingPlanWordBlob(meta, rows, ppctRows);
      downloadBlob(
        blob,
        `ke_hoach_day_hoc_5512_${meta.subject.toLowerCase().replace(/\s+/g, '_')}_lop${meta.grade}.docx`,
      );
      onNotify('Đã xuất file Word (.docx) gồm cả Phụ lục 1 và Phụ lục 3.');
    } finally {
      setExportingWord(false);
    }
  };

  const handleExportCsv = () => {
    const mode = subTab === 'appendix3' ? 'appendix3' : 'appendix1';
    const csv = buildPlanCsv(rows, ppctRows, mode, {
      showNls: meta.showNls,
      showAi: meta.showAi,
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    downloadBlob(
      blob,
      `ke_hoach_${mode === 'appendix3' ? 'phu_luc_3_ppct' : 'phu_luc_1_to_cm'}.csv`,
    );
    onNotify(
      `Đã tải xuống bảng CSV (${mode === 'appendix3' ? 'Phụ lục 3 — PPCT' : 'Phụ lục 1 — Tổ CM'}).`,
    );
  };

  return (
    <div className="space-y-4">
      {/* Page Title & Action Row */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Kế hoạch dạy học (CV 5512)
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Phụ lục 1 (Tổ chuyên môn) · Phụ lục 3 (PPCT từng tiết) · Tích hợp Năng lực số (TT 02/2025) &amp; AI (QĐ 2422)
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục mẫu</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In / PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Xuất CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportWord}
            disabled={exportingWord}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:bg-slate-300 whitespace-nowrap cursor-pointer"
          >
            {exportingWord ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{exportingWord ? 'Đang xuất...' : 'Xuất Word (.docx)'}</span>
          </button>
        </div>
      </div>

      {/* Plan Metadata & Summary Strip */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="plan-school" className="block text-[11px] font-medium text-slate-500 mb-1">
              Trường
            </label>
            <input
              id="plan-school"
              type="text"
              value={meta.school}
              onChange={(e) => onChangeMeta({ school: e.target.value })}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="plan-team" className="block text-[11px] font-medium text-slate-500 mb-1">
              Tổ chuyên môn
            </label>
            <input
              id="plan-team"
              type="text"
              value={meta.team}
              onChange={(e) => onChangeMeta({ team: e.target.value })}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="plan-teacher" className="block text-[11px] font-medium text-slate-500 mb-1">
              Giáo viên phụ trách
            </label>
            <input
              id="plan-teacher"
              type="text"
              value={meta.teacher}
              onChange={(e) => onChangeMeta({ teacher: e.target.value })}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-slate-900"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="plan-textbook" className="block text-[11px] font-medium text-slate-500 mb-1">
              Bộ sách giáo khoa
            </label>
            <select
              id="plan-textbook"
              value={meta.textbook}
              onChange={(e) =>
                onChangeMeta({
                  textbook: e.target.value as TeachingPlanMeta['textbook'],
                })
              }
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-900"
            >
              <option value="Kết nối tri thức">Kết nối tri thức</option>
              <option value="Chân trời sáng tạo">Chân trời sáng tạo</option>
              <option value="Cánh Diều">Cánh Diều</option>
            </select>
          </div>
          <div>
            <label htmlFor="plan-year" className="block text-[11px] font-medium text-slate-500 mb-1">
              Năm học
            </label>
            <input
              id="plan-year"
              type="text"
              value={meta.academicYear}
              onChange={(e) => onChangeMeta({ academicYear: e.target.value })}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="plan-weeks" className="block text-[11px] font-medium text-slate-500 mb-1">
              Tổng số tuần
            </label>
            <input
              id="plan-weeks"
              type="number"
              min={1}
              max={52}
              value={meta.totalWeeks}
              onChange={(e) =>
                onChangeMeta({
                  totalWeeks: Math.max(1, Math.min(52, Number(e.target.value) || 35)),
                })
              }
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-xs tabular-nums text-slate-900"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-600 tabular-nums">
            <span>
              Tổng: <strong className="text-slate-900">{summary.totalPeriods} tiết</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>
              HK I: <strong className="text-slate-900">{summary.hk1Periods} tiết</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>
              HK II: <strong className="text-slate-900">{summary.hk2Periods} tiết</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>
              Ôn tập/KT: <strong className="text-slate-900">{summary.reviewPeriods + summary.examPeriods} tiết</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            {summary.isSynced ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Đồng bộ 100% giữa Phụ lục 1 và Phụ lục 3
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                <AlertTriangle className="w-3.5 h-3.5" />
                {summary.warnings[0]}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={meta.showNls}
                onChange={() => onChangeMeta({ showNls: !meta.showNls })}
                className="w-3.5 h-3.5 rounded border-slate-300 text-blue-700"
              />
              <span>Tích hợp NLS (TT 02/2025)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={meta.showAi}
                onChange={() => onChangeMeta({ showAi: !meta.showAi })}
                className="w-3.5 h-3.5 rounded border-slate-300 text-blue-700"
              />
              <span>Tích hợp AI (QĐ 2422)</span>
            </label>
          </div>
        </div>
      </section>

      {/* Sub-Tabs & Filter Bar */}
      <div className="no-print bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-1 p-1 bg-slate-100 rounded-lg w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setSubTab('appendix1')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors text-left sm:text-center whitespace-nowrap cursor-pointer ${
              subTab === 'appendix1'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Phụ lục 1 · Tổ chuyên môn ({rows.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('appendix3')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors text-left sm:text-center whitespace-nowrap cursor-pointer ${
              subTab === 'appendix3'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Phụ lục 3 · PPCT từng tiết ({ppctRows.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('checkpoints')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors text-left sm:text-center whitespace-nowrap cursor-pointer ${
              subTab === 'checkpoints'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kiểm tra định kì ({examCheckpoints.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {subTab !== 'checkpoints' && (
            <div className="flex items-center gap-1 p-1 bg-slate-50 border border-slate-200 rounded-lg text-xs">
              {(['ALL', 'HK1', 'HK2'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSemesterFilter(code)}
                  className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                    semesterFilter === code
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {code === 'ALL' ? 'Cả năm' : code === 'HK1' ? 'HK I' : 'HK II'}
                </button>
              ))}
            </div>
          )}

          {subTab === 'appendix1' && (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm bài / hoạt động</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tab 1: Appendix 1 (Tổ chuyên môn) */}
      {subTab === 'appendix1' && (
        <section className="print-only-area bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="hidden print:block text-center py-4">
            <div className="text-xs uppercase">{meta.department} — {meta.school}</div>
            <h2 className="text-lg font-bold uppercase mt-1">
              PHỤ LỤC 1: KẾ HOẠCH DẠY HỌC CỦA TỔ CHUYÊN MÔN
            </h2>
            <div className="text-xs italic">
              Môn: {meta.subject} Lớp {meta.grade} · Bộ sách: {meta.textbook} · Năm học: {meta.academicYear}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs min-w-[980px]">
              <thead>
                <tr className="bg-slate-50 text-slate-700">
                  <th className="border-b border-r border-slate-200 px-2 py-2.5 w-10 text-center font-semibold">
                    STT
                  </th>
                  <th className="border-b border-r border-slate-200 px-2 py-2.5 w-14 text-center font-semibold">
                    Học kì
                  </th>
                  <th className="border-b border-r border-slate-200 px-3 py-2.5 w-56 text-left font-semibold">
                    Bài học / Chủ đề
                  </th>
                  <th className="border-b border-r border-slate-200 px-2 py-2.5 w-14 text-center font-semibold">
                    Số tiết
                  </th>
                  <th className="border-b border-r border-slate-200 px-2 py-2.5 w-24 text-center font-semibold">
                    Thời điểm
                  </th>
                  <th className="border-b border-r border-slate-200 px-3 py-2.5 text-left font-semibold min-w-[230px]">
                    Yêu cầu cần đạt
                  </th>
                  <th className="border-b border-r border-slate-200 px-3 py-2.5 w-44 text-left font-semibold">
                    Thiết bị &amp; Địa điểm
                  </th>
                  {(meta.showNls || meta.showAi) && (
                    <th className="border-b border-r border-slate-200 px-3 py-2.5 w-52 text-left font-semibold">
                      {meta.showNls && meta.showAi
                        ? 'Tích hợp (NLS / AI)'
                        : meta.showNls
                          ? 'Tích hợp Năng lực số'
                          : 'Tích hợp Giáo dục AI'}
                    </th>
                  )}
                  <th className="no-print border-b border-slate-200 px-2 py-2.5 w-28 text-center font-semibold">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAppendix1.map((row, idx) => {
                  const fullIdx = rows.findIndex((r) => r.id === row.id);
                  const weekText =
                    row.startWeek === row.endWeek
                      ? `Tuần ${row.startWeek}`
                      : `Tuần ${row.startWeek}–${row.endWeek}`;
                  const isExam = row.kind === 'exam';
                  const isReview = row.kind === 'review';

                  return (
                    <tr
                      key={row.id}
                      className={`align-top transition-colors ${
                        isExam
                          ? 'bg-amber-50/60'
                          : isReview
                            ? 'bg-slate-50/70'
                            : 'hover:bg-slate-50/50'
                      }`}
                    >
                      <td className="border-r border-slate-200 px-2 py-2.5 text-center tabular-nums text-slate-600">
                        {idx + 1}
                      </td>
                      <td className="border-r border-slate-200 px-2 py-2.5 text-center font-medium text-slate-700 whitespace-nowrap">
                        {row.semester === 'HK1' ? 'HK I' : 'HK II'}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5">
                        <div className="font-semibold text-slate-900 leading-snug">
                          {row.title}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {KIND_LABELS[row.kind]}
                        </div>
                      </td>
                      <td className="border-r border-slate-200 px-2 py-2.5 text-center font-semibold tabular-nums text-slate-900">
                        {row.periods}
                      </td>
                      <td className="border-r border-slate-200 px-2 py-2.5 text-center tabular-nums text-slate-700 whitespace-nowrap">
                        {weekText}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-slate-700 leading-relaxed">
                        {row.yccd || <span className="text-slate-400">—</span>}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-slate-700 leading-snug">
                        <div>{row.equipment || '—'}</div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          Địa điểm: {row.location}
                        </div>
                      </td>
                      {(meta.showNls || meta.showAi) && (
                        <td className="border-r border-slate-200 px-3 py-2.5 space-y-1 leading-snug">
                          {meta.showNls && row.nlsCode && (
                            <div className="text-blue-800">
                              <strong>NLS:</strong> {row.nlsCode}
                            </div>
                          )}
                          {meta.showAi && row.aiNote && (
                            <div className="text-emerald-800">
                              <strong>AI:</strong> {row.aiNote}
                            </div>
                          )}
                          {!((meta.showNls && row.nlsCode) || (meta.showAi && row.aiNote)) && (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      )}
                      <td className="no-print px-2 py-2.5 text-center">
                        <div className="inline-flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => handleMoveRow(row.id, -1)}
                            disabled={fullIdx === 0}
                            aria-label={`Di chuyển lên ${row.title}`}
                            className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveRow(row.id, 1)}
                            disabled={fullIdx === rows.length - 1}
                            aria-label={`Di chuyển xuống ${row.title}`}
                            className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(row)}
                            aria-label={`Sửa ${row.title}`}
                            className="p-1 rounded text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(row.id)}
                            aria-label={`Xóa ${row.title}`}
                            className="p-1 rounded text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Sub-Tab 2: Appendix 3 (PPCT từng tiết — Auto-synced) */}
      {subTab === 'appendix3' && (
        <section className="print-only-area bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-800">
              Phụ lục 3 — Phân phối chương trình chi tiết từng tiết (tự động đồng bộ từ Phụ lục 1)
            </span>
            <span className="text-slate-500 tabular-nums">
              Giáo viên: {meta.teacher} · Hiển thị {filteredAppendix3.length} tiết
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs min-w-[900px]">
              <thead>
                <tr className="bg-white text-slate-700 border-b border-slate-200">
                  <th className="border-r border-slate-200 px-2 py-2.5 w-20 text-center font-semibold">
                    Tiết PPCT
                  </th>
                  <th className="border-r border-slate-200 px-2 py-2.5 w-20 text-center font-semibold">
                    Tuần
                  </th>
                  <th className="border-r border-slate-200 px-2 py-2.5 w-16 text-center font-semibold">
                    Học kì
                  </th>
                  <th className="border-r border-slate-200 px-3 py-2.5 text-left font-semibold">
                    Tên bài dạy
                  </th>
                  <th className="border-r border-slate-200 px-3 py-2.5 w-52 text-left font-semibold">
                    Thiết bị dạy học
                  </th>
                  <th className="border-r border-slate-200 px-3 py-2.5 w-36 text-left font-semibold">
                    Địa điểm dạy học
                  </th>
                  {(meta.showNls || meta.showAi) && (
                    <th className="px-3 py-2.5 w-56 text-left font-semibold">
                      {meta.showNls && meta.showAi
                        ? 'Tích hợp NLS / AI'
                        : meta.showNls
                          ? 'Tích hợp Năng lực số'
                          : 'Tích hợp Giáo dục AI'}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAppendix3.map((p) => (
                  <tr
                    key={`${p.sourceRowId}-${p.periodNumber}`}
                    className={
                      p.kind === 'exam'
                        ? 'bg-amber-50/60'
                        : p.kind === 'review'
                          ? 'bg-slate-50/70'
                          : 'hover:bg-slate-50/40'
                    }
                  >
                    <td className="border-r border-slate-200 px-2 py-2 text-center font-semibold tabular-nums text-blue-800">
                      Tiết {p.periodNumber}
                    </td>
                    <td className="border-r border-slate-200 px-2 py-2 text-center tabular-nums text-slate-700">
                      Tuần {p.week}
                    </td>
                    <td className="border-r border-slate-200 px-2 py-2 text-center text-slate-600">
                      {p.semester === 'HK1' ? 'HK I' : 'HK II'}
                    </td>
                    <td className="border-r border-slate-200 px-3 py-2 font-medium text-slate-900">
                      {p.title}
                    </td>
                    <td className="border-r border-slate-200 px-3 py-2 text-slate-700">
                      {p.equipment || '—'}
                    </td>
                    <td className="border-r border-slate-200 px-3 py-2 text-slate-700">
                      {p.location}
                    </td>
                    {(meta.showNls || meta.showAi) && (
                      <td className="px-3 py-2 space-y-0.5 text-slate-700">
                        {meta.showNls && p.nlsCode && (
                          <div className="text-blue-800">NLS: {p.nlsCode}</div>
                        )}
                        {meta.showAi && p.aiNote && (
                          <div className="text-emerald-800">AI: {p.aiNote}</div>
                        )}
                        {!((meta.showNls && p.nlsCode) || (meta.showAi && p.aiNote)) && (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Sub-Tab 3: Periodic Exam Checkpoints linked to CV 7991 Exam Builder */}
      {subTab === 'checkpoints' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {examCheckpoints.map((examRow) => {
            const lessonIds = getLessonIdsForExamCheckpoint(rows, examRow.id);
            const matchedLessons = LESSONS.filter((l) => lessonIds.includes(l.id));
            return (
              <div
                key={examRow.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                    <span>{examRow.semester === 'HK1' ? 'Học kì I' : 'Học kì II'}</span>
                    <span>Tuần {examRow.startWeek}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {examRow.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {examRow.yccd}
                  </p>
                  <div className="pt-2 border-t border-slate-100">
                    <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
                      Phạm vi bài học tự động liên kết ({matchedLessons.length} bài):
                    </div>
                    <ul className="text-xs text-slate-700 space-y-1">
                      {matchedLessons.length > 0 ? (
                        matchedLessons.map((l) => (
                          <li key={l.id}>- {l.title}</li>
                        ))
                      ) : (
                        <li className="text-slate-400">Chưa có bài học gắn mã trong học kì này.</li>
                      )}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onCreateExamForLessons(
                      lessonIds,
                      `ĐỀ ${examRow.title.toUpperCase()}`,
                    )
                  }
                  disabled={matchedLessons.length === 0}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:bg-slate-300 transition-colors cursor-pointer"
                >
                  <span>Lập ma trận &amp; đề kiểm tra (CV 7991)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </section>
      )}

      {/* Add / Edit Plan Row Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingRowId ? 'Chỉnh sửa bài học trong kế hoạch' : 'Thêm bài học vào kế hoạch'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSaveRow}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                {editingRowId ? 'Cập nhật dòng kế hoạch' : 'Thêm bài học / hoạt động mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Đóng biểu mẫu"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Học kì</label>
                  <select
                    value={form.semester}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, semester: e.target.value as SemesterCode }))
                    }
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="HK1">Học kì I</option>
                    <option value="HK2">Học kì II</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Phân loại</label>
                  <select
                    value={form.kind}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, kind: e.target.value as PlanRowKind }))
                    }
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="lesson">Bài học</option>
                    <option value="review">Ôn tập</option>
                    <option value="exam">Kiểm tra định kì</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Liên kết bài (tùy chọn)</label>
                  <select
                    value={form.lessonId}
                    onChange={(e) => {
                      const l = LESSONS.find((item) => item.id === e.target.value);
                      setForm((prev) => ({
                        ...prev,
                        lessonId: e.target.value,
                        title: prev.title || l?.title || '',
                      }));
                    }}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="">-- Không liên kết --</option>
                    {LESSONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.code} — {l.title.replace(`${l.code}. `, '')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="plan-row-title" className="block font-medium text-slate-700 mb-1">
                  Tên bài học / chủ đề
                </label>
                <input
                  id="plan-row-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Ví dụ: Thực hành tổng hợp cuối năm"
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Số tiết</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={form.periods}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        periods: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Tuần bắt đầu</label>
                  <input
                    type="number"
                    min={1}
                    max={52}
                    value={form.startWeek}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        startWeek: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Tuần kết thúc</label>
                  <input
                    type="number"
                    min={1}
                    max={52}
                    value={form.endWeek}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        endWeek: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Yêu cầu cần đạt (YCCĐ)
                </label>
                <textarea
                  rows={2}
                  value={form.yccd}
                  onChange={(e) => setForm((prev) => ({ ...prev, yccd: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Thiết bị dạy học
                  </label>
                  <input
                    type="text"
                    value={form.equipment}
                    onChange={(e) => setForm((prev) => ({ ...prev, equipment: e.target.value }))}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Địa điểm dạy học
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-blue-800 mb-1">
                    Tích hợp Năng lực số (TT 02/2025)
                  </label>
                  <input
                    type="text"
                    value={form.nlsCode}
                    onChange={(e) => setForm((prev) => ({ ...prev, nlsCode: e.target.value }))}
                    placeholder="VD: 1.1.TC1a — Nhận diện dữ liệu số"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-medium text-emerald-800 mb-1">
                    Tích hợp Giáo dục AI (QĐ 2422)
                  </label>
                  <input
                    type="text"
                    value={form.aiNote}
                    onChange={(e) => setForm((prev) => ({ ...prev, aiNote: e.target.value }))}
                    placeholder="VD: So sánh tìm kiếm & đặt prompt"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-red-700 font-medium">{formError}</p>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer"
              >
                {editingRowId ? 'Lưu thay đổi' : 'Thêm vào kế hoạch'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

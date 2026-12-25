import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, RotateCcw } from 'lucide-react';
import { LESSONS, TOPICS } from './data/curriculum';
import {
  CUSTOM_QUESTIONS_STORAGE_KEY,
  DEFAULT_QUESTION_BANK,
  SAVED_EXAMS_STORAGE_KEY,
} from './data/questionBank';
import {
  AppTab,
  CognitiveLevel,
  ExamConfig,
  MatrixAllocations,
  Question,
  QuestionType,
  SavedExamRecord,
  ScoreConfig,
  SelectedQuestions,
  TargetCounts,
  WizardStep,
} from './types/exam';
import {
  autoDistributeMatrix,
  buildLatexExport,
  computeMatrixTotals,
  createShuffledVariants,
  downloadBlob,
  emptyLessonAllocation,
  generateVariantCodes,
  selectQuestionsForMatrix,
} from './utils/matrixLogic';
import { buildCombinedWordBlob, buildShuffledZipBlob } from './utils/wordExport';
import { StepSetup } from './components/StepSetup';
import { StepMatrix } from './components/StepMatrix';
import { StepSpec } from './components/StepSpec';
import { StepExam } from './components/StepExam';
import { StepAnswer } from './components/StepAnswer';
import { StepResult } from './components/StepResult';
import { QuestionPickerModal } from './components/QuestionPickerModal';
import { QuestionBankManager } from './components/QuestionBankManager';
import { SavedExamsView } from './components/SavedExamsView';
import { GuideModal } from './components/GuideModal';
import { TeachingPlanView } from './components/TeachingPlanView';
import { PlanRow, TeachingPlanMeta } from './types/plan';
import {
  buildDefaultPlanRows,
  DEFAULT_PLAN_META,
  TEACHING_PLAN_STORAGE_KEY,
} from './utils/planLogic';

const DEFAULT_CONFIG: ExamConfig = {
  grade: '6',
  subject: 'Tin học',
  title: 'ĐỀ KIỂM TRA',
  durationMinutes: 45,
  department: 'SỞ GIÁO DỤC VÀ ĐÀO TẠO',
  school: 'TRƯỜNG THCS ...........',
  academicYear: '2025 - 2026',
  variantCount: 4,
  variantCodes: ['001', '002', '003', '004'],
  showCompetence: true,
  showAnswersInPreview: false,
};

const DEFAULT_TARGETS: TargetCounts = {
  mc: 12,
  tf: 4,
  short: 0,
  essay: 3,
};

const DEFAULT_SCORES: ScoreConfig = {
  mcPerQuestion: 0.25,
  tfPerQuestion: 1.0,
  shortPerQuestion: 0.25,
  essayTotal: 3.0,
};

const WIZARD_STEPS: { step: WizardStep; label: string }[] = [
  { step: 1, label: 'Chọn Lớp/Môn' },
  { step: 2, label: 'Ma Trận' },
  { step: 3, label: 'Đặc Tả' },
  { step: 4, label: 'Tạo Đề' },
  { step: 5, label: 'Đáp Án' },
  { step: 6, label: 'Kết Quả' },
];

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('builder');
  const [step, setStep] = useState<WizardStep>(1);
  const [config, setConfig] = useState<ExamConfig>(DEFAULT_CONFIG);
  const [targets, setTargets] = useState<TargetCounts>(DEFAULT_TARGETS);
  const [scores, setScores] = useState<ScoreConfig>(DEFAULT_SCORES);
  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>([]);
  const [allocations, setAllocations] = useState<MatrixAllocations>({});
  const [selectedQuestions, setSelectedQuestions] = useState<SelectedQuestions>({
    mc: [],
    tf: [],
    short: [],
    essay: [],
  });
  const [activeVariantCode, setActiveVariantCode] = useState<string>('origin');
  const [pickerLessonId, setPickerLessonId] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [customQuestions, setCustomQuestions] = useState<Question[]>(() =>
    readJsonStorage<Question[]>(CUSTOM_QUESTIONS_STORAGE_KEY, []),
  );
  const [savedExams, setSavedExams] = useState<SavedExamRecord[]>(() =>
    readJsonStorage<SavedExamRecord[]>(SAVED_EXAMS_STORAGE_KEY, []),
  );
  const [planState, setPlanState] = useState<{
    meta: TeachingPlanMeta;
    rows: PlanRow[];
  }>(() =>
    readJsonStorage(TEACHING_PLAN_STORAGE_KEY, {
      meta: DEFAULT_PLAN_META,
      rows: buildDefaultPlanRows(),
    }),
  );

  const bankQuestions = useMemo(
    () => [...customQuestions, ...DEFAULT_QUESTION_BANK],
    [customQuestions],
  );

  // Persist custom questions and saved exams
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_QUESTIONS_STORAGE_KEY, JSON.stringify(customQuestions));
    } catch {
      // ignore quota error
    }
  }, [customQuestions]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_EXAMS_STORAGE_KEY, JSON.stringify(savedExams));
    } catch {
      // ignore quota error
    }
  }, [savedExams]);

  useEffect(() => {
    try {
      localStorage.setItem(TEACHING_PLAN_STORAGE_KEY, JSON.stringify(planState));
    } catch {
      // ignore quota error
    }
  }, [planState]);

  // Optional ?autostart=1 support to jump straight into a populated Matrix
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const initialLessons = ['b1', 'b2', 'b3', 'b4', 'b5'];
      const dist = autoDistributeMatrix(initialLessons, DEFAULT_QUESTION_BANK, DEFAULT_TARGETS);
      const picked = selectQuestionsForMatrix(initialLessons, dist, DEFAULT_QUESTION_BANK);
      setSelectedLessonIds(initialLessons);
      setAllocations(dist);
      setSelectedQuestions(picked);
      setStep(2);
    }
  }, []);

  // Keep viewport scrolled to top when switching tabs or wizard steps
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step, activeTab]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const totals = useMemo(
    () => computeMatrixTotals(selectedLessonIds, allocations, scores),
    [selectedLessonIds, allocations, scores],
  );

  const activeVariantCodes = useMemo(
    () => generateVariantCodes(config.variantCount, config.variantCodes),
    [config.variantCount, config.variantCodes],
  );

  const variants = useMemo(
    () => createShuffledVariants(selectedQuestions, activeVariantCodes),
    [selectedQuestions, activeVariantCodes],
  );

  const syncQuestionsWithMatrix = (
    nextLessonIds: string[],
    nextAllocations: MatrixAllocations,
    preserveExisting = true,
  ) => {
    const nextPicked = selectQuestionsForMatrix(
      nextLessonIds,
      nextAllocations,
      bankQuestions,
      preserveExisting ? selectedQuestions : undefined,
    );
    setSelectedQuestions(nextPicked);
  };

  const handleToggleLesson = (lessonId: string) => {
    const exists = selectedLessonIds.includes(lessonId);
    const nextIds = exists
      ? selectedLessonIds.filter((id) => id !== lessonId)
      : [...selectedLessonIds, lessonId];
    const nextAlloc: MatrixAllocations = { ...allocations };
    if (exists) {
      delete nextAlloc[lessonId];
    } else if (!nextAlloc[lessonId]) {
      nextAlloc[lessonId] = emptyLessonAllocation();
    }
    setSelectedLessonIds(nextIds);
    setAllocations(nextAlloc);
    syncQuestionsWithMatrix(nextIds, nextAlloc, true);
  };

  const handleToggleTopic = (topicId: string) => {
    const topicLessonIds = LESSONS.filter((l) => l.topicId === topicId).map((l) => l.id);
    const allSelected = topicLessonIds.every((id) => selectedLessonIds.includes(id));
    let nextIds: string[];
    const nextAlloc: MatrixAllocations = { ...allocations };

    if (allSelected) {
      nextIds = selectedLessonIds.filter((id) => !topicLessonIds.includes(id));
      topicLessonIds.forEach((id) => delete nextAlloc[id]);
    } else {
      const set = new Set([...selectedLessonIds, ...topicLessonIds]);
      nextIds = LESSONS.filter((l) => set.has(l.id)).map((l) => l.id);
      topicLessonIds.forEach((id) => {
        if (!nextAlloc[id]) nextAlloc[id] = emptyLessonAllocation();
      });
    }

    setSelectedLessonIds(nextIds);
    setAllocations(nextAlloc);
    syncQuestionsWithMatrix(nextIds, nextAlloc, true);
  };

  const handleQuickSelectTopic = (topicId: string) => {
    const topicLessonIds = LESSONS.filter((l) => l.topicId === topicId).map((l) => l.id);
    const nextSet = new Set([...selectedLessonIds, ...topicLessonIds]);
    const nextIds = LESSONS.filter((l) => nextSet.has(l.id)).map((l) => l.id);
    const nextAlloc = { ...allocations };
    topicLessonIds.forEach((id) => {
      if (!nextAlloc[id]) nextAlloc[id] = emptyLessonAllocation();
    });
    setSelectedLessonIds(nextIds);
    setAllocations(nextAlloc);
    syncQuestionsWithMatrix(nextIds, nextAlloc, true);
    setStep(2);
  };

  const handleUpdateCell = (
    lessonId: string,
    type: QuestionType,
    level: CognitiveLevel,
    value: number,
  ) => {
    const current = allocations[lessonId] ?? emptyLessonAllocation();
    const nextAlloc: MatrixAllocations = {
      ...allocations,
      [lessonId]: {
        ...current,
        [type]: {
          ...current[type],
          [level]: Math.max(0, Math.floor(value)),
        },
      },
    };
    setAllocations(nextAlloc);
    syncQuestionsWithMatrix(selectedLessonIds, nextAlloc, true);
  };

  const handleAutoDistribute = () => {
    if (selectedLessonIds.length === 0) return;
    const nextAlloc = autoDistributeMatrix(selectedLessonIds, bankQuestions, targets);
    setAllocations(nextAlloc);
    const nextPicked = selectQuestionsForMatrix(selectedLessonIds, nextAlloc, bankQuestions);
    setSelectedQuestions(nextPicked);
    const nextTotals = computeMatrixTotals(selectedLessonIds, nextAlloc, scores);
    showToast(
      `Đã dàn tự động ${nextTotals.totalQuestions} câu (${nextTotals.totalScore.toFixed(2)} điểm).`,
    );
  };

  const handleTogglePickedQuestion = (question: Question) => {
    const list = selectedQuestions[question.type];
    const exists = list.some((q) => q.id === question.id);
    const nextList = exists
      ? list.filter((q) => q.id !== question.id)
      : [...list, question];
    setSelectedQuestions((prev) => ({ ...prev, [question.type]: nextList }));
  };

  const handleAddCustomQuestion = (q: Question) => {
    setCustomQuestions((prev) => [q, ...prev]);
    showToast('Đã thêm câu hỏi mới vào kho câu hỏi.');
  };

  const handleDeleteCustomQuestion = (id: string) => {
    setCustomQuestions((prev) => prev.filter((q) => q.id !== id));
    setSelectedQuestions((prev) => ({
      mc: prev.mc.filter((q) => q.id !== id),
      tf: prev.tf.filter((q) => q.id !== id),
      short: prev.short.filter((q) => q.id !== id),
      essay: prev.essay.filter((q) => q.id !== id),
    }));
    showToast('Đã xóa câu hỏi tự thêm.');
  };

  const handleResetAll = () => {
    setConfig(DEFAULT_CONFIG);
    setTargets(DEFAULT_TARGETS);
    setScores(DEFAULT_SCORES);
    setSelectedLessonIds([]);
    setAllocations({});
    setSelectedQuestions({ mc: [], tf: [], short: [], essay: [] });
    setActiveVariantCode('origin');
    setStep(1);
    setActiveTab('builder');
    showToast('Đã làm mới để tạo đề kiểm tra mới.');
  };

  const handleExportZip = async () => {
    const blob = await buildShuffledZipBlob(config, variants, totals, scores);
    const safeTitle = config.title.toLowerCase().replace(/\s+/g, '_').replace(/[^\w-]/g, '');
    downloadBlob(blob, `bo_de_${safeTitle || 'kiem_tra'}_${variants.length}_made.zip`);
    showToast(`Đã tải xuống gói ZIP gồm ${variants.length} mã đề Word và bảng đáp án.`);
  };

  const handleExportWord = async () => {
    const blob = await buildCombinedWordBlob(
      config,
      TOPICS,
      LESSONS,
      selectedLessonIds,
      allocations,
      totals,
      selectedQuestions,
      scores,
    );
    const safeTitle = config.title.toLowerCase().replace(/\s+/g, '_').replace(/[^\w-]/g, '');
    downloadBlob(blob, `ho_so_7991_${safeTitle || 'kiem_tra'}.docx`);
    showToast('Đã xuất hồ sơ Word (.docx) đầy đủ theo chuẩn CV 7991.');
  };

  const handleExportLatex = () => {
    const tex = buildLatexExport(
      config,
      TOPICS,
      LESSONS,
      selectedQuestions,
      totals,
      scores,
    );
    const blob = new Blob([tex], { type: 'application/x-tex;charset=utf-8' });
    downloadBlob(blob, 'de_kiem_tra_7991.tex');
    showToast('Đã tải xuống tệp nguồn LaTeX (.tex).');
  };

  const handleSaveExam = () => {
    const record: SavedExamRecord = {
      id: `exam_${Date.now()}`,
      savedAt: new Date().toISOString(),
      config: { ...config, variantCodes: activeVariantCodes },
      selectedLessonIds: [...selectedLessonIds],
      allocations,
      targets,
      scores,
      questionIds: {
        mc: selectedQuestions.mc.map((q) => q.id),
        tf: selectedQuestions.tf.map((q) => q.id),
        short: selectedQuestions.short.map((q) => q.id),
        essay: selectedQuestions.essay.map((q) => q.id),
      },
      totalScore: totals.totalScore,
      totalQuestions: totals.totalQuestions,
    };
    setSavedExams((prev) => [record, ...prev]);
    showToast('Đã lưu đề kiểm tra vào mục Đề đã lưu.');
  };

  const handleLoadSavedExam = (record: SavedExamRecord) => {
    const byId = new Map(bankQuestions.map((q) => [q.id, q]));
    setConfig(record.config);
    setSelectedLessonIds(record.selectedLessonIds);
    setAllocations(record.allocations);
    setTargets(record.targets);
    setScores(record.scores);
    setSelectedQuestions({
      mc: record.questionIds.mc.map((id) => byId.get(id)).filter((q): q is Question => Boolean(q)),
      tf: record.questionIds.tf.map((id) => byId.get(id)).filter((q): q is Question => Boolean(q)),
      short: record.questionIds.short.map((id) => byId.get(id)).filter((q): q is Question => Boolean(q)),
      essay: record.questionIds.essay.map((id) => byId.get(id)).filter((q): q is Question => Boolean(q)),
    });
    setActiveTab('builder');
    setStep(6);
    showToast(`Đã mở lại "${record.config.title}".`);
  };

  const handleStepNavigate = (targetStep: WizardStep) => {
    if (targetStep >= 3 && totals.totalQuestions === 0) {
      showToast('Hãy chọn bài học và phân bổ ít nhất 1 câu hỏi ở bước Ma Trận.');
      return;
    }
    setStep(targetStep);
  };

  const handleCreateExamFromPlan = (lessonIds: string[], title: string) => {
    const validIds = LESSONS.filter((l) => lessonIds.includes(l.id)).map((l) => l.id);
    if (validIds.length === 0) return;
    const dist = autoDistributeMatrix(validIds, bankQuestions, targets);
    const picked = selectQuestionsForMatrix(validIds, dist, bankQuestions);
    setConfig((prev) => ({ ...prev, title }));
    setSelectedLessonIds(validIds);
    setAllocations(dist);
    setSelectedQuestions(picked);
    setActiveVariantCode('origin');
    setActiveTab('builder');
    setStep(2);
    showToast(`Đã nạp ${validIds.length} bài học từ kế hoạch dạy học vào Ma trận 7991.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: Brand — Nav Links — Primary Action */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('builder');
            }}
            className="text-lg font-bold tracking-tight text-blue-800 whitespace-nowrap shrink-0"
          >
            Ngân Hàng Đề 7991
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'builder'
                  ? 'border-blue-700 text-blue-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Tạo đề thi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('plan')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'plan'
                  ? 'border-blue-700 text-blue-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Kế hoạch dạy học
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bank')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'bank'
                  ? 'border-blue-700 text-blue-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Kho câu hỏi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'saved'
                  ? 'border-blue-700 text-blue-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Đề đã lưu
            </button>
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Hướng dẫn
            </button>
          </nav>

          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tạo mới</span>
          </button>
        </div>

        {/* Mobile Tab Row */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className={`whitespace-nowrap shrink-0 ${
              activeTab === 'builder' ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            Tạo đề thi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('plan')}
            className={`whitespace-nowrap shrink-0 ${
              activeTab === 'plan' ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            Kế hoạch
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bank')}
            className={`whitespace-nowrap shrink-0 ${
              activeTab === 'bank' ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            Kho câu hỏi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`whitespace-nowrap shrink-0 ${
              activeTab === 'saved' ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            Đề đã lưu
          </button>
          <button
            type="button"
            onClick={() => setShowGuide(true)}
            className="whitespace-nowrap shrink-0 text-slate-600"
          >
            Hướng dẫn
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-4 space-y-4">
        {activeTab === 'builder' && (
          <>
            {/* Intro Header + 6-Step Wizard Bar */}
            <div className="no-print space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    Tạo đề từ Ngân hàng câu hỏi
                  </h1>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Ma trận · Bản đặc tả · Đề kiểm tra · Trộn mã đề · Đáp án chuẩn Công văn 7991
                  </p>
                </div>
                {selectedLessonIds.length > 0 && (
                  <div className="text-xs text-slate-600 tabular-nums">
                    {config.subject} Lớp {config.grade} · {selectedLessonIds.length} bài học ·{' '}
                    <strong className="text-slate-900">{totals.totalQuestions} câu</strong> ·{' '}
                    <strong
                      className={
                        Math.abs(totals.totalScore - 10) < 0.01
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }
                    >
                      {totals.totalScore.toFixed(2)}đ
                    </strong>
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 flex items-center justify-between gap-4 overflow-x-auto">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {WIZARD_STEPS.map((item, idx) => {
                    const isActive = step === item.step;
                    const isDone = step > item.step;
                    return (
                      <div key={item.step} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStepNavigate(item.step)}
                          aria-current={isActive ? 'step' : undefined}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-blue-700 text-white'
                              : isDone
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-bold ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : isDone
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {isDone ? <Check className="w-3 h-3" /> : item.step}
                          </span>
                          <span>{item.label}</span>
                        </button>
                        {idx < WIZARD_STEPS.length - 1 && (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Làm Mới</span>
                </button>
              </div>
            </div>

            {/* Active Step Content */}
            {step === 1 && (
              <StepSetup
                config={config}
                bankQuestions={bankQuestions}
                selectedLessonCount={selectedLessonIds.length}
                onChangeConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
                onQuickSelectTopic={handleQuickSelectTopic}
                onNext={() => setStep(2)}
              />
            )}

            {step === 2 && (
              <StepMatrix
                selectedLessonIds={selectedLessonIds}
                allocations={allocations}
                totals={totals}
                targets={targets}
                scores={scores}
                bankQuestions={bankQuestions}
                onToggleLesson={handleToggleLesson}
                onToggleTopic={handleToggleTopic}
                onUpdateCell={handleUpdateCell}
                onChangeTargets={(patch) => setTargets((prev) => ({ ...prev, ...patch }))}
                onChangeScores={(patch) => setScores((prev) => ({ ...prev, ...patch }))}
                onAutoDistribute={handleAutoDistribute}
                onBack={() => setStep(1)}
                onNext={() => handleStepNavigate(3)}
              />
            )}

            {step === 3 && (
              <StepSpec
                selectedLessonIds={selectedLessonIds}
                allocations={allocations}
                selectedQuestions={selectedQuestions}
                showCompetence={config.showCompetence}
                onToggleCompetence={() =>
                  setConfig((prev) => ({ ...prev, showCompetence: !prev.showCompetence }))
                }
                onOpenPicker={(lessonId) => setPickerLessonId(lessonId)}
                onBack={() => setStep(2)}
                onNext={() => setStep(4)}
              />
            )}

            {step === 4 && (
              <StepExam
                config={config}
                selectedQuestions={selectedQuestions}
                variants={variants}
                totals={totals}
                scores={scores}
                activeVariantCode={activeVariantCode}
                onChangeConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
                onSelectVariant={setActiveVariantCode}
                onSwapQuestion={(lessonId) => setPickerLessonId(lessonId)}
                onExportZip={handleExportZip}
                onExportLatex={handleExportLatex}
                onBack={() => setStep(3)}
                onNext={() => setStep(5)}
              />
            )}

            {step === 5 && (
              <StepAnswer
                selectedQuestions={selectedQuestions}
                variants={variants}
                totals={totals}
                scores={scores}
                activeVariantCode={activeVariantCode}
                onSelectVariant={setActiveVariantCode}
                onBack={() => setStep(4)}
                onNext={() => setStep(6)}
              />
            )}

            {step === 6 && (
              <StepResult
                config={config}
                selectedLessonIds={selectedLessonIds}
                allocations={allocations}
                totals={totals}
                selectedQuestions={selectedQuestions}
                bankQuestions={bankQuestions}
                scores={scores}
                onExportWord={handleExportWord}
                onExportLatex={handleExportLatex}
                onSaveExam={handleSaveExam}
              />
            )}
          </>
        )}

        {activeTab === 'plan' && (
          <TeachingPlanView
            meta={planState.meta}
            rows={planState.rows}
            onChangeMeta={(patch) =>
              setPlanState((prev) => ({ ...prev, meta: { ...prev.meta, ...patch } }))
            }
            onChangeRows={(rows) => setPlanState((prev) => ({ ...prev, rows }))}
            onResetDefault={() => {
              setPlanState({ meta: DEFAULT_PLAN_META, rows: buildDefaultPlanRows() });
              showToast('Đã khôi phục kế hoạch dạy học Tin học 6 mẫu (35 tuần / 35 tiết).');
            }}
            onCreateExamForLessons={handleCreateExamFromPlan}
            onNotify={showToast}
          />
        )}

        {activeTab === 'bank' && (
          <QuestionBankManager
            bankQuestions={bankQuestions}
            onAddQuestion={handleAddCustomQuestion}
            onDeleteQuestion={handleDeleteCustomQuestion}
          />
        )}

        {activeTab === 'saved' && (
          <SavedExamsView
            savedExams={savedExams}
            onLoadExam={handleLoadSavedExam}
            onDeleteExam={(id) =>
              setSavedExams((prev) => prev.filter((item) => item.id !== id))
            }
            onStartNew={() => {
              handleResetAll();
            }}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Ngân Hàng Đề 7991 · Công cụ soạn đề kiểm tra định kì GDPT 2018</span>
          <span>Dữ liệu câu hỏi tự thêm và đề đã lưu được lưu trữ cục bộ trên trình duyệt</span>
        </div>
      </footer>

      {pickerLessonId && (
        <QuestionPickerModal
          lessonId={pickerLessonId}
          bankQuestions={bankQuestions}
          selectedQuestions={selectedQuestions}
          allocations={allocations}
          onToggleQuestion={handleTogglePickedQuestion}
          onClose={() => setPickerLessonId(null)}
        />
      )}

      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg max-w-sm whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

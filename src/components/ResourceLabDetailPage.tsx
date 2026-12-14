import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Code2,
  Copy,
  FileCode2,
  FileText,
  FileUp,
  Lock,
  Plus,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  ConductItem,
  LabMaterialItem,
  LabMaterialScope,
  LabMaterialType,
  ResourceLabModule,
} from '../types/academic';
import {
  formatDisplayDate,
  formatShortDate,
  getLayerStyle,
  getSubjectProgress,
} from '../utils/calendarUtils';
import { SubjectIcon } from './SubjectIcon';
import { AssessmentSchemeTable } from './AssessmentSchemeTable';
import {
  CODE_LANGUAGES,
  copyTextToClipboard,
  IdeCodeViewer,
} from './IdeCodeViewer';
import { formatFileSize, LocalPdfViewer } from './LocalPdfViewer';

interface ResourceLabDetailPageProps {
  todayIso: string;
  activeProfileName: string;
  modules: ResourceLabModule[];
  sharedMaterialsMap: Record<string, LabMaterialItem[]>;
  selectedModuleId: string;
  initialMaterialTarget?: { materialId: string; scope: LabMaterialScope } | null;
  onConsumeMaterialTarget?: () => void;
  onSelectModule: (moduleId: string) => void;
  onBack: () => void;
  onToggleTopic: (moduleId: string, unitId: string, topicId: string) => void;
  onAddTopic: (moduleId: string, unitId: string, title: string, hours: number) => void;
  onAddMaterial: (moduleId: string, item: Omit<LabMaterialItem, 'id'>) => void;
  onDeleteMaterial: (moduleId: string, materialId: string, scope: LabMaterialScope) => void;
  onAddConductItem: (moduleId: string, item: Omit<ConductItem, 'id'>) => void;
}

function inferLanguageFromFilename(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    py: 'python',
    c: 'c',
    h: 'c',
    cpp: 'cpp',
    cc: 'cpp',
    cxx: 'cpp',
    hpp: 'cpp',
    java: 'java',
    sql: 'sql',
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    html: 'html',
    css: 'html',
    sh: 'bash',
    bash: 'bash',
  };
  return map[ext] ?? 'plaintext';
}

export const ResourceLabDetailPage: React.FC<ResourceLabDetailPageProps> = ({
  todayIso,
  activeProfileName,
  modules,
  sharedMaterialsMap,
  selectedModuleId,
  initialMaterialTarget,
  onConsumeMaterialTarget,
  onSelectModule,
  onBack,
  onToggleTopic,
  onAddTopic,
  onAddMaterial,
  onDeleteMaterial,
  onAddConductItem,
}) => {
  const lab = modules.find((m) => m.id === selectedModuleId) ?? modules[0];

  const [materialScope, setMaterialScope] = useState<LabMaterialScope>('local');
  const [activeMaterial, setActiveMaterial] = useState<LabMaterialItem | null>(null);
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);
  const [syllabusFilter, setSyllabusFilter] = useState<'all' | 'remaining' | 'studied'>('all');

  // Upload / Add Material state (Code, Notes, or Local PDF — no pages field)
  const [showAddMaterial, setShowAddMaterial] = useState(false);
  const [uploadScope, setUploadScope] = useState<LabMaterialScope>('local');
  const [uploadType, setUploadType] = useState<LabMaterialType>('code');
  const [matTitle, setMatTitle] = useState('');
  const [matUnit, setMatUnit] = useState('Exp 1');
  const [matSummary, setMatSummary] = useState('');
  const [matBody, setMatBody] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('python');
  const [codeFileName, setCodeFileName] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [pdfFileSize, setPdfFileSize] = useState<number>(0);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const pdfInputRef = useRef<HTMLInputElement>(null);
  const codeFileInputRef = useRef<HTMLInputElement>(null);

  // Add Conduct state (independent of Subjects and Main Calendar)
  const [showAddConduct, setShowAddConduct] = useState(false);
  const [conductAssessment, setConductAssessment] = useState('');
  const [conductUnits, setConductUnits] = useState('Experiments 1 – 3');
  const [conductFormat, setConductFormat] = useState('Lab evaluation · 90 mins');
  const [conductWeight, setConductWeight] = useState('30%');
  const [conductDate, setConductDate] = useState(todayIso);

  // Add Experiment / Topic inline per unit
  const [addingTopicUnitId, setAddingTopicUnitId] = useState<string | null>(null);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicHours, setNewTopicHours] = useState('2');

  useEffect(() => {
    if (!initialMaterialTarget || !lab) return;
    setMaterialScope(initialMaterialTarget.scope);
    const pool =
      initialMaterialTarget.scope === 'shared'
        ? sharedMaterialsMap[lab.id] ?? []
        : lab.materials;
    const match = pool.find((m) => m.id === initialMaterialTarget.materialId);
    if (match) {
      setActiveMaterial(match);
    }
    onConsumeMaterialTarget?.();
  }, [initialMaterialTarget, lab, sharedMaterialsMap, onConsumeMaterialTarget]);

  if (!lab) return null;

  const progress = getSubjectProgress(lab);
  const style = getLayerStyle(lab.accentKey);
  const localMaterials = lab.materials;
  const sharedMaterials = sharedMaterialsMap[lab.id] ?? [];
  const visibleMaterials = materialScope === 'local' ? localMaterials : sharedMaterials;

  const totalHours = lab.syllabus.reduce(
    (sum, u) => sum + u.topics.reduce((tSum, t) => tSum + t.hours, 0),
    0
  );
  const studiedHours = lab.syllabus.reduce(
    (sum, u) => sum + u.topics.reduce((tSum, t) => tSum + (t.studied ? t.hours : 0), 0),
    0
  );

  const resetUploadForm = () => {
    setMatTitle('');
    setMatSummary('');
    setMatBody('');
    setCodeFileName('');
    setPdfFileName('');
    setPdfFileSize(0);
    setPdfBytes(null);
    setUploadError(null);
    if (pdfInputRef.current) pdfInputRef.current.value = '';
    if (codeFileInputRef.current) codeFileInputRef.current.value = '';
  };

  const handleOpenAddForm = () => {
    setUploadScope(materialScope);
    setUploadError(null);
    setShowAddMaterial((v) => !v);
  };

  const handlePdfSelect = async (file: File | null | undefined) => {
    setUploadError(null);
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setUploadError('Please select a valid .pdf file.');
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      setPdfBytes(new Uint8Array(buffer));
      setPdfFileName(file.name);
      setPdfFileSize(file.size);
      if (!matTitle.trim()) {
        setMatTitle(file.name.replace(/\.pdf$/i, ''));
      }
    } catch {
      setUploadError('Could not read the selected PDF file.');
    }
  };

  const handleCodeFileSelect = async (file: File | null | undefined) => {
    setUploadError(null);
    if (!file) return;
    try {
      const text = await file.text();
      setMatBody(text);
      setCodeFileName(file.name);
      setCodeLanguage(inferLanguageFromFilename(file.name));
      if (!matTitle.trim()) {
        setMatTitle(file.name);
      }
    } catch {
      setUploadError('Could not read the selected code file.');
    }
  };

  const handleMaterialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    if (!matTitle.trim()) {
      setUploadError('Please enter a title for this material.');
      return;
    }

    if (uploadType === 'pdf') {
      if (!pdfBytes) {
        setUploadError('Please upload a PDF file first.');
        return;
      }
      onAddMaterial(lab.id, {
        scope: uploadScope,
        materialType: 'pdf',
        title: matTitle.trim(),
        unitLabel: matUnit.trim() || 'Lab PDF',
        date: todayIso,
        summary: matSummary.trim() || `Local PDF document (${formatFileSize(pdfFileSize)})`,
        body: '',
        fileName: pdfFileName || `${matTitle.trim()}.pdf`,
        fileSize: pdfFileSize,
        pdfData: pdfBytes,
      });
    } else if (uploadType === 'code') {
      if (!matBody.trim()) {
        setUploadError('Please paste your code or upload a code file.');
        return;
      }
      onAddMaterial(lab.id, {
        scope: uploadScope,
        materialType: 'code',
        title: matTitle.trim(),
        unitLabel: matUnit.trim() || 'Lab Code',
        date: todayIso,
        summary: matSummary.trim(),
        body: matBody,
        language: codeLanguage,
        fileName: codeFileName || undefined,
      });
    } else {
      onAddMaterial(lab.id, {
        scope: uploadScope,
        materialType: 'note',
        title: matTitle.trim(),
        unitLabel: matUnit.trim() || 'Lab Notes',
        date: todayIso,
        summary: matSummary.trim() || 'Lab reference notes.',
        body: matBody.trim() || matSummary.trim() || 'No note body added.',
      });
    }

    setMaterialScope(uploadScope);
    resetUploadForm();
    setShowAddMaterial(false);
  };

  const handleDelete = (item: LabMaterialItem) => {
    onDeleteMaterial(lab.id, item.id, item.scope);
    if (activeMaterial?.id === item.id) {
      setActiveMaterial(null);
    }
  };

  const handleQuickCopyCard = async (item: LabMaterialItem) => {
    const ok = await copyTextToClipboard(item.body);
    if (ok) {
      setCopiedCardId(item.id);
      window.setTimeout(() => {
        setCopiedCardId((curr) => (curr === item.id ? null : curr));
      }, 2000);
    }
  };

  const handleConductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conductAssessment.trim() || !conductDate) return;
    onAddConductItem(lab.id, {
      assessment: conductAssessment.trim(),
      unitsCovered: conductUnits.trim() || 'All Experiments',
      format: conductFormat.trim() || 'Practical Evaluation',
      weightage: conductWeight.trim() || '25%',
      scheduledDate: conductDate,
    });
    setConductAssessment('');
    setShowAddConduct(false);
  };

  const handleTopicSubmit = (e: React.FormEvent, unitId: string) => {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;
    onAddTopic(lab.id, unitId, newTopicTitle.trim(), Math.max(1, Number(newTopicHours) || 2));
    setNewTopicTitle('');
    setNewTopicHours('2');
    setAddingTopicUnitId(null);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Independent Lab Switcher */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#5B5BF0] dark:text-indigo-400 hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Resource Lab</span>
        </button>

        <div
          role="tablist"
          aria-label="Select resource lab module"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {modules.map((item) => {
            const active = item.id === lab.id;
            const p = getSubjectProgress(item);
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  onSelectModule(item.id);
                  setShowAddMaterial(false);
                  setShowAddConduct(false);
                  setAddingTopicUnitId(null);
                  setActiveMaterial(null);
                }}
                className={`px-4 py-2 rounded-full text-[13px] font-grotesk font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] border-[#18181B] dark:border-[#F4F4F5] shadow-sm'
                    : 'os-glass-card text-[#52525B] dark:text-[#D4D4D8] hover:border-black/[0.2] dark:hover:border-white/[0.28]'
                }`}
              >
                <span className="font-semibold">{item.shortLabel}</span>
                <span className="opacity-40 mx-1.5">·</span>
                <span>{item.name}</span>
                <span className="ml-2 font-mono text-[11.5px] tabular-nums opacity-70">
                  {p.percent}%
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lab Header Card + Independent Progress Tracker */}
      <div className="os-glass-card border rounded-3xl p-4 sm:p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 transition-colors">
        <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
          <span
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 ${style.iconBgClass} ${style.iconTextClass}`}
          >
            <SubjectIcon iconKey={lab.iconKey} />
          </span>
          <div className="space-y-1 min-w-0">
            <p className="text-[11.5px] sm:text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA] break-words">
              {lab.shortLabel} · {lab.code} · {lab.labRoom} · Independent Resource Lab
            </p>
            <h1 className="text-[22px] sm:text-[26px] md:text-[30px] font-bold tracking-[-0.025em] text-[#18181B] dark:text-[#F4F4F5] text-balance break-words">
              {lab.name}
            </h1>
            <p className="text-[13px] sm:text-[13.5px] text-[#71717A] dark:text-[#A1A1AA] break-words">
              {lab.coordinator} · Next: {lab.nextTopic}
            </p>
          </div>
        </div>

        <div className="lg:w-80 space-y-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-[13px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
              Lab Completion Tracker
            </span>
            <span className="text-[24px] font-bold font-mono tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
              {progress.percent}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#EFEFF3] dark:bg-[#252530] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${style.barFillClass}`}
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[12px] text-[#71717A] dark:text-[#A1A1AA] font-mono tabular-nums">
            <span>
              {progress.studied} / {progress.total} labs ticked
            </span>
            <span>
              {studiedHours} / {totalHours} hrs
            </span>
          </div>
        </div>
      </div>

      {/* Section A: Lab Materials (Local vs Shared — Code in IDE, Notes, Local PDF) */}
      <section
        aria-labelledby="lab-materials-section-heading"
        className="os-glass-card border rounded-3xl overflow-hidden transition-colors"
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-black/[0.05] dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2
              id="lab-materials-section-heading"
              className="text-[17px] sm:text-[17.5px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
            >
              Lab Materials & Uploads
            </h2>
            <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
              {materialScope === 'local'
                ? `Local materials are private to ${activeProfileName} only.`
                : 'Shared materials appear across both CM-2 and CM-3 profiles.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div
              role="tablist"
              aria-label="Material visibility scope"
              className="inline-flex items-center p-1 rounded-xl bg-[#F4F4F6] dark:bg-[#1E1E26] border border-black/[0.04] dark:border-white/[0.06] max-w-full overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={materialScope === 'local'}
                onClick={() => setMaterialScope('local')}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[12px] sm:text-[12.5px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  materialScope === 'local'
                    ? 'bg-white dark:bg-[#2C2C38] text-[#18181B] dark:text-[#F4F4F5] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                }`}
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Local ({activeProfileName})</span>
                <span className="font-mono tabular-nums text-[11px] sm:text-[11.5px] opacity-70">
                  ({localMaterials.length})
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={materialScope === 'shared'}
                onClick={() => setMaterialScope('shared')}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[12px] sm:text-[12.5px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  materialScope === 'shared'
                    ? 'bg-white dark:bg-[#2C2C38] text-[#18181B] dark:text-[#F4F4F5] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                }`}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Shared</span>
                <span className="font-mono tabular-nums text-[11px] sm:text-[11.5px] opacity-70">
                  ({sharedMaterials.length})
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleOpenAddForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] hover:bg-[#27272A] dark:hover:bg-white text-white dark:text-[#18181B] text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upload Material</span>
            </button>
          </div>
        </div>

        {/* Upload / Add Material Drawer */}
        {showAddMaterial && (
          <form
            onSubmit={handleMaterialSubmit}
            className="px-4 sm:px-6 py-4 sm:py-5 bg-[#FAFAFC] dark:bg-[#111116] border-b border-black/[0.05] dark:border-white/[0.07] space-y-4"
          >
            {/* Scope + Material Type Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Material Type Selector */}
              <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#1B1B23] border border-black/[0.08] dark:border-white/[0.1] max-w-full overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'code', label: 'Code', icon: Code2 },
                    { id: 'note', label: 'Notes', icon: FileText },
                    { id: 'pdf', label: 'PDF', icon: FileUp },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  const active = uploadType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setUploadType(t.id);
                        setUploadError(null);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium whitespace-nowrap cursor-pointer transition-all ${
                        active
                          ? 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B]'
                          : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Save to Local vs Shared */}
              <div className="flex flex-wrap items-center gap-2 max-w-full">
                <span className="text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  Store in:
                </span>
                <div className="inline-flex items-center p-0.5 rounded-lg bg-white dark:bg-[#1B1B23] border border-black/[0.08] dark:border-white/[0.1] max-w-full overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setUploadScope('local')}
                    className={`px-2.5 py-1 rounded-md text-[11.5px] sm:text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      uploadScope === 'local'
                        ? 'bg-[#ECECFE] dark:bg-indigo-500/25 text-[#5B5BF0] dark:text-indigo-300'
                        : 'text-[#71717A] dark:text-[#A1A1AA]'
                    }`}
                  >
                    Local ({activeProfileName})
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadScope('shared')}
                    className={`px-2.5 py-1 rounded-md text-[11.5px] sm:text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      uploadScope === 'shared'
                        ? 'bg-[#E5F6EE] dark:bg-emerald-500/25 text-[#15805B] dark:text-emerald-300'
                        : 'text-[#71717A] dark:text-[#A1A1AA]'
                    }`}
                  >
                    Shared (CM-2 & CM-3)
                  </button>
                </div>
              </div>
            </div>

            {/* Title & Experiment Tag (NO pages field!) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={matTitle}
                onChange={(e) => setMatTitle(e.target.value)}
                placeholder={
                  uploadType === 'code'
                    ? 'Code title (e.g., Exp 2: QuickSort vs MergeSort)'
                    : uploadType === 'pdf'
                      ? 'PDF title (auto-filled when you pick a PDF)'
                      : 'Note title (e.g., Dijkstra Viva Notes)'
                }
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
              />
              <input
                type="text"
                value={matUnit}
                onChange={(e) => setMatUnit(e.target.value)}
                placeholder="Lab / Exp (e.g., Exp 3)"
                className="px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
              />
            </div>

            {/* Type-specific Upload Body */}
            {uploadType === 'code' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <label
                      htmlFor="lab-code-language"
                      className="text-[12.5px] font-medium text-[#52525B] dark:text-[#A1A1AA]"
                    >
                      Language:
                    </label>
                    <select
                      id="lab-code-language"
                      value={codeLanguage}
                      onChange={(e) => setCodeLanguage(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13px] font-medium text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                    >
                      {CODE_LANGUAGES.map((lang) => (
                        <option key={lang.id} value={lang.id}>
                          {lang.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <input
                      ref={codeFileInputRef}
                      type="file"
                      accept=".py,.c,.h,.cpp,.cc,.hpp,.java,.sql,.js,.jsx,.ts,.tsx,.html,.css,.sh,.txt"
                      onChange={(e) => handleCodeFileSelect(e.target.files?.[0])}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => codeFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] hover:border-[#5B5BF0] text-[12.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] cursor-pointer transition-colors"
                    >
                      <FileCode2 className="w-3.5 h-3.5 text-[#5B5BF0]" aria-hidden="true" />
                      <span>{codeFileName ? `Loaded: ${codeFileName}` : 'Load code file'}</span>
                    </button>
                  </div>
                </div>

                <textarea
                  rows={8}
                  spellCheck={false}
                  value={matBody}
                  onChange={(e) => setMatBody(e.target.value)}
                  placeholder="Paste or type your code here — it will display in IDE format with line numbers, syntax colors, and quick copy..."
                  className="w-full px-4 py-3 rounded-xl bg-[#13141B] text-[#E4E4EF] placeholder:text-[#6E7681] border border-white/[0.1] font-mono text-[13px] leading-relaxed focus:outline-none focus:border-[#5B5BF0]"
                />

                <input
                  type="text"
                  value={matSummary}
                  onChange={(e) => setMatSummary(e.target.value)}
                  placeholder="Optional short note about this code (complexity, output, etc.)"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                />
              </div>
            )}

            {uploadType === 'note' && (
              <div className="space-y-3">
                <input
                  type="text"
                  value={matSummary}
                  onChange={(e) => setMatSummary(e.target.value)}
                  placeholder="Brief summary (optional)"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                />
                <textarea
                  rows={5}
                  value={matBody}
                  onChange={(e) => setMatBody(e.target.value)}
                  placeholder="Write your lab notes, observations, steps, or viva key points..."
                  className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                />
              </div>
            )}

            {uploadType === 'pdf' && (
              <div className="space-y-3">
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => handlePdfSelect(e.target.files?.[0])}
                  className="hidden"
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePdfSelect(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => pdfInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      pdfInputRef.current?.click();
                    }
                  }}
                  className="rounded-2xl border-2 border-dashed border-black/[0.12] dark:border-white/[0.14] hover:border-[#5B5BF0] dark:hover:border-indigo-400 bg-white dark:bg-[#17171F] p-6 text-center cursor-pointer transition-colors"
                >
                  <Upload
                    className="w-6 h-6 mx-auto text-[#5B5BF0] dark:text-indigo-400 mb-2"
                    aria-hidden="true"
                  />
                  {pdfBytes ? (
                    <div className="space-y-1">
                      <p className="text-[13.5px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {pdfFileName}
                      </p>
                      <p className="text-[12px] font-mono text-emerald-600 dark:text-emerald-400">
                        Ready · {formatFileSize(pdfFileSize)} · Click to replace PDF
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-[13.5px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        Click to choose a PDF or drag & drop here
                      </p>
                      <p className="text-[12px] text-[#71717A] dark:text-[#A1A1AA]">
                        Stored and opened locally inside Termfolio — no external database or localStorage.
                      </p>
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  value={matSummary}
                  onChange={(e) => setMatSummary(e.target.value)}
                  placeholder="Optional short description for this PDF"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                />
              </div>
            )}

            {uploadError && (
              <p className="text-[12.5px] font-medium text-[#E11D48] dark:text-rose-400">
                {uploadError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  resetUploadForm();
                  setShowAddMaterial(false);
                }}
                className="px-3.5 py-1.5 rounded-xl text-[13px] font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-semibold cursor-pointer"
              >
                Save to {uploadScope === 'local' ? `Local (${activeProfileName})` : 'Shared'}
              </button>
            </div>
          </form>
        )}

        {/* Materials List */}
        {visibleMaterials.length === 0 ? (
          <div className="px-4 sm:px-6 py-12 text-center space-y-2">
            <p className="text-[14px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
              No {materialScope === 'local' ? `Local (${activeProfileName})` : 'Shared'} materials yet.
            </p>
            <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA]">
              Upload Code, Notes, or a PDF above to view it locally inside {lab.shortLabel}.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.05] dark:divide-white/[0.07]">
            {visibleMaterials.map((item) => {
              const isCode = item.materialType === 'code';
              const isPdf = item.materialType === 'pdf';
              const lineCount = isCode
                ? item.body.replace(/\r\n/g, '\n').split('\n').length
                : 0;
              const langLabel =
                CODE_LANGUAGES.find((l) => l.id === (item.language ?? 'python'))?.label ??
                item.language ??
                'Code';

              return (
                <div
                  key={item.id}
                  className="px-4 sm:px-6 py-4 sm:py-5 space-y-3.5 hover:bg-[#FAFAFC]/70 dark:hover:bg-[#1A1A22]/60 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold ${
                            isCode
                              ? 'bg-[#ECECFE] dark:bg-indigo-500/20 text-[#5B5BF0] dark:text-indigo-300'
                              : isPdf
                                ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300'
                                : 'bg-[#F4F4F6] dark:bg-[#252530] text-[#52525B] dark:text-[#D4D4D8]'
                          }`}
                        >
                          {isCode ? (
                            <>
                              <Code2 className="w-3 h-3" aria-hidden="true" />
                              <span>{langLabel}</span>
                            </>
                          ) : isPdf ? (
                            <>
                              <FileUp className="w-3 h-3" aria-hidden="true" />
                              <span>PDF · {formatFileSize(item.fileSize)}</span>
                            </>
                          ) : (
                            <>
                              <FileText className="w-3 h-3" aria-hidden="true" />
                              <span>Notes</span>
                            </>
                          )}
                        </span>
                        <span>· {item.unitLabel}</span>
                        {isCode && (
                          <span>
                            · {lineCount} {lineCount === 1 ? 'line' : 'lines'}
                          </span>
                        )}
                        <span>· {formatShortDate(item.date)}</span>
                        {item.scope === 'shared' && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            <Users className="w-2.5 h-2.5" aria-hidden="true" />
                            <span>
                              Shared
                              {item.uploadedBy
                                ? ` · ${item.uploadedBy.toUpperCase()}`
                                : ''}
                            </span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-[15.5px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {item.title}
                      </h3>

                      {item.summary && (
                        <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
                          {item.summary}
                        </p>
                      )}
                    </div>

                    {/* Action Buttons: Quick Copy (for code) + Open + Delete */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                      {isCode && (
                        <button
                          type="button"
                          onClick={() => handleQuickCopyCard(item)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                            copiedCardId === item.id
                              ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                              : 'bg-[#F4F4F6] dark:bg-[#23232D] hover:bg-[#EAEAEF] dark:hover:bg-[#2E2E3A] text-[#18181B] dark:text-[#F4F4F5]'
                          }`}
                          aria-label={`Copy code from ${item.title}`}
                        >
                          {copiedCardId === item.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveMaterial(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F4F6] dark:bg-[#23232D] hover:bg-[#EAEAEF] dark:hover:bg-[#2E2E3A] text-[12.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap cursor-pointer transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {isCode ? 'Expand IDE' : isPdf ? 'Open PDF' : 'Read Note'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#E11D48] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                        aria-label={`Delete ${item.title}`}
                        title="Delete material"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Inline IDE preview directly on uploaded Code cards */}
                  {isCode && (
                    <IdeCodeViewer
                      code={item.body}
                      language={item.language}
                      fileName={item.fileName}
                      maxHeightClass="max-h-[260px]"
                      compact
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section B: Subject Matrix / Independent Lab Conduct Matrix */}
      <section
        aria-labelledby="lab-conduct-matrix-heading"
        className="os-glass-card border rounded-3xl overflow-hidden transition-colors"
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-black/[0.05] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2
              id="lab-conduct-matrix-heading"
              className="text-[17px] sm:text-[17.5px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
            >
              {lab.assessmentScheme ? 'Subject Matrix' : 'Lab Conduct Matrix'}
            </h2>
            <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
              {lab.assessmentScheme
                ? `Official assessment scheme for ${lab.shortLabel} tracked independently inside Resource Lab.`
                : 'Practical checkpoints, journal audits, and viva evaluations tracked independently inside Resource Lab.'}
            </p>
          </div>
          {lab.assessmentScheme ? (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#8A8A93] dark:text-[#71717A]">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Official matrix</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddConduct((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F4F6] dark:bg-[#23232D] hover:bg-[#EAEAEF] dark:hover:bg-[#2E2E3A] text-[12.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Conduct Item</span>
            </button>
          )}
        </div>

        {lab.assessmentScheme ? (
          <AssessmentSchemeTable scheme={lab.assessmentScheme} />
        ) : (
          <>
            {showAddConduct && (
              <form
                onSubmit={handleConductSubmit}
                className="px-4 sm:px-6 py-4 sm:py-5 bg-[#FAFAFC] dark:bg-[#111116] border-b border-black/[0.05] dark:border-white/[0.07] space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={conductAssessment}
                    onChange={(e) => setConductAssessment(e.target.value)}
                    placeholder="Checkpoint name (e.g., Bench Viva 2)"
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                  <input
                    type="date"
                    required
                    value={conductDate}
                    onChange={(e) => setConductDate(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={conductUnits}
                    onChange={(e) => setConductUnits(e.target.value)}
                    placeholder="Experiments covered"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                  <input
                    type="text"
                    value={conductFormat}
                    onChange={(e) => setConductFormat(e.target.value)}
                    placeholder="Conduct format"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                  <input
                    type="text"
                    value={conductWeight}
                    onChange={(e) => setConductWeight(e.target.value)}
                    placeholder="Weightage (e.g., 25%)"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddConduct(false)}
                    className="px-3.5 py-1.5 rounded-xl text-[13px] font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-medium cursor-pointer"
                  >
                    Add to Lab Matrix
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/[0.05] dark:border-white/[0.07] text-[11.5px] font-semibold uppercase tracking-wide text-[#8A8A93] dark:text-[#71717A] bg-[#FAFAFC] dark:bg-[#111116]">
                    <th className="py-3 px-6">Conduct Component</th>
                    <th className="py-3 px-4">Lab Scope</th>
                    <th className="py-3 px-4">Conduct Format</th>
                    <th className="py-3 px-4 text-right">Weightage</th>
                    <th className="py-3 px-6 text-right">Scheduled Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.07] text-[13.5px]">
                  {lab.conductMatrix.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-[#FAFAFC] dark:hover:bg-[#1A1A22] transition-colors"
                    >
                      <td className="py-3.5 px-6 font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {row.assessment}
                      </td>
                      <td className="py-3.5 px-4 text-[#52525B] dark:text-[#D4D4D8]">
                        {row.unitsCovered}
                      </td>
                      <td className="py-3.5 px-4 text-[#71717A] dark:text-[#A1A1AA]">
                        {row.format}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#18181B] dark:text-[#F4F4F5]">
                        {row.weightage}
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono tabular-nums text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap">
                        {formatDisplayDate(row.scheduledDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Section C: Tickable Lab Syllabus & Practicals Tracker */}
      <section
        aria-labelledby="lab-syllabus-tracker-heading"
        className="os-glass-card border rounded-3xl overflow-hidden transition-colors"
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-black/[0.05] dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2
              id="lab-syllabus-tracker-heading"
              className="text-[17px] sm:text-[17.5px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
            >
              Lab Syllabus & Practicals Tracker
            </h2>
            <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
              Tick off experiments and kits as you complete them — tracked independently from Subjects.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter lab experiments"
            className="inline-flex items-center p-1 rounded-xl bg-[#F4F4F6] dark:bg-[#1E1E26] border border-black/[0.04] dark:border-white/[0.06] self-start sm:self-auto"
          >
            {(['all', 'remaining', 'studied'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={syllabusFilter === tab}
                onClick={() => setSyllabusFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-medium capitalize whitespace-nowrap transition-all cursor-pointer ${
                  syllabusFilter === tab
                    ? 'bg-white dark:bg-[#2C2C38] text-[#18181B] dark:text-[#F4F4F5] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                }`}
              >
                {tab === 'studied' ? 'Done' : tab}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
          {lab.syllabus.map((unit) => {
            const unitStudied = unit.topics.filter((t) => t.studied).length;
            const unitTotal = unit.topics.length;
            const unitPercent = unitTotal === 0 ? 0 : Math.round((unitStudied / unitTotal) * 100);

            const filteredTopics = unit.topics.filter((topic) => {
              if (syllabusFilter === 'studied') return topic.studied;
              if (syllabusFilter === 'remaining') return !topic.studied;
              return true;
            });

            return (
              <div key={unit.id} className="px-4 sm:px-6 py-4 sm:py-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-[15px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    Module {unit.unitNumber}. {unit.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <span className="text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                      {unitStudied} / {unitTotal} completed · {unitPercent}%
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAddingTopicUnitId((prev) => (prev === unit.id ? null : unit.id))
                      }
                      className="text-[12.5px] font-medium text-[#5B5BF0] dark:text-indigo-400 hover:opacity-80 whitespace-nowrap cursor-pointer"
                    >
                      + Add Experiment
                    </button>
                  </div>
                </div>

                {addingTopicUnitId === unit.id && (
                  <form
                    onSubmit={(e) => handleTopicSubmit(e, unit.id)}
                    className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-[#F7F7F9] dark:bg-[#111116]"
                  >
                    <input
                      type="text"
                      required
                      value={newTopicTitle}
                      onChange={(e) => setNewTopicTitle(e.target.value)}
                      placeholder="New experiment or lab kit title"
                      className="min-w-0 w-full sm:w-auto sm:flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                    />
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={newTopicHours}
                      onChange={(e) => setNewTopicHours(e.target.value)}
                      aria-label="Estimated lab hours"
                      className="w-20 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13.5px] font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                    />
                    <span className="text-[12px] text-[#71717A] dark:text-[#A1A1AA]">hrs</span>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-medium cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingTopicUnitId(null)}
                      className="px-2.5 py-1.5 text-[13px] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </form>
                )}

                {filteredTopics.length === 0 ? (
                  <p className="text-[13px] text-[#8A8A93] dark:text-[#71717A] py-1">
                    No {syllabusFilter === 'studied' ? 'completed' : syllabusFilter} items in this module.
                  </p>
                ) : (
                  <ul className="divide-y divide-black/[0.045] dark:divide-white/[0.06] border-t border-black/[0.045] dark:border-white/[0.06]">
                    {filteredTopics.map((topic) => (
                      <li key={topic.id}>
                        <label className="flex items-center justify-between gap-4 py-3 cursor-pointer group select-none">
                          <span className="flex items-center gap-3.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={topic.studied}
                              onChange={() => onToggleTopic(lab.id, unit.id, topic.id)}
                              className="sr-only"
                            />
                            <span
                              aria-hidden="true"
                              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                topic.studied
                                  ? 'bg-[#5B5BF0] border-[#5B5BF0] text-white'
                                  : 'bg-white dark:bg-[#1E1E26] border-black/[0.2] dark:border-white/[0.22] group-hover:border-[#5B5BF0]'
                              }`}
                            >
                              {topic.studied && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            </span>
                            <span
                              className={`text-[14px] transition-colors ${
                                topic.studied
                                  ? 'line-through text-[#A1A1AA] dark:text-[#52525B]'
                                  : 'text-[#18181B] dark:text-[#F4F4F5] group-hover:text-[#5B5BF0] dark:group-hover:text-indigo-300'
                              }`}
                            >
                              {topic.title}
                            </span>
                          </span>
                          <span className="text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap shrink-0">
                            {topic.hours} hrs · {topic.studied ? 'Completed' : 'Pending'}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Local Material Viewer Modal (IDE for Code, Local Canvas Reader for PDF, Reader for Notes) */}
      {activeMaterial && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lab-material-reader-title"
          className="fixed inset-0 z-50 bg-black/45 dark:bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-4"
          onClick={() => setActiveMaterial(null)}
        >
          <div
            className={`bg-white dark:bg-[#17171E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl ${
              activeMaterial.materialType === 'note' ? 'max-w-2xl' : 'max-w-4xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-start justify-between gap-3 sm:gap-4 shrink-0">
              <div className="min-w-0">
                <p className="text-[11.5px] sm:text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA] truncate">
                  {lab.shortLabel} ·{' '}
                  {activeMaterial.scope === 'shared'
                    ? 'Shared (CM-2 & CM-3)'
                    : `Local (${activeProfileName})`}{' '}
                  · {activeMaterial.unitLabel}
                </p>
                <h3
                  id="lab-material-reader-title"
                  className="text-[16px] sm:text-[17.5px] font-bold text-[#18181B] dark:text-[#F4F4F5] mt-0.5 truncate"
                >
                  {activeMaterial.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveMaterial(null)}
                className="p-2 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#23232D] cursor-pointer shrink-0"
                aria-label="Close material"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
              {activeMaterial.summary && (
                <p className="text-[13px] sm:text-[13.5px] font-medium text-[#52525B] dark:text-[#D4D4D8]">
                  {activeMaterial.summary}
                </p>
              )}

              {activeMaterial.materialType === 'code' ? (
                <IdeCodeViewer
                  code={activeMaterial.body}
                  language={activeMaterial.language}
                  fileName={activeMaterial.fileName}
                  maxHeightClass="max-h-[55dvh] sm:max-h-[60dvh]"
                />
              ) : activeMaterial.materialType === 'pdf' && activeMaterial.pdfData ? (
                <LocalPdfViewer
                  pdfData={activeMaterial.pdfData}
                  fileName={activeMaterial.fileName || `${activeMaterial.title}.pdf`}
                  fileSize={activeMaterial.fileSize}
                />
              ) : (
                <div className="p-4 sm:p-5 rounded-xl bg-[#F7F7F9] dark:bg-[#111116] text-[13.5px] sm:text-[14px] leading-relaxed text-[#18181B] dark:text-[#F4F4F5] whitespace-pre-wrap max-h-[55dvh] overflow-y-auto break-words">
                  {activeMaterial.body}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[12px] text-[#71717A] dark:text-[#A1A1AA]">
                <span className="font-mono tabular-nums">
                  Recorded {formatDisplayDate(activeMaterial.date)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(activeMaterial)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-[#E11D48] dark:text-rose-300 text-[13px] font-medium cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMaterial(null)}
                    className="px-4 py-1.5 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-medium cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

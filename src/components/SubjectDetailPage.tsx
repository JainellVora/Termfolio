import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Check,
  Clock,
  CornerDownRight,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  PriorityLevel,
  Subject,
  SubjectScheduleEvent,
  TodoItem,
} from '../types/academic';
import {
  formatDisplayDate,
  formatShortDate,
  getDeadlineBadgeInfo,
  getLayerStyle,
  getPriorityStyle,
  getSubjectProgress,
  PRIORITY_WEIGHT,
} from '../utils/calendarUtils';
import { SubjectIcon } from './SubjectIcon';
import { AssessmentSchemeTable } from './AssessmentSchemeTable';
import { SelectedTaskTarget } from './CalendarTaskModals';

interface SubjectSubmissionItem {
  id: string;
  kind: 'todo' | 'subject-event';
  title: string;
  deadline: string; // YYYY-MM-DD
  priority: PriorityLevel;
  completed: boolean;
  meta: string;
  details: string;
}

interface SubjectDetailPageProps {
  todayIso: string;
  subjects: Subject[];
  todos: TodoItem[];
  subjectEvents: SubjectScheduleEvent[];
  selectedSubjectId: string;
  backLabel: string;
  onSelectSubject: (subjectId: string) => void;
  onBack: () => void;
  onToggleTopic: (subjectId: string, unitId: string, topicId: string) => void;
  onAddSubTopic: (
    subjectId: string,
    unitId: string,
    topicId: string,
    title: string
  ) => void;
  onToggleSubTopic: (
    subjectId: string,
    unitId: string,
    topicId: string,
    subTopicId: string
  ) => void;
  onDeleteSubTopic: (
    subjectId: string,
    unitId: string,
    topicId: string,
    subTopicId: string
  ) => void;
  onToggleTodo: (id: string) => void;
  onToggleSubjectEvent: (id: string) => void;
  onSelectTask: (target: SelectedTaskTarget) => void;
  onOpenAddSubmission: (subjectId: string) => void;
}

export const SubjectDetailPage: React.FC<SubjectDetailPageProps> = ({
  todayIso,
  subjects,
  todos,
  subjectEvents,
  selectedSubjectId,
  backLabel,
  onSelectSubject,
  onBack,
  onToggleTopic,
  onAddSubTopic,
  onToggleSubTopic,
  onDeleteSubTopic,
  onToggleTodo,
  onToggleSubjectEvent,
  onSelectTask,
  onOpenAddSubmission,
}) => {
  const subject = subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0];

  const [syllabusFilter, setSyllabusFilter] = useState<'all' | 'remaining' | 'studied'>('all');
  const [submissionSort, setSubmissionSort] = useState<'deadline-priority' | 'priority-deadline'>(
    'deadline-priority'
  );

  // Inline "Add topic" inside a specific main topic of a unit
  const [addingForTopicKey, setAddingForTopicKey] = useState<string | null>(null);
  const [newSubTopicTitle, setNewSubTopicTitle] = useState('');

  const subjectSubmissions = useMemo<SubjectSubmissionItem[]>(() => {
    if (!subject) return [];
    const list: SubjectSubmissionItem[] = [];

    for (const todo of todos) {
      if (todo.layer !== subject.id) continue;
      list.push({
        id: todo.id,
        kind: 'todo',
        title: todo.title,
        deadline: todo.submissionDate,
        priority: todo.priority ?? 'medium',
        completed: todo.completed,
        meta: `Added ${formatShortDate(todo.addedDate)}`,
        details: todo.details,
      });
    }

    for (const ev of subjectEvents) {
      if (ev.subjectId !== subject.id) continue;
      list.push({
        id: ev.id,
        kind: 'subject-event',
        title: ev.title,
        deadline: ev.date,
        priority: ev.priority ?? 'medium',
        completed: Boolean(ev.completed),
        meta: ev.venue ? `${ev.timeSlot} · ${ev.venue}` : ev.timeSlot,
        details: ev.notes,
      });
    }

    return list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;

      if (submissionSort === 'priority-deadline') {
        const pDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
        if (pDiff !== 0) return pDiff;
        if (a.deadline !== b.deadline) return a.deadline.localeCompare(b.deadline);
        return a.title.localeCompare(b.title);
      }

      if (a.deadline !== b.deadline) return a.deadline.localeCompare(b.deadline);
      const pDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (pDiff !== 0) return pDiff;
      return a.title.localeCompare(b.title);
    });
  }, [subject, todos, subjectEvents, submissionSort]);

  if (!subject) return null;

  const pendingSubmissionsCount = subjectSubmissions.filter((item) => !item.completed).length;

  const progress = getSubjectProgress(subject);
  const style = getLayerStyle(subject.id);

  const totalHours = subject.syllabus.reduce(
    (sum, u) => sum + u.topics.reduce((tSum, t) => tSum + t.hours, 0),
    0
  );
  const studiedHours = subject.syllabus.reduce(
    (sum, u) => sum + u.topics.reduce((tSum, t) => tSum + (t.studied ? t.hours : 0), 0),
    0
  );

  const handleSubTopicSubmit = (
    e: React.FormEvent,
    unitId: string,
    topicId: string
  ) => {
    e.preventDefault();
    if (!newSubTopicTitle.trim()) return;
    onAddSubTopic(subject.id, unitId, topicId, newSubTopicTitle.trim());
    setNewSubTopicTitle('');
    setAddingForTopicKey(null);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Subject Switcher Bar */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#5B5BF0] dark:text-indigo-400 hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>

        {/* Horizontal Subject Selector */}
        <div
          role="tablist"
          aria-label="Select subject"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {subjects.map((item) => {
            const active = item.id === subject.id;
            const p = getSubjectProgress(item);
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  onSelectSubject(item.id);
                  setAddingForTopicKey(null);
                  setNewSubTopicTitle('');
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

      {/* Subject Header Card + Live Academics Tracker */}
      <div className="os-glass-card border rounded-3xl p-4 sm:p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 transition-colors">
        <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
          <span
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 ${style.iconBgClass} ${style.iconTextClass}`}
          >
            <SubjectIcon iconKey={subject.iconKey} />
          </span>
          <div className="space-y-1 min-w-0">
            <p className="text-[11.5px] sm:text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA] break-words">
              {subject.shortLabel} · {subject.code} · {subject.credits} Credits · {subject.room}
            </p>
            <h1 className="text-[22px] sm:text-[26px] md:text-[30px] font-bold tracking-[-0.025em] text-[#18181B] dark:text-[#F4F4F5] text-balance break-words">
              {subject.name}
            </h1>
            <p className="text-[13px] sm:text-[13.5px] text-[#71717A] dark:text-[#A1A1AA] break-words">
              {subject.instructor} · Next: {subject.nextTopic}
            </p>
          </div>
        </div>

        <div className="lg:w-80 space-y-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-[13px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
              Academics Tracker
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
              {progress.studied} / {progress.total} items ticked
            </span>
            {totalHours > 0 && (
              <span>
                {studiedHours} / {totalHours} hrs
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Section 0: Submission Due (Synced from this Subject's Calendar, sorted by deadline & priority) */}
      <section
        aria-labelledby="submissions-due-heading"
        className="os-glass-card border rounded-3xl overflow-hidden transition-colors"
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-black/[0.05] dark:border-white/[0.07] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="submissions-due-heading"
                className="text-[17px] sm:text-[17.5px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
              >
                Submission Due
              </h2>
              <span className="text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                {pendingSubmissionsCount === 0
                  ? 'All clear'
                  : `${pendingSubmissionsCount} ${
                      pendingSubmissionsCount === 1 ? 'submission due' : 'submissions due'
                    }`}
              </span>
            </div>
            <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
              Items added to the {subject.shortLabel} calendar appear here automatically, sorted by deadline and priority.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="tablist"
              aria-label="Sort submissions due"
              className="inline-flex items-center p-1 rounded-xl bg-[#F4F4F6] dark:bg-[#1E1E26] border border-black/[0.04] dark:border-white/[0.06] max-w-full overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={submissionSort === 'deadline-priority'}
                onClick={() => setSubmissionSort('deadline-priority')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11.5px] sm:text-[12px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  submissionSort === 'deadline-priority'
                    ? 'bg-white dark:bg-[#2C2C38] text-[#18181B] dark:text-[#F4F4F5] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                }`}
              >
                Deadline · Priority
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={submissionSort === 'priority-deadline'}
                onClick={() => setSubmissionSort('priority-deadline')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11.5px] sm:text-[12px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  submissionSort === 'priority-deadline'
                    ? 'bg-white dark:bg-[#2C2C38] text-[#18181B] dark:text-[#F4F4F5] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                }`}
              >
                Priority · Deadline
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenAddSubmission(subject.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] hover:bg-[#27272A] dark:hover:bg-white text-white dark:text-[#18181B] text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add submission</span>
            </button>
          </div>
        </div>

        {subjectSubmissions.length === 0 ? (
          <div className="px-4 sm:px-6 py-10 text-center space-y-1">
            <p className="text-[14px] font-medium text-[#52525B] dark:text-[#D4D4D8]">
              No submissions due for {subject.shortLabel} yet.
            </p>
            <p className="text-[12.5px] text-[#8A8A93] dark:text-[#71717A]">
              Add a deadline or event in the {subject.shortLabel} calendar to track it here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.05] dark:divide-white/[0.07]">
            {subjectSubmissions.map((item) => {
              const priorityStyle = getPriorityStyle(item.priority);
              const deadlineInfo = getDeadlineBadgeInfo(
                item.deadline,
                todayIso,
                item.completed
              );

              return (
                <li
                  key={`${item.kind}-${item.id}`}
                  className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-[#FAFAFC] dark:hover:bg-[#1A1A22] transition-colors group"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() =>
                        item.kind === 'todo'
                          ? onToggleTodo(item.id)
                          : onToggleSubjectEvent(item.id)
                      }
                      aria-label={
                        item.completed
                          ? `Mark "${item.title}" as due`
                          : `Mark "${item.title}" as submitted`
                      }
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        item.completed
                          ? 'bg-[#5B5BF0] border-[#5B5BF0] text-white'
                          : 'bg-white dark:bg-[#1E1E26] border-black/[0.2] dark:border-white/[0.22] hover:border-[#5B5BF0]'
                      }`}
                    >
                      {item.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectTask(
                          item.kind === 'todo'
                            ? { kind: 'todo', id: item.id }
                            : { kind: 'subject-event', id: item.id }
                        )
                      }
                      className="min-w-0 flex-1 text-left cursor-pointer focus:outline-none"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[14.5px] font-semibold transition-colors ${
                            item.completed
                              ? 'line-through text-[#A1A1AA] dark:text-[#52525B]'
                              : 'text-[#18181B] dark:text-[#F4F4F5] group-hover:text-[#5B5BF0] dark:group-hover:text-indigo-300'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${priorityStyle.badgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dotClass}`} />
                          {priorityStyle.label}
                        </span>
                      </div>

                      {item.details && (
                        <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5 line-clamp-1">
                          {item.details}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5 mt-1.5 text-[11.5px] font-mono tabular-nums text-[#8A8A93] dark:text-[#71717A]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {item.meta}
                        </span>
                      </div>
                    </button>
                  </div>

                  <div className="pl-8 sm:pl-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-mono tabular-nums font-semibold text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap">
                      <CalendarIcon className="w-3.5 h-3.5 text-[#71717A]" aria-hidden="true" />
                      {formatDisplayDate(item.deadline)}
                    </span>
                    <span
                      className={`text-[11.5px] font-medium whitespace-nowrap ${deadlineInfo.toneClass}`}
                    >
                      {deadlineInfo.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Section A: Uneditable Subject Matrix */}
      <section
        aria-labelledby="subject-matrix-heading"
        className="os-glass-card border rounded-3xl overflow-hidden transition-colors"
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-black/[0.05] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2
              id="subject-matrix-heading"
              className="text-[17px] sm:text-[17.5px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
            >
              Subject Matrix
            </h2>
            <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
              Official assessment scheme and evaluation matrix for {subject.shortLabel}.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#8A8A93] dark:text-[#71717A]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Official matrix</span>
          </span>
        </div>

        {subject.assessmentScheme ? (
          <AssessmentSchemeTable scheme={subject.assessmentScheme} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left border-collapse">
              <thead>
                <tr className="border-b border-black/[0.05] dark:border-white/[0.07] text-[11.5px] font-semibold uppercase tracking-wide text-[#8A8A93] dark:text-[#71717A] bg-[#FAFAFC] dark:bg-[#111116]">
                  <th className="py-3 px-6">Conduct Component</th>
                  <th className="py-3 px-4">Syllabus Scope</th>
                  <th className="py-3 px-4">Conduct Format</th>
                  <th className="py-3 px-4 text-right">Weightage</th>
                  <th className="py-3 px-6 text-right">Scheduled Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.07] text-[13.5px]">
                {subject.conductMatrix.map((row) => (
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
        )}
      </section>

      {/* Section B: Uneditable Syllabus Layout with Checkboxes + Add Topic within each Main Topic */}
      <section
        aria-labelledby="syllabus-tracker-heading"
        className="os-glass-card border rounded-3xl overflow-hidden transition-colors"
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-black/[0.05] dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2
              id="syllabus-tracker-heading"
              className="text-[17px] sm:text-[17.5px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
            >
              Syllabus & Academics Tracker
            </h2>
            <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
              Official syllabus structure is fixed. Tick checkboxes as you study, or add sub-topics inside any main topic.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter syllabus topics"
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
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
          {subject.syllabus.map((unit) => {
            let unitStudied = 0;
            let unitTotal = 0;
            for (const t of unit.topics) {
              const subs = t.subtopics ?? [];
              if (subs.length > 0) {
                for (const sub of subs) {
                  unitTotal += 1;
                  if (sub.studied) unitStudied += 1;
                }
              } else {
                unitTotal += 1;
                if (t.studied) unitStudied += 1;
              }
            }
            const unitPercent =
              unitTotal === 0 ? 0 : Math.round((unitStudied / unitTotal) * 100);

            const filteredTopics = unit.topics.filter((topic) => {
              const subs = topic.subtopics ?? [];
              if (syllabusFilter === 'studied') {
                return subs.length > 0
                  ? subs.some((s) => s.studied)
                  : topic.studied;
              }
              if (syllabusFilter === 'remaining') {
                return subs.length > 0
                  ? subs.some((s) => !s.studied)
                  : !topic.studied;
              }
              return true;
            });

            return (
              <div key={unit.id} className="px-4 sm:px-6 py-4 sm:py-5 space-y-3">
                {/* Locked Unit Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-[15.5px] font-bold text-[#18181B] dark:text-[#F4F4F5]">
                    Unit {unit.unitNumber}. {unit.title}
                  </h3>
                  <span className="text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                    {unitStudied} / {unitTotal} studied · {unitPercent}%
                  </span>
                </div>

                {filteredTopics.length === 0 ? (
                  <p className="text-[13px] text-[#8A8A93] dark:text-[#71717A] py-1">
                    No {syllabusFilter} topics in this unit.
                  </p>
                ) : (
                  <ul className="divide-y divide-black/[0.045] dark:divide-white/[0.06] border-t border-black/[0.045] dark:border-white/[0.06]">
                    {filteredTopics.map((topic) => {
                      const topicKey = `${unit.id}::${topic.id}`;
                      const isAddingSub = addingForTopicKey === topicKey;
                      const allSubs = topic.subtopics ?? [];
                      const subsStudied = allSubs.filter((s) => s.studied).length;
                      const isTopicChecked =
                        allSubs.length > 0
                          ? subsStudied === allSubs.length
                          : topic.studied;

                      const visibleSubs = allSubs.filter((sub) => {
                        if (syllabusFilter === 'studied') return sub.studied;
                        if (syllabusFilter === 'remaining') return !sub.studied;
                        return true;
                      });

                      return (
                        <li key={topic.id} className="py-3.5 space-y-2.5">
                          {/* Main Topic Row (uneditable text, same tickable checkbox + Add topic option) */}
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <label className="flex items-center gap-3.5 min-w-0 flex-1 cursor-pointer group select-none">
                              <input
                                type="checkbox"
                                checked={isTopicChecked}
                                onChange={() =>
                                  onToggleTopic(subject.id, unit.id, topic.id)
                                }
                                className="sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                  isTopicChecked
                                    ? 'bg-[#5B5BF0] border-[#5B5BF0] text-white'
                                    : 'bg-white dark:bg-[#1E1E26] border-black/[0.2] dark:border-white/[0.22] group-hover:border-[#5B5BF0]'
                                }`}
                              >
                                {isTopicChecked && (
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                )}
                              </span>
                              <span
                                className={`text-[14.5px] font-semibold transition-colors ${
                                  isTopicChecked
                                    ? 'line-through text-[#A1A1AA] dark:text-[#52525B]'
                                    : 'text-[#18181B] dark:text-[#F4F4F5] group-hover:text-[#5B5BF0] dark:group-hover:text-indigo-300'
                                }`}
                              >
                                {topic.title}
                              </span>
                            </label>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">
                                {allSubs.length > 0
                                  ? `${subsStudied} / ${allSubs.length} done`
                                  : topic.hours > 0
                                    ? `${topic.hours} hrs · ${topic.studied ? 'Studied' : 'Pending'}`
                                    : topic.studied
                                      ? 'Studied'
                                      : 'Pending'}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setAddingForTopicKey((prev) =>
                                    prev === topicKey ? null : topicKey
                                  );
                                  setNewSubTopicTitle('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4F4F6] dark:bg-[#22222B] hover:bg-[#EAEAEF] dark:hover:bg-[#2C2C38] text-[11.5px] font-medium text-[#5B5BF0] dark:text-indigo-300 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Plus className="w-3 h-3" aria-hidden="true" />
                                <span>Add topic</span>
                              </button>
                            </div>
                          </div>

                          {/* Checklist Items inside this Main Topic */}
                          {visibleSubs.length > 0 && (
                            <ul className="pl-4 sm:pl-8 space-y-1.5">
                              {visibleSubs.map((sub) => (
                                <li
                                  key={sub.id}
                                  className="flex items-center justify-between gap-3 group/sub py-1"
                                >
                                  <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer select-none">
                                    <CornerDownRight
                                      className="w-3.5 h-3.5 text-[#A1A1AA] dark:text-[#52525B] shrink-0"
                                      aria-hidden="true"
                                    />
                                    <input
                                      type="checkbox"
                                      checked={sub.studied}
                                      onChange={() =>
                                        onToggleSubTopic(
                                          subject.id,
                                          unit.id,
                                          topic.id,
                                          sub.id
                                        )
                                      }
                                      className="sr-only"
                                    />
                                    <span
                                      aria-hidden="true"
                                      className={`w-4 h-4 rounded-[5px] border flex items-center justify-center shrink-0 transition-all ${
                                        sub.studied
                                          ? 'bg-[#5B5BF0] border-[#5B5BF0] text-white'
                                          : 'bg-white dark:bg-[#1E1E26] border-black/[0.2] dark:border-white/[0.22] hover:border-[#5B5BF0]'
                                      }`}
                                    >
                                      {sub.studied && (
                                        <Check className="w-3 h-3 stroke-[2.5]" />
                                      )}
                                    </span>
                                    <span
                                      className={`text-[13.5px] transition-colors ${
                                        sub.studied
                                          ? 'line-through text-[#A1A1AA] dark:text-[#52525B]'
                                          : 'text-[#3F3F46] dark:text-[#D4D4D8]'
                                      }`}
                                    >
                                      {sub.title}
                                    </span>
                                  </label>

                                  {!sub.locked && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onDeleteSubTopic(
                                          subject.id,
                                          unit.id,
                                          topic.id,
                                          sub.id
                                        )
                                      }
                                      aria-label={`Remove topic "${sub.title}"`}
                                      className="p-1 rounded-md text-[#A1A1AA] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 opacity-100 sm:opacity-0 sm:group-hover/sub:opacity-100 focus:opacity-100 transition-all cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}

                          {/* Inline Add Sub-Topic Input inside this Main Topic */}
                          {isAddingSub && (
                            <form
                              onSubmit={(e) =>
                                handleSubTopicSubmit(e, unit.id, topic.id)
                              }
                              className="ml-4 sm:ml-8 flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-[#F7F7F9] dark:bg-[#111116] border border-black/[0.05] dark:border-white/[0.07]"
                            >
                              <input
                                type="text"
                                required
                                autoFocus
                                value={newSubTopicTitle}
                                onChange={(e) => setNewSubTopicTitle(e.target.value)}
                                placeholder={`Add sub-topic under "${topic.title}"`}
                                className="min-w-0 w-full sm:w-auto sm:flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.1] dark:border-white/[0.12] text-[13px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                              />
                              <button
                                type="submit"
                                className="px-3.5 py-1.5 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[12.5px] font-medium cursor-pointer"
                              >
                                Add
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAddingForTopicKey(null);
                                  setNewSubTopicTitle('');
                                }}
                                className="px-2.5 py-1.5 text-[12.5px] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </form>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  Clock,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  CalendarLayer,
  PriorityLevel,
  Subject,
  SubjectScheduleEvent,
  TodoItem,
} from '../types/academic';
import { TODAY_ISO } from '../data/initialData';
import {
  formatDisplayDate,
  getLayerStyle,
  getPriorityStyle,
} from '../utils/calendarUtils';

export type SelectedTaskTarget =
  | { kind: 'todo'; id: string }
  | { kind: 'subject-event'; id: string };

interface TaskDetailModalProps {
  target: SelectedTaskTarget | null;
  subjects: Subject[];
  todos: TodoItem[];
  subjectEvents: SubjectScheduleEvent[];
  onClose: () => void;
  onToggleTodo: (id: string) => void;
  onUpdateTodo: (id: string, patch: Partial<Omit<TodoItem, 'id' | 'addedDate'>>) => void;
  onDeleteTodo: (id: string) => void;
  onUpdateSubjectEvent: (
    id: string,
    patch: Partial<Omit<SubjectScheduleEvent, 'id'>>
  ) => void;
  onToggleSubjectEvent: (id: string) => void;
  onDeleteSubjectEvent: (id: string) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  target,
  subjects,
  todos,
  subjectEvents,
  onClose,
  onToggleTodo,
  onUpdateTodo,
  onDeleteTodo,
  onUpdateSubjectEvent,
  onToggleSubjectEvent,
  onDeleteSubjectEvent,
}) => {
  const [editing, setEditing] = useState(false);

  // Edit fields for Todo (Adding Date is permanently locked and cannot be edited)
  const [todoTitle, setTodoTitle] = useState('');
  const [todoLayer, setTodoLayer] = useState<CalendarLayer>('personal');
  const [todoSubmissionDate, setTodoSubmissionDate] = useState(TODAY_ISO);
  const [todoPriority, setTodoPriority] = useState<PriorityLevel>('medium');
  const [todoDetails, setTodoDetails] = useState('');

  // Edit fields for Subject Event
  const [evTitle, setEvTitle] = useState('');
  const [evSubjectId, setEvSubjectId] = useState('');
  const [evDate, setEvDate] = useState(TODAY_ISO);
  const [evPriority, setEvPriority] = useState<PriorityLevel>('medium');
  const [evTime, setEvTime] = useState('');
  const [evVenue, setEvVenue] = useState('');
  const [evNotes, setEvNotes] = useState('');

  useEffect(() => {
    setEditing(false);
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  if (target.kind === 'todo') {
    const todo = todos.find((t) => t.id === target.id);
    if (!todo) return null;

    const subj = subjectMap.get(todo.layer);
    const layerFullName = subj ? subj.name : 'Personal Calendar';
    const style = getLayerStyle(todo.layer);

    const priorityStyle = getPriorityStyle(todo.priority);

    const startEdit = () => {
      setTodoTitle(todo.title);
      setTodoLayer(todo.layer);
      setTodoSubmissionDate(todo.submissionDate);
      setTodoPriority(todo.priority ?? 'medium');
      setTodoDetails(todo.details);
      setEditing(true);
    };

    const handleSave = (e: React.FormEvent) => {
      e.preventDefault();
      if (!todoTitle.trim() || !todoSubmissionDate) return;
      onUpdateTodo(todo.id, {
        title: todoTitle.trim(),
        layer: todoLayer,
        submissionDate: todoSubmissionDate,
        priority: todoPriority,
        details: todoDetails.trim(),
      });
      setEditing(false);
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-detail-modal-title"
        className="fixed inset-0 z-50 bg-black/40 dark:bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
        onClick={onClose}
      >
        <div
          className="bg-white dark:bg-[#17171E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-start justify-between gap-4 shrink-0">
            <div className="space-y-0.5 min-w-0">
              <p className="text-[12px] font-mono tabular-nums">
                <span className={`font-semibold ${style.textClass}`}>{layerFullName}</span>
                <span className="text-[#8A8A93] dark:text-[#71717A]">
                  {' '}
                  · To-Do Task · {todo.completed ? 'Completed' : 'Pending'}
                </span>
              </p>
              <h3
                id="task-detail-modal-title"
                className={`text-[16.5px] sm:text-[17.5px] font-bold text-[#18181B] dark:text-[#F4F4F5] break-words ${
                  todo.completed && !editing ? 'line-through opacity-70' : ''
                }`}
              >
                {editing ? 'Edit To-Do Task' : todo.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#23232D] cursor-pointer shrink-0"
              aria-label="Close task details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Task / Deadline Title
                </label>
                <input
                  type="text"
                  required
                  value={todoTitle}
                  onChange={(e) => setTodoTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[14px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="flex items-center gap-1 text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    <span>Adding Date</span>
                    <Lock className="w-3 h-3 text-[#8A8A93]" aria-hidden="true" />
                  </span>
                  <div
                    aria-label={`Adding Date locked to ${formatDisplayDate(todo.addedDate)}`}
                    aria-readonly="true"
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F4F6] dark:bg-[#121218] border border-black/[0.08] dark:border-white/[0.08] text-[13px] font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA] flex items-center justify-between select-none cursor-not-allowed"
                  >
                    <span>{formatDisplayDate(todo.addedDate)}</span>
                    <span className="text-[11px] font-sans text-[#8A8A93] dark:text-[#71717A]">
                      Locked
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Submission Date
                  </label>
                  <input
                    type="date"
                    required
                    value={todoSubmissionDate}
                    onChange={(e) => setTodoSubmissionDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13px] font-mono text-[#18181B] dark:text-[#F4F4F5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Calendar (Personal or Subject)
                  </label>
                  <select
                    value={todoLayer}
                    onChange={(e) => setTodoLayer(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5]"
                  >
                    <option value="personal">Personal Calendar</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.shortLabel} — {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Priority
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Edit priority"
                    className="grid grid-cols-3 p-1 rounded-xl bg-[#F4F4F6] dark:bg-[#1E1E26] border border-black/[0.06] dark:border-white/[0.08]"
                  >
                    {(['high', 'medium', 'low'] as const).map((level) => {
                      const active = todoPriority === level;
                      const activeClass =
                        level === 'high'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : level === 'medium'
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] shadow-xs';
                      return (
                        <button
                          key={level}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setTodoPriority(level)}
                          className={`py-1.5 rounded-lg text-[12px] font-semibold capitalize transition-all cursor-pointer ${
                            active
                              ? activeClass
                              : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                          }`}
                        >
                          {level}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Details / Notes
                </label>
                <textarea
                  rows={3}
                  value={todoDetails}
                  onChange={(e) => setTodoDetails(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-xl text-[13px] font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 sm:p-6 space-y-5 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F7F7F9] dark:bg-[#111116]">
                <div className="space-y-0.5">
                  <span className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] block">
                    Adding Date
                  </span>
                  <span className="text-[13.5px] font-mono tabular-nums font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {formatDisplayDate(todo.addedDate)}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] block">
                    Submission Date
                  </span>
                  <span className="text-[13.5px] font-mono tabular-nums font-medium text-[#5B5BF0] dark:text-indigo-400">
                    {formatDisplayDate(todo.submissionDate)}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] block">
                    Priority
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11.5px] font-semibold ${priorityStyle.badgeClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dotClass}`} />
                    {priorityStyle.label}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] block">
                  Task Notes
                </span>
                <p className="text-[14px] leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                  {todo.details || 'No additional notes recorded for this task.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => onToggleTodo(todo.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F4F6] dark:bg-[#23232D] hover:bg-[#EAEAEF] dark:hover:bg-[#2E2E3A] text-[13px] font-medium text-[#18181B] dark:text-[#F4F4F5] cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{todo.completed ? 'Mark as Pending' : 'Mark Complete'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={startEdit}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-medium cursor-pointer whitespace-nowrap"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTodo(todo.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 text-[13px] font-medium cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Subject Schedule Event detail view
  const ev = subjectEvents.find((item) => item.id === target.id);
  if (!ev) return null;

  const subj = subjectMap.get(ev.subjectId);
  const style = getLayerStyle(ev.subjectId);
  const evPriorityStyle = getPriorityStyle(ev.priority);

  const startEditEvent = () => {
    setEvTitle(ev.title);
    setEvSubjectId(ev.subjectId);
    setEvDate(ev.date);
    setEvPriority(ev.priority ?? 'medium');
    setEvTime(ev.timeSlot);
    setEvVenue(ev.venue);
    setEvNotes(ev.notes);
    setEditing(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDate || !evSubjectId) return;
    onUpdateSubjectEvent(ev.id, {
      title: evTitle.trim(),
      subjectId: evSubjectId,
      date: evDate,
      priority: evPriority,
      timeSlot: evTime.trim() || '09:30 – 11:00',
      venue: evVenue.trim(),
      notes: evNotes.trim(),
    });
    setEditing(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-modal-title"
      className="fixed inset-0 z-50 bg-black/40 dark:bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#17171E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-0.5 min-w-0">
            <p className="text-[12px] font-mono tabular-nums">
              <span className={`font-semibold ${style.textClass}`}>
                {subj?.name ?? 'Subject Schedule'}
              </span>
              {subj?.shortLabel && (
                <span className="text-[#8A8A93] dark:text-[#71717A]"> · {subj.shortLabel}</span>
              )}
            </p>
            <h3
              id="event-detail-modal-title"
              className="text-[16.5px] sm:text-[17.5px] font-bold text-[#18181B] dark:text-[#F4F4F5] break-words"
            >
              {editing ? 'Edit Subject Event' : ev.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#23232D] cursor-pointer shrink-0"
            aria-label="Close event details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {editing ? (
          <form onSubmit={handleSaveEvent} className="p-4 sm:p-6 space-y-4 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Subject
                </label>
                <select
                  value={evSubjectId}
                  onChange={(e) => setEvSubjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5]"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.shortLabel} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <span className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Priority
                </span>
                <div
                  role="radiogroup"
                  aria-label="Edit event priority"
                  className="grid grid-cols-3 p-1 rounded-xl bg-[#F4F4F6] dark:bg-[#1E1E26] border border-black/[0.06] dark:border-white/[0.08]"
                >
                  {(['high', 'medium', 'low'] as const).map((level) => {
                    const active = evPriority === level;
                    const activeClass =
                      level === 'high'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : level === 'medium'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] shadow-xs';
                    return (
                      <button
                        key={level}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setEvPriority(level)}
                        className={`py-1.5 rounded-lg text-[12px] font-semibold capitalize transition-all cursor-pointer ${
                          active
                            ? activeClass
                            : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                Event Title
              </label>
              <input
                type="text"
                required
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[14px] text-[#18181B] dark:text-[#F4F4F5]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13px] font-mono text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Time Slot
                </label>
                <input
                  type="text"
                  value={evTime}
                  onChange={(e) => setEvTime(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13px] font-mono text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Venue
                </label>
                <input
                  type="text"
                  value={evVenue}
                  onChange={(e) => setEvVenue(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13px] text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                Notes
              </label>
              <textarea
                rows={3}
                value={evNotes}
                onChange={(e) => setEvNotes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-xl text-[13px] font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 sm:p-6 space-y-5 overflow-y-auto">
            <div
              className={`grid grid-cols-1 ${
                ev.venue ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
              } gap-3 p-4 rounded-xl bg-[#F7F7F9] dark:bg-[#111116]`}
            >
              <div className="flex items-start gap-2">
                <CalendarIcon
                  className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <span className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] block">
                    Date
                  </span>
                  <span className="text-[13px] font-mono tabular-nums font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {formatDisplayDate(ev.date)}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock
                  className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <span className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] block">
                    Time
                  </span>
                  <span className="text-[13px] font-mono tabular-nums font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {ev.timeSlot}
                  </span>
                </div>
              </div>
              {ev.venue && (
                <div className="flex items-start gap-2">
                  <MapPin
                    className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] block">
                      Venue
                    </span>
                    <span className="text-[13px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      {ev.venue}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#F7F7F9] dark:bg-[#111116]">
              <span className="text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                Priority & Status
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11.5px] font-semibold ${evPriorityStyle.badgeClass}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${evPriorityStyle.dotClass}`} />
                  {evPriorityStyle.label}
                </span>
                <span className="text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  {ev.completed ? 'Submitted' : 'Due'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] block">
                Details
              </span>
              <p className="text-[14px] leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                {ev.notes || 'No additional notes recorded for this scheduled event.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => onToggleSubjectEvent(ev.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F4F6] dark:bg-[#23232D] hover:bg-[#EAEAEF] dark:hover:bg-[#2E2E3A] text-[13px] font-medium text-[#18181B] dark:text-[#F4F4F5] cursor-pointer whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{ev.completed ? 'Mark as Due' : 'Mark Submitted'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={startEditEvent}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-medium cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteSubjectEvent(ev.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 text-[13px] font-medium cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface QuickSlotCreateModalProps {
  slotDate: string | null;
  todayIso: string;
  defaultLayer: CalendarLayer;
  subjects: Subject[];
  onClose: () => void;
  onAddTodo: (todo: Omit<TodoItem, 'id'>) => void;
  onAddSubjectEvent: (event: Omit<SubjectScheduleEvent, 'id'>) => void;
}

export const QuickSlotCreateModal: React.FC<QuickSlotCreateModalProps> = ({
  slotDate,
  todayIso,
  defaultLayer,
  subjects,
  onClose,
  onAddTodo,
  onAddSubjectEvent,
}) => {
  const [entryType, setEntryType] = useState<'todo' | 'subject-event'>('todo');
  const [title, setTitle] = useState('');
  const [layer, setLayer] = useState<CalendarLayer>(defaultLayer);
  const [submissionDate, setSubmissionDate] = useState(slotDate ?? todayIso);
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [timeSlot, setTimeSlot] = useState('09:30 – 11:00');
  const [venue, setVenue] = useState('Lecture Hall');
  const [details, setDetails] = useState('');

  useEffect(() => {
    if (!slotDate) return;
    setSubmissionDate(slotDate);
    setLayer(defaultLayer);
    setTitle('');
    setPriority('medium');
    setDetails('');
    setEntryType(defaultLayer === 'personal' ? 'todo' : 'subject-event');
  }, [slotDate, defaultLayer, todayIso]);

  useEffect(() => {
    if (!slotDate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slotDate, onClose]);

  if (!slotDate) return null;

  const subjectIdForEvent =
    layer === 'personal' ? subjects[0]?.id ?? 'aoa' : layer;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (entryType === 'todo') {
      if (!submissionDate) return;
      onAddTodo({
        title: title.trim(),
        layer,
        addedDate: todayIso,
        submissionDate,
        priority,
        completed: false,
        details: details.trim(),
      });
    } else {
      if (!submissionDate) return;
      onAddSubjectEvent({
        title: title.trim(),
        subjectId: subjectIdForEvent,
        date: submissionDate,
        priority,
        completed: false,
        timeSlot: timeSlot.trim() || '09:30 – 11:00',
        venue: venue.trim() || 'Campus Hall',
        notes: details.trim(),
      });
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="slot-create-modal-title"
      className="fixed inset-0 z-50 bg-black/40 dark:bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#17171E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[12px] font-mono tabular-nums text-[#5B5BF0] dark:text-indigo-400">
              {formatDisplayDate(slotDate)}
            </p>
            <h3
              id="slot-create-modal-title"
              className="text-[16.5px] sm:text-[17px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
            >
              Add to Calendar
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#23232D] cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          <div
            role="tablist"
            aria-label="Choose task or subject event"
            className="grid grid-cols-2 p-1 rounded-xl bg-[#F4F4F6] dark:bg-[#1E1E26] border border-black/[0.04] dark:border-white/[0.06]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={entryType === 'todo'}
              onClick={() => setEntryType('todo')}
              className={`px-2 py-1.5 rounded-lg text-[11.5px] sm:text-[12.5px] font-medium truncate transition-all cursor-pointer ${
                entryType === 'todo'
                  ? 'bg-white dark:bg-[#2C2C38] text-[#18181B] dark:text-[#F4F4F5] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
              }`}
            >
              To-Do / Personal Event
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={entryType === 'subject-event'}
              onClick={() => setEntryType('subject-event')}
              className={`px-2 py-1.5 rounded-lg text-[11.5px] sm:text-[12.5px] font-medium truncate transition-all cursor-pointer ${
                entryType === 'subject-event'
                  ? 'bg-white dark:bg-[#2C2C38] text-[#18181B] dark:text-[#F4F4F5] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
              }`}
            >
              Subject Session / Exam
            </button>
          </div>

          <div>
            <label
              htmlFor="slot-title"
              className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1"
            >
              {entryType === 'todo' ? 'Task / Deadline Title' : 'Event / Session Title'}
            </label>
            <input
              id="slot-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                entryType === 'todo'
                  ? 'e.g., Complete Quantitative Statistics Sheet'
                  : 'e.g., IoT Lab Viva or Review'
              }
              className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[14px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="slot-layer"
                className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1"
              >
                {entryType === 'todo' ? 'Calendar (Personal or Subject)' : 'Subject'}
              </label>
              <select
                id="slot-layer"
                value={entryType === 'todo' ? layer : subjectIdForEvent}
                onChange={(e) => setLayer(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
              >
                {entryType === 'todo' && <option value="personal">Personal Calendar</option>}
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shortLabel} — {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                Priority
              </span>
              <div
                role="radiogroup"
                aria-label="Choose priority"
                className="grid grid-cols-3 p-1 rounded-xl bg-[#F4F4F6] dark:bg-[#1E1E26] border border-black/[0.06] dark:border-white/[0.08]"
              >
                {(['high', 'medium', 'low'] as const).map((level) => {
                  const active = priority === level;
                  const activeClass =
                    level === 'high'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : level === 'medium'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] shadow-xs';
                  return (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPriority(level)}
                      className={`py-1.5 rounded-lg text-[12px] font-semibold capitalize transition-all cursor-pointer ${
                        active
                          ? activeClass
                          : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {entryType === 'todo' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="flex items-center gap-1 text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  <span>Adding Date</span>
                  <Lock className="w-3 h-3 text-[#8A8A93]" aria-hidden="true" />
                </span>
                <div
                  aria-label={`Adding Date locked to ${formatDisplayDate(todayIso)}`}
                  aria-readonly="true"
                  className="w-full px-3 py-2 rounded-xl bg-[#F4F4F6] dark:bg-[#121218] border border-black/[0.08] dark:border-white/[0.08] text-[13px] font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA] flex items-center justify-between select-none cursor-not-allowed"
                >
                  <span>{formatDisplayDate(todayIso)}</span>
                  <span className="text-[11px] font-sans text-[#8A8A93] dark:text-[#71717A]">
                    Locked
                  </span>
                </div>
              </div>
              <div>
                <label
                  htmlFor="slot-submission-date"
                  className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1"
                >
                  Submission Date
                </label>
                <input
                  id="slot-submission-date"
                  type="date"
                  required
                  value={submissionDate}
                  onChange={(e) => setSubmissionDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13px] font-mono text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={submissionDate}
                  onChange={(e) => setSubmissionDate(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[12.5px] font-mono text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Time Slot
                </label>
                <input
                  type="text"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[12.5px] font-mono text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                  Venue
                </label>
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[12.5px] text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="slot-details"
              className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1"
            >
              Notes (Optional)
            </label>
            <textarea
              id="slot-details"
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Add description, syllabus scope, or submission details"
              className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-[13px] font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save to Calendar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

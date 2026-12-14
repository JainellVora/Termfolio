import React, { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { CalendarLayer, PriorityLevel, Subject, TodoItem } from '../types/academic';
import { addDaysToIso, formatDisplayDate } from '../utils/calendarUtils';

interface AddEntryModalProps {
  open: boolean;
  todayIso: string;
  subjects: Subject[];
  onClose: () => void;
  onAddTodo: (todo: Omit<TodoItem, 'id'>) => void;
}

export const AddEntryModal: React.FC<AddEntryModalProps> = ({
  open,
  todayIso,
  subjects,
  onClose,
  onAddTodo,
}) => {
  const [title, setTitle] = useState('');
  const [layer, setLayer] = useState<CalendarLayer>('personal');
  const [submissionDate, setSubmissionDate] = useState(() => addDaysToIso(todayIso, 3));
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [details, setDetails] = useState('');

  useEffect(() => {
    if (!open) return;
    setSubmissionDate(addDaysToIso(todayIso, 3));
    setPriority('medium');
  }, [open, todayIso]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !submissionDate) return;
    onAddTodo({
      title: title.trim(),
      layer,
      addedDate: todayIso,
      submissionDate,
      priority,
      completed: false,
      details: details.trim(),
    });
    setTitle('');
    setDetails('');
    setPriority('medium');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-todo-modal-title"
      className="fixed inset-0 z-50 bg-black/40 dark:bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#17171E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h3
              id="add-todo-modal-title"
              className="text-[16px] sm:text-[17px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
            >
              Add To-Do & Sync to Main Calendar
            </h3>
            <p className="text-[12px] sm:text-[12.5px] text-[#71717A] dark:text-[#A1A1AA]">
              Adding Date is automatically locked to today and syncs with your calendar and task list.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#23232D] cursor-pointer shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          <div>
            <label
              htmlFor="modal-todo-title"
              className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1"
            >
              Task / Deadline Title
            </label>
            <input
              id="modal-todo-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Submit Analysis of Algorithms Assignment"
              className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[14px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                htmlFor="modal-submission-date"
                className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1"
              >
                Submission Date
              </label>
              <input
                id="modal-submission-date"
                type="date"
                required
                value={submissionDate}
                onChange={(e) => setSubmissionDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13px] font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="modal-layer"
                className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1"
              >
                Calendar (Personal or Subject)
              </label>
              <select
                id="modal-layer"
                value={layer}
                onChange={(e) => setLayer(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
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
                aria-label="Task priority"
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

          <div>
            <label
              htmlFor="modal-details"
              className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1"
            >
              Notes (Optional)
            </label>
            <textarea
              id="modal-details"
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Submission instructions, chapters to cover, or lab requirements"
              className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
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
              className="px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] hover:bg-[#27272A] dark:hover:bg-white text-white dark:text-[#18181B] text-[13px] font-semibold cursor-pointer"
            >
              Add to Calendar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

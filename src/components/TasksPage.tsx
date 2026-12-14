import React from 'react';
import { Calendar as CalendarIcon, Check, Plus, Trash2 } from 'lucide-react';
import { Subject, TodoItem } from '../types/academic';
import {
  formatShortDate,
  getLayerStyle,
  getPriorityStyle,
  PRIORITY_WEIGHT,
} from '../utils/calendarUtils';

interface TasksPageProps {
  todos: TodoItem[];
  subjects: Subject[];
  onOpenAddTask: () => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onSelectTodo: (id: string) => void;
}

export const TasksPage: React.FC<TasksPageProps> = ({
  todos,
  subjects,
  onOpenAddTask,
  onToggleTodo,
  onDeleteTodo,
  onSelectTodo,
}) => {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const remainingCount = todos.filter((t) => !t.completed).length;

  const sortedTodos = [...todos].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.submissionDate !== b.submissionDate) {
      return a.submissionDate.localeCompare(b.submissionDate);
    }
    return (
      PRIORITY_WEIGHT[a.priority ?? 'medium'] -
      PRIORITY_WEIGHT[b.priority ?? 'medium']
    );
  });

  return (
    <div className="max-w-[820px] mx-auto space-y-6 py-2">
      {/* Header matching screenshot */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-grotesk text-[28px] sm:text-[34px] md:text-[36px] font-bold tracking-[-0.03em] text-[#18181B] dark:text-[#F4F4F5] leading-[1.1]">
            Tasks
          </h1>
          <p className="text-[13.5px] sm:text-[14px] text-[#71717A] dark:text-[#A1A1AA] mt-1 tabular-nums">
            {remainingCount} {remainingCount === 1 ? 'task' : 'tasks'} left to complete
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddTask}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#18181B] dark:bg-[#F4F4F5] hover:bg-[#27272A] dark:hover:bg-white text-white dark:text-[#18181B] text-[13.5px] font-grotesk font-semibold shadow-[0_6px_20px_rgba(0,0,0,0.14)] hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add task</span>
        </button>
      </header>

      {/* Main Tasks Container */}
      <div className="os-glass-card border rounded-3xl overflow-hidden transition-colors">
        {sortedTodos.length === 0 ? (
          <div className="py-14 sm:py-16 px-6 text-center">
            <p className="text-[14px] text-[#8A8A93] dark:text-[#71717A]">
              No tasks yet. Add one to get started.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.05] dark:divide-white/[0.07]">
            {sortedTodos.map((todo) => {
              const subj = subjectMap.get(todo.layer);
              const style = getLayerStyle(todo.layer);
              const priorityStyle = getPriorityStyle(todo.priority);
              const layerTag = subj ? subj.shortLabel : 'Personal';

              return (
                <li
                  key={todo.id}
                  className="px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 sm:gap-4 hover:bg-[#FAFAFC] dark:hover:bg-[#1A1A22] transition-colors group"
                >
                  <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleTodo(todo.id)}
                      aria-label={
                        todo.completed ? `Mark "${todo.title}" incomplete` : `Complete "${todo.title}"`
                      }
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        todo.completed
                          ? 'bg-[#18181B] dark:bg-[#F4F4F5] border-[#18181B] dark:border-[#F4F4F5] text-white dark:text-[#18181B]'
                          : 'border-black/[0.2] dark:border-white/[0.22] bg-white dark:bg-[#1E1E26] hover:border-[#5B5BF0]'
                      }`}
                    >
                      {todo.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectTodo(todo.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer focus:outline-none"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span
                          className={`text-[14px] sm:text-[14.5px] font-semibold transition-colors break-words ${
                            todo.completed
                              ? 'line-through text-[#A1A1AA] dark:text-[#52525B]'
                              : 'text-[#18181B] dark:text-[#F4F4F5] group-hover:text-[#5B5BF0] dark:group-hover:text-indigo-300'
                          }`}
                        >
                          {todo.title}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold uppercase tracking-wide ${style.surfaceClass} ${style.textClass}`}
                        >
                          {layerTag}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${priorityStyle.badgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dotClass}`} />
                          {priorityStyle.label}
                        </span>
                      </div>

                      {todo.details && (
                        <p className="text-[12.5px] sm:text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5 line-clamp-1">
                          {todo.details}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1.5 text-[11px] sm:text-[11.5px] font-mono tabular-nums text-[#8A8A93] dark:text-[#71717A]">
                        <span className="inline-flex items-center gap-1">
                          <CalendarIcon className="w-3 h-3" aria-hidden="true" />
                          Added {formatShortDate(todo.addedDate)}
                        </span>
                        <span>·</span>
                        <span className="text-[#52525B] dark:text-[#D4D4D8] font-medium">
                          Due {formatShortDate(todo.submissionDate)}
                        </span>
                      </div>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteTodo(todo.id)}
                    aria-label={`Delete "${todo.title}"`}
                    className="p-2 rounded-xl text-[#71717A] sm:text-[#A1A1AA] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

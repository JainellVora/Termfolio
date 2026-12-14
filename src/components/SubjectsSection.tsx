import React from 'react';
import { Subject } from '../types/academic';
import { getLayerStyle, getSubjectProgress } from '../utils/calendarUtils';
import { SubjectIcon } from './SubjectIcon';

interface SubjectCardProps {
  subject: Subject;
  compact?: boolean;
  onClick: () => void;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  compact = false,
  onClick,
}) => {
  const progress = getSubjectProgress(subject);
  const style = getLayerStyle(subject.id);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group os-glass-card border rounded-3xl p-4 sm:p-5 hover:border-black/[0.2] dark:hover:border-white/[0.28] hover:-translate-y-1 transition-all duration-200 text-left flex flex-col justify-between min-h-[176px] sm:min-h-[196px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5BF0]"
    >
      {/* Top row: Pastel icon square + crisp tag chip */}
      <div className="w-full flex items-start justify-between gap-2 mb-4 sm:mb-5">
        <span
          className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.05] ${style.iconBgClass} ${style.iconTextClass}`}
        >
          <SubjectIcon iconKey={subject.iconKey} />
        </span>

        <span className="px-2.5 py-1 rounded-xl bg-black/[0.045] dark:bg-white/[0.08] border border-black/[0.06] dark:border-white/[0.12] font-mono text-[10.5px] font-semibold tracking-wider text-[#52525B] dark:text-[#D4D4D8] uppercase shrink-0">
          {subject.shortLabel}
        </span>
      </div>

      {/* Middle: Subject Name + Next topic */}
      <div className="space-y-1 mb-4 sm:mb-5 min-w-0">
        <h3 className="font-grotesk text-[14.5px] sm:text-[15px] font-semibold text-[#18181B] dark:text-[#F4F4F5] leading-[1.32] tracking-[-0.015em] group-hover:text-[#4F46E5] dark:group-hover:text-indigo-300 transition-colors">
          {subject.name}
        </h3>
        <p className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] truncate">
          Next: {subject.nextTopic}
        </p>
      </div>

      {/* Bottom: Progress stats + colored progress bar */}
      <div className="w-full space-y-2 mt-auto pt-3 border-t border-black/[0.06] dark:border-white/[0.09]">
        {!compact && (
          <div className="flex items-center justify-between gap-2 text-[11.5px] tabular-nums">
            <span className="font-medium text-[#52525B] dark:text-[#D4D4D8]">
              {progress.percent}% complete
            </span>
            <span className="text-[#A1A1AA] dark:text-[#71717A] whitespace-nowrap">
              {subject.classCount} classes
            </span>
          </div>
        )}
        <div className="w-full h-[5px] rounded-full bg-black/[0.06] dark:bg-white/[0.1] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${style.barFillClass}`}
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </div>
    </button>
  );
};

interface SubjectsSectionProps {
  subjects: Subject[];
  onOpenSubject: (subjectId: string) => void;
  onViewAllSubjects: () => void;
}

export const SubjectsSection: React.FC<SubjectsSectionProps> = ({
  subjects,
  onOpenSubject,
  onViewAllSubjects,
}) => {
  return (
    <section id="subjects-overview" aria-labelledby="subjects-heading" className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2
            id="subjects-heading"
            className="font-grotesk text-[20px] font-bold tracking-[-0.025em] text-[#18181B] dark:text-[#F4F4F5] leading-tight"
          >
            My Subjects
          </h2>
          <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
            Semester 4 · 2024–25
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAllSubjects}
          className="text-[13.5px] font-grotesk font-medium text-[#5B5BF0] dark:text-indigo-300 hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap"
        >
          View all
        </button>
      </div>

      {/* Responsive multi-column grid: 1 -> 2 (480px) -> 3 (md) -> 4 (lg) -> 5 (xl) */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
        {subjects.map((subject) => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            onClick={() => onOpenSubject(subject.id)}
          />
        ))}
      </div>
    </section>
  );
};

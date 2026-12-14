import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { Subject } from '../types/academic';
import { SubjectCard } from './SubjectsSection';

interface SubjectsPageProps {
  subjects: Subject[];
  onOpenSubject: (subjectId: string) => void;
  onAddSubject: (subject: {
    code: string;
    name: string;
    instructor: string;
    credits: number;
  }) => void;
}

export const SubjectsPage: React.FC<SubjectsPageProps> = ({
  subjects,
  onOpenSubject,
  onAddSubject,
}) => {
  const [query, setQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [subjCode, setSubjCode] = useState('');
  const [subjName, setSubjName] = useState('');
  const [subjInstructor, setSubjInstructor] = useState('');
  const [subjCredits, setSubjCredits] = useState('3');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.shortLabel.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.nextTopic.toLowerCase().includes(q)
    );
  }, [subjects, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjCode.trim() || !subjName.trim()) return;
    onAddSubject({
      code: subjCode.trim().toUpperCase(),
      name: subjName.trim(),
      instructor: subjInstructor.trim() || 'Faculty Assigned',
      credits: Math.max(1, Math.min(6, Number(subjCredits) || 3)),
    });
    setSubjCode('');
    setSubjName('');
    setSubjInstructor('');
    setSubjCredits('3');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-grotesk text-[32px] sm:text-[36px] font-bold tracking-[-0.03em] text-[#18181B] dark:text-[#F4F4F5] leading-[1.1]">
            Subjects
          </h1>
          <p className="text-[14px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
            All {subjects.length} subjects in your current semester
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-full os-glass-card border hover:border-black/[0.2] dark:hover:border-white/[0.28] text-[13px] font-grotesk font-medium text-[#18181B] dark:text-[#F4F4F5] cursor-pointer transition-all"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add subject</span>
        </button>
      </header>

      {/* Full-width search bar */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-[#8A8A93] absolute left-4.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find a subject by name or code"
          aria-label="Find a subject by name or code"
          className="w-full h-12 pl-11 pr-10 rounded-full os-glass-card border text-[14px] text-[#18181B] dark:text-[#F4F4F5] placeholder:text-[#8A8A93] focus:outline-none focus:border-[#5B5BF0]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#8A8A93] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Responsive grid */}
      {filtered.length === 0 ? (
        <div className="os-glass-card border rounded-3xl py-14 sm:py-16 px-6 text-center">
          <p className="text-[14.5px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
            No subjects matched &ldquo;{query}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filtered.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onClick={() => onOpenSubject(subject.id)}
            />
          ))}
        </div>
      )}

      {/* Add Subject Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-subject-page-title"
          className="fixed inset-0 z-50 bg-black/40 dark:bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-white dark:bg-[#17171E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
              <h3
                id="add-subject-page-title"
                className="text-[17px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
              >
                Add New Subject
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#23232D] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Short Code
                  </label>
                  <input
                    type="text"
                    required
                    value={subjCode}
                    onChange={(e) => setSubjCode(e.target.value)}
                    placeholder="ML"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    required
                    value={subjName}
                    onChange={(e) => setSubjName(e.target.value)}
                    placeholder="Machine Learning"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Instructor
                  </label>
                  <input
                    type="text"
                    value={subjInstructor}
                    onChange={(e) => setSubjInstructor(e.target.value)}
                    placeholder="Dr. Ananya Rao"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Credits
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={subjCredits}
                    onChange={(e) => setSubjCredits(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-[13px] font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[13px] font-medium cursor-pointer"
                >
                  Create Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

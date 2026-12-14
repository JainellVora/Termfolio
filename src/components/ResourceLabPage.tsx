import React, { useMemo, useState } from 'react';
import { ArrowLeft, Plus, Search, X } from 'lucide-react';
import { ResourceLabModule } from '../types/academic';
import { getLayerStyle, getSubjectProgress } from '../utils/calendarUtils';
import { SubjectIcon } from './SubjectIcon';

interface ResourceLabPageProps {
  modules: ResourceLabModule[];
  onBack: () => void;
  onOpenModule: (moduleId: string) => void;
  onAddModule: (payload: {
    code: string;
    name: string;
    coordinator: string;
    labRoom: string;
  }) => void;
}

export const ResourceLabPage: React.FC<ResourceLabPageProps> = ({
  modules,
  onBack,
  onOpenModule,
  onAddModule,
}) => {
  const [query, setQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [labCode, setLabCode] = useState('');
  const [labName, setLabName] = useState('');
  const [labCoordinator, setLabCoordinator] = useState('');
  const [labRoom, setLabRoom] = useState('CS Lab 2');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return modules;
    return modules.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.shortLabel.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.nextTopic.toLowerCase().includes(q)
    );
  }, [modules, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!labCode.trim() || !labName.trim()) return;
    onAddModule({
      code: labCode.trim().toUpperCase(),
      name: labName.trim(),
      coordinator: labCoordinator.trim() || 'Lab Coordinator',
      labRoom: labRoom.trim() || 'Resource Lab',
    });
    setLabCode('');
    setLabName('');
    setLabCoordinator('');
    setLabRoom('CS Lab 2');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#5B5BF0] dark:text-indigo-400 hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Dashboard</span>
      </button>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-grotesk text-[32px] sm:text-[36px] font-bold tracking-[-0.03em] text-[#18181B] dark:text-[#F4F4F5] leading-[1.1]">
            Resource Lab
          </h1>
          <p className="text-[14px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
            All {modules.length} independent lab modules, kits, and practical trackers
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-full os-glass-card border hover:border-black/[0.2] dark:hover:border-white/[0.28] text-[13px] font-grotesk font-medium text-[#18181B] dark:text-[#F4F4F5] cursor-pointer transition-all"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add lab module</span>
        </button>
      </header>

      {/* Search bar */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-[#8A8A93] absolute left-4.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find a lab module by name or code"
          aria-label="Find a lab module by name or code"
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
            No lab modules matched &ldquo;{query}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filtered.map((mod) => {
            const progress = getSubjectProgress(mod);
            const style = getLayerStyle(mod.accentKey);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onOpenModule(mod.id)}
                className="group os-glass-card border rounded-3xl p-4 sm:p-5 hover:border-black/[0.2] dark:hover:border-white/[0.28] hover:-translate-y-1 transition-all duration-200 text-left flex flex-col justify-between min-h-[176px] sm:min-h-[196px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5BF0]"
              >
                <div className="w-full flex items-start justify-between gap-2 mb-4 sm:mb-5">
                  <span
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.05] ${style.iconBgClass} ${style.iconTextClass}`}
                  >
                    <SubjectIcon iconKey={mod.iconKey} />
                  </span>

                  <span className="px-2.5 py-1 rounded-xl bg-black/[0.045] dark:bg-white/[0.08] border border-black/[0.06] dark:border-white/[0.12] font-mono text-[10.5px] font-semibold tracking-wider text-[#52525B] dark:text-[#D4D4D8] uppercase shrink-0">
                    {mod.shortLabel}
                  </span>
                </div>

                <div className="space-y-1 mb-4 sm:mb-5 min-w-0">
                  <h3 className="font-grotesk text-[14.5px] sm:text-[15px] font-semibold text-[#18181B] dark:text-[#F4F4F5] leading-[1.32] tracking-[-0.015em] group-hover:text-[#4F46E5] dark:group-hover:text-indigo-300 transition-colors">
                    {mod.name}
                  </h3>
                  <p className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                    Next: {mod.nextTopic}
                  </p>
                </div>

                <div className="w-full space-y-2 mt-auto pt-3 border-t border-black/[0.06] dark:border-white/[0.09]">
                  <div className="flex items-center justify-between gap-2 text-[11.5px] tabular-nums">
                    <span className="font-medium text-[#52525B] dark:text-[#D4D4D8]">
                      {progress.percent}% complete
                    </span>
                    <span className="text-[#A1A1AA] dark:text-[#71717A] whitespace-nowrap">
                      {mod.sessionCount} sessions
                    </span>
                  </div>
                  <div className="w-full h-[5px] rounded-full bg-black/[0.06] dark:bg-white/[0.1] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${style.barFillClass}`}
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Add Lab Module Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-lab-module-title"
          className="fixed inset-0 z-50 bg-black/40 dark:bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-white dark:bg-[#17171E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
              <h3
                id="add-lab-module-title"
                className="text-[17px] font-bold text-[#18181B] dark:text-[#F4F4F5]"
              >
                Add Resource Lab Module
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
                    Lab Tag
                  </label>
                  <input
                    type="text"
                    required
                    value={labCode}
                    onChange={(e) => setLabCode(e.target.value)}
                    placeholder="NET LAB"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Module Name
                  </label>
                  <input
                    type="text"
                    required
                    value={labName}
                    onChange={(e) => setLabName(e.target.value)}
                    placeholder="Computer Networks Packet Lab"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Coordinator
                  </label>
                  <input
                    type="text"
                    value={labCoordinator}
                    onChange={(e) => setLabCoordinator(e.target.value)}
                    placeholder="Lab Instructor"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                    Lab Room
                  </label>
                  <input
                    type="text"
                    value={labRoom}
                    onChange={(e) => setLabRoom(e.target.value)}
                    placeholder="CS Lab 2"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E26] border border-black/[0.12] dark:border-white/[0.14] text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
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
                  Create Lab Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

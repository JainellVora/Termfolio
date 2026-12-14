import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  FlaskConical,
  Pencil,
  Video,
  X,
} from 'lucide-react';
import { QuickAccessLink } from '../types/academic';

interface QuickAccessSectionProps {
  links: QuickAccessLink[];
  onOpenResourceLab: () => void;
  onUpdateLinkUrl: (id: QuickAccessLink['id'], url: string) => void;
}

export const QuickAccessSection: React.FC<QuickAccessSectionProps> = ({
  links,
  onOpenResourceLab,
  onUpdateLinkUrl,
}) => {
  const [editingId, setEditingId] = useState<QuickAccessLink['id'] | null>(null);
  const [draftUrl, setDraftUrl] = useState('');

  const startEdit = (e: React.MouseEvent, link: QuickAccessLink) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingId(link.id);
    setDraftUrl(link.url);
  };

  const commitEdit = (id: QuickAccessLink['id']) => {
    const trimmed = draftUrl.trim();
    if (trimmed) {
      onUpdateLinkUrl(id, trimmed);
    }
    setEditingId(null);
  };

  return (
    <section id="quick-access" aria-labelledby="quick-access-heading" className="space-y-4">
      <div>
        <h2
          id="quick-access-heading"
          className="font-grotesk text-[20px] font-bold tracking-[-0.025em] text-[#18181B] dark:text-[#F4F4F5] leading-tight"
        >
          Quick Access
        </h2>
        <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
          Your everyday academic tools
        </p>
      </div>

      {/* Side-by-side 2-column frosted glass cards matching login UI */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {links.map((link) => {
          const isLab = link.id === 'resource-lab';
          const isEditing = editingId === link.id;

          if (isEditing) {
            return (
              <div
                key={link.id}
                className="os-glass-card border rounded-3xl px-4 sm:px-5 py-4 flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#E5F6EE] dark:bg-emerald-500/15 text-[#148863] dark:text-emerald-300 flex items-center justify-center shrink-0">
                  <Video className="w-5 h-5" aria-hidden="true" />
                </div>
                <input
                  type="url"
                  value={draftUrl}
                  onChange={(e) => setDraftUrl(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  autoFocus
                  className="flex-1 min-w-[160px] text-[13px] px-3.5 py-2 rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F7F7F9] dark:bg-[#1E1E26] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#5B5BF0]"
                />
                <div className="flex items-center gap-1.5 ml-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => commitEdit(link.id)}
                    className="p-2 rounded-full bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] hover:opacity-90 cursor-pointer"
                    aria-label="Save Google Meet link"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="p-2 rounded-full bg-[#F4F4F6] dark:bg-[#22222B] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
                    aria-label="Cancel editing"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          }

          if (isLab) {
            return (
              <button
                key={link.id}
                type="button"
                onClick={onOpenResourceLab}
                className="group os-glass-card border rounded-3xl px-4 sm:px-5 py-4 sm:py-4.5 hover:border-black/[0.2] dark:hover:border-white/[0.28] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5BF0]"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#EEF0FF] dark:bg-indigo-500/15 text-[#5B5BF0] dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <FlaskConical className="w-[19px] h-[19px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-grotesk text-[15px] sm:text-[15.5px] font-semibold text-[#18181B] dark:text-[#F4F4F5] leading-snug">
                      {link.label}
                    </h3>
                    <p className="text-[12.5px] sm:text-[13px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                      {link.subtitle}
                    </p>
                  </div>
                </div>
                <span className="w-9 h-9 rounded-full bg-black/[0.05] dark:bg-white/[0.08] group-hover:bg-[#18181B] dark:group-hover:bg-white text-[#52525B] dark:text-white/80 group-hover:text-white dark:group-hover:text-black flex items-center justify-center transition-all duration-200 shrink-0">
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          }

          return (
            <div
              key={link.id}
              className="group relative os-glass-card border rounded-3xl hover:border-black/[0.2] dark:hover:border-white/[0.28] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between"
            >
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-4 sm:px-5 py-4 sm:py-4.5 flex items-center justify-between gap-3 sm:gap-4 min-w-0"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#E5F6EE] dark:bg-emerald-500/15 text-[#148863] dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <Video className="w-[19px] h-[19px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-grotesk text-[15px] sm:text-[15.5px] font-semibold text-[#18181B] dark:text-[#F4F4F5] leading-snug">
                      {link.label}
                    </h3>
                    <p className="text-[12.5px] sm:text-[13px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                      {link.subtitle}
                    </p>
                  </div>
                </div>
                <span className="w-9 h-9 rounded-full bg-black/[0.05] dark:bg-white/[0.08] group-hover:bg-[#18181B] dark:group-hover:bg-white text-[#52525B] dark:text-white/80 group-hover:text-white dark:group-hover:text-black flex items-center justify-center transition-all duration-200 shrink-0">
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
              <button
                type="button"
                onClick={(e) => startEdit(e, link)}
                className="mr-2.5 sm:mr-3 p-2 rounded-full text-[#71717A] sm:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-black/[0.06] dark:hover:bg-white/[0.1] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer shrink-0"
                aria-label="Edit Google Meet URL"
                title="Edit Google Meet URL"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};

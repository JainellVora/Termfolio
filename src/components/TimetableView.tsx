import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  Coffee,
  Grid3X3,
  List,
  Users,
} from 'lucide-react';
import { Subject } from '../types/academic';
import {
  getWeekdayKeyFromIso,
  TIMETABLE_AFTERNOON_BATCHES,
  TIMETABLE_AFTERNOON_PERIODS,
  TIMETABLE_AFTERNOON_SPAN_LABEL,
  TIMETABLE_BREAK_TIME,
  TIMETABLE_DAYS,
  TIMETABLE_LEGEND,
  TIMETABLE_MORNING_PERIODS,
  TIMETABLE_WEEK_LABEL,
  TimetableDayKey,
} from '../data/timetableData';
import { getLayerStyle } from '../utils/calendarUtils';

interface TimetableMatrixCardProps {
  todayIso: string;
  subjects: Subject[];
  compact?: boolean;
  mobileView: 'day' | 'week';
  selectedDayKey: TimetableDayKey;
  onSelectDayKey: (day: TimetableDayKey) => void;
  onOpenSubject: (subjectId: string) => void;
}

const TimetableMatrixCard: React.FC<TimetableMatrixCardProps> = ({
  todayIso,
  subjects,
  compact = false,
  mobileView,
  selectedDayKey,
  onSelectDayKey,
  onOpenSubject,
}) => {
  const todayDayKey = useMemo(
    () => TIMETABLE_DAYS.find((day) => day.isoDate === todayIso)?.key ?? null,
    [todayIso]
  );
  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const selectedDayMeta =
    TIMETABLE_DAYS.find((d) => d.key === selectedDayKey) ?? TIMETABLE_DAYS[0];

  return (
    <div className="os-glass-card border rounded-3xl overflow-hidden transition-colors min-w-0">
      {/* Mobile Day View (< md) */}
      {mobileView === 'day' && (
        <div className="md:hidden">
          {/* Day selector pill row */}
          <div className="px-3.5 py-3 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#FAFAFC] dark:bg-[#121217] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {TIMETABLE_DAYS.map((day) => {
              const active = day.key === selectedDayKey;
              const isToday = day.key === todayDayKey;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => onSelectDayKey(day.key)}
                  className={`flex-1 min-w-[52px] py-2 px-2 rounded-2xl text-center transition-all cursor-pointer shrink-0 border ${
                    active
                      ? 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] border-transparent shadow-sm'
                      : 'bg-white/80 dark:bg-[#1C1C23] text-[#52525B] dark:text-[#A1A1AA] border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.14] dark:hover:border-white/[0.16]'
                  }`}
                >
                  <span className="block text-[11.5px] font-grotesk font-semibold leading-tight">
                    {day.shortLabel}
                  </span>
                  <span
                    className={`block text-[10px] font-mono mt-0.5 leading-tight ${
                      active ? 'opacity-80' : 'text-[#71717A] dark:text-[#8A8A93]'
                    }`}
                  >
                    {day.shortDateLabel}
                  </span>
                  {isToday && (
                    <span
                      aria-hidden="true"
                      className={`mx-auto mt-1 block w-1.5 h-1.5 rounded-full ${
                        active ? 'bg-emerald-400 dark:bg-emerald-600' : 'bg-[#5B5BF0]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between px-1 pb-0.5">
              <div className="flex items-center gap-2">
                <h3 className="font-grotesk text-[15px] font-bold text-[#18181B] dark:text-[#F4F4F5]">
                  {selectedDayMeta.label}
                </h3>
                {selectedDayMeta.key === todayDayKey && (
                  <span className="px-2 py-0.5 rounded-full bg-[#ECECFE] dark:bg-indigo-500/20 text-[#4F46E5] dark:text-indigo-300 text-[10px] font-mono font-semibold uppercase tracking-wider">
                    Today
                  </span>
                )}
              </div>
              <span className="text-[11.5px] font-mono text-[#71717A] dark:text-[#A1A1AA]">
                {selectedDayMeta.dateLabel}
              </span>
            </div>

            {/* Morning Periods 1–3 */}
            {TIMETABLE_MORNING_PERIODS.map((period) => {
              const slot = period.slots[selectedDayKey];
              const subj = subjectMap.get(slot.subjectId);
              const style = getLayerStyle(slot.subjectId);
              return (
                <button
                  key={period.periodNo}
                  type="button"
                  onClick={() => onOpenSubject(slot.subjectId)}
                  className="w-full rounded-2xl border border-black/[0.06] dark:border-white/[0.09] bg-white/75 dark:bg-[#17171E] p-3 flex items-center gap-3 text-left hover:border-black/[0.16] dark:hover:border-white/[0.2] transition-all cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F4F4F6] dark:bg-[#23232D] flex items-center justify-center shrink-0">
                    <span className="text-[12px] font-mono font-semibold text-[#18181B] dark:text-[#F4F4F5] leading-none">
                      P{period.periodNo}
                    </span>
                  </div>

                  <span
                    className={`w-1 self-stretch rounded-full shrink-0 ${style.accentBarClass}`}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10.5px] font-mono font-semibold ${style.surfaceClass} ${style.textClass}`}
                      >
                        {slot.code}
                      </span>
                    </div>
                    <p className="text-[13.5px] font-grotesk font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate mt-1">
                      {subj?.name ?? slot.code}
                    </p>
                    <p className="text-[11.5px] font-mono text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                      {period.shortTime}
                    </p>
                  </div>
                </button>
              );
            })}

            {/* Break Banner */}
            <div className="rounded-2xl bg-[#F4F4F6]/85 dark:bg-[#1E1E26] border border-dashed border-black/[0.1] dark:border-white/[0.14] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[11.5px] font-mono font-semibold uppercase tracking-[0.14em] text-[#52525B] dark:text-[#D4D4D8]">
                <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Break</span>
              </span>
              <span className="text-[11px] font-mono text-[#71717A] dark:text-[#A1A1AA]">
                {TIMETABLE_BREAK_TIME}
              </span>
            </div>

            {/* Afternoon Block (Periods 4–8) */}
            <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.09] bg-white/75 dark:bg-[#17171E] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-mono font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#D4D4D8]">
                  Periods 4 – 8
                </span>
                <span className="text-[11.5px] font-mono text-[#71717A] dark:text-[#A1A1AA]">
                  {TIMETABLE_AFTERNOON_SPAN_LABEL}
                </span>
              </div>

              <div className="grid gap-2 grid-cols-1">
                {TIMETABLE_AFTERNOON_BATCHES[selectedDayKey].map((batchSlot) => {
                  const subj = subjectMap.get(batchSlot.subjectId);
                  const style = getLayerStyle(batchSlot.subjectId);
                  return (
                    <button
                      key={batchSlot.batch}
                      type="button"
                      onClick={() => onOpenSubject(batchSlot.subjectId)}
                      className={`rounded-xl p-3 text-left transition-all cursor-pointer border border-black/[0.04] dark:border-white/[0.06] ${style.surfaceClass}`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`text-[11px] font-mono font-bold uppercase tracking-wider ${style.textClass}`}
                        >
                          Batch {batchSlot.batch}
                        </span>
                      </div>
                      <p
                        className={`font-grotesk text-[14px] font-bold mt-1.5 ${style.textClass}`}
                      >
                        {batchSlot.code}
                      </p>
                      <p
                        className={`text-[11px] truncate mt-0.5 ${style.textClass} opacity-75`}
                      >
                        {subj?.name ?? 'Research Methodology'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Weekly Matrix Table (always shown on md+, and on mobile when 'week' selected) */}
      <div
        className={`${
          mobileView === 'week' ? 'block' : 'hidden md:block'
        } overflow-x-auto`}
      >
        <table className="w-full min-w-[900px] border-collapse table-fixed">
          <colgroup>
            <col className="w-[68px]" />
            <col className={compact ? 'w-[172px]' : 'w-[182px]'} />
            {TIMETABLE_DAYS.map((day) => (
              <col key={day.key} />
            ))}
          </colgroup>
          <thead>
            <tr className="bg-[#FAFAFC] dark:bg-[#121217] border-b border-black/[0.07] dark:border-white/[0.09]">
              <th
                scope="col"
                className="px-2 py-3 text-center text-[10.5px] font-mono font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] border-r border-black/[0.05] dark:border-white/[0.07]"
              >
                Period
                <span className="block text-[9.5px] font-medium opacity-75">No.</span>
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-center text-[10.5px] font-mono font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] border-r border-black/[0.06] dark:border-white/[0.08]"
              >
                Time
              </th>
              {TIMETABLE_DAYS.map((day, idx) => {
                const isToday = day.key === todayDayKey;
                return (
                  <th
                    key={day.key}
                    scope="col"
                    className={`px-2 py-2.5 text-center ${
                      idx < TIMETABLE_DAYS.length - 1
                        ? 'border-r border-black/[0.05] dark:border-white/[0.07]'
                        : ''
                    } ${
                      isToday
                        ? 'bg-[#EEF0FF]/80 dark:bg-indigo-500/15'
                        : ''
                    }`}
                  >
                    <div className="inline-flex items-center justify-center gap-1.5">
                      <span
                        className={`font-grotesk text-[12.5px] font-bold ${
                          isToday
                            ? 'text-[#4F46E5] dark:text-indigo-300'
                            : 'text-[#18181B] dark:text-[#F4F4F5]'
                        }`}
                      >
                        {day.label}
                      </span>
                      {isToday && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[#4F46E5] dark:bg-indigo-400 text-white dark:text-[#0B0B14] text-[8.5px] font-mono font-bold uppercase tracking-wider leading-none">
                          Today
                        </span>
                      )}
                    </div>
                    <span className="block text-[10px] font-mono font-medium text-[#71717A] dark:text-[#A1A1AA] mt-0.5 tabular-nums">
                      {day.dateLabel}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {/* Periods 1 – 3 */}
            {TIMETABLE_MORNING_PERIODS.map((period) => (
              <tr
                key={period.periodNo}
                className="border-b border-black/[0.05] dark:border-white/[0.07]"
              >
                <td className="px-2 py-2.5 text-center font-mono text-[12.5px] font-semibold tabular-nums text-[#52525B] dark:text-[#D4D4D8] bg-[#FAFAFC]/70 dark:bg-[#121217]/60 border-r border-black/[0.05] dark:border-white/[0.07]">
                  {period.periodNo}
                </td>
                <td className="px-3 py-2.5 text-center font-mono text-[10.5px] font-medium tabular-nums text-[#52525B] dark:text-[#A1A1AA] bg-[#FAFAFC]/70 dark:bg-[#121217]/60 border-r border-black/[0.06] dark:border-white/[0.08] whitespace-nowrap">
                  {period.timeRange}
                </td>
                {TIMETABLE_DAYS.map((day, idx) => {
                  const slot = period.slots[day.key];
                  const subj = subjectMap.get(slot.subjectId);
                  const style = getLayerStyle(slot.subjectId);
                  const isToday = day.key === todayDayKey;
                  return (
                    <td
                      key={day.key}
                      className={`p-1.5 align-middle ${
                        idx < TIMETABLE_DAYS.length - 1
                          ? 'border-r border-black/[0.05] dark:border-white/[0.07]'
                          : ''
                      } ${
                        isToday ? 'bg-[#EEF0FF]/40 dark:bg-indigo-500/[0.07]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenSubject(slot.subjectId)}
                        title={`${subj?.name ?? slot.code} · ${day.label} (${period.timeRange})`}
                        aria-label={`${slot.code}, ${subj?.name ?? slot.code}, ${day.label} ${period.timeRange}`}
                        className={`w-full h-full ${
                          compact ? 'min-h-[54px] px-2 py-2' : 'min-h-[62px] px-2.5 py-2.5'
                        } rounded-xl text-center transition-all cursor-pointer flex items-center justify-center hover:scale-[1.015] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5BF0] ${style.surfaceClass}`}
                      >
                        <span
                          className={`font-grotesk ${
                            compact ? 'text-[13px]' : 'text-[14px]'
                          } font-bold tracking-tight leading-none ${style.textClass}`}
                        >
                          {slot.code}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Break Row */}
            <tr className="border-b border-black/[0.06] dark:border-white/[0.08] bg-[#F4F4F6]/80 dark:bg-[#191922]">
              <td className="px-2 py-2.5 border-r border-black/[0.05] dark:border-white/[0.07]" />
              <td className="px-3 py-2.5 text-center font-mono text-[10.5px] font-medium tabular-nums text-[#71717A] dark:text-[#A1A1AA] border-r border-black/[0.06] dark:border-white/[0.08] whitespace-nowrap">
                {TIMETABLE_BREAK_TIME}
              </td>
              <td
                colSpan={6}
                className="px-4 py-2.5 text-center font-grotesk text-[11.5px] font-bold tracking-[0.28em] uppercase text-[#52525B] dark:text-[#D4D4D8]"
              >
                <span className="inline-flex items-center gap-2">
                  <Coffee className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                  <span>Break</span>
                </span>
              </td>
            </tr>

            {/* Afternoon Periods 4 – 8 (merged Batch A cell) */}
            {TIMETABLE_AFTERNOON_PERIODS.map((period, rowIdx) => (
              <tr
                key={period.periodNo}
                className={`${compact ? 'h-[44px]' : 'h-[48px]'} ${
                  rowIdx < TIMETABLE_AFTERNOON_PERIODS.length - 1
                    ? 'border-b border-black/[0.045] dark:border-white/[0.06]'
                    : ''
                }`}
              >
                <td className="px-2 text-center align-middle font-mono text-[12px] font-semibold tabular-nums text-[#52525B] dark:text-[#D4D4D8] bg-[#FAFAFC]/70 dark:bg-[#121217]/60 border-r border-black/[0.05] dark:border-white/[0.07]">
                  {period.periodNo}
                </td>
                <td className="px-3 text-center align-middle font-mono text-[10.5px] font-medium tabular-nums text-[#52525B] dark:text-[#A1A1AA] bg-[#FAFAFC]/70 dark:bg-[#121217]/60 border-r border-black/[0.06] dark:border-white/[0.08] whitespace-nowrap">
                  {period.timeRange}
                </td>

                {rowIdx === 0 &&
                  TIMETABLE_DAYS.map((day, idx) => {
                    const batches = TIMETABLE_AFTERNOON_BATCHES[day.key];
                    const isToday = day.key === todayDayKey;
                    return (
                      <td
                        key={day.key}
                        rowSpan={TIMETABLE_AFTERNOON_PERIODS.length}
                        className={`p-1.5 align-middle ${
                          compact ? 'h-[220px]' : 'h-[240px]'
                        } ${
                          idx < TIMETABLE_DAYS.length - 1
                            ? 'border-r border-black/[0.05] dark:border-white/[0.07]'
                            : ''
                        } ${
                          isToday ? 'bg-[#EEF0FF]/40 dark:bg-indigo-500/[0.07]' : ''
                        }`}
                      >
                        <div className="grid grid-cols-1 gap-1 h-full">
                          {batches.map((b) => {
                            const subj = subjectMap.get(b.subjectId);
                            const style = getLayerStyle(b.subjectId);
                            return (
                              <button
                                key={b.batch}
                                type="button"
                                onClick={() => onOpenSubject(b.subjectId)}
                                title={`Batch ${b.batch} · ${subj?.name ?? b.code} · ${day.label} (${TIMETABLE_AFTERNOON_SPAN_LABEL})`}
                                aria-label={`Batch ${b.batch}, ${b.code}, ${subj?.name ?? b.code}, ${day.label} ${TIMETABLE_AFTERNOON_SPAN_LABEL}`}
                                className={`h-full rounded-xl px-1 py-2.5 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 hover:scale-[1.015] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5BF0] ${style.surfaceClass}`}
                              >
                                <span
                                  className={`font-grotesk text-[11px] font-bold px-2 py-0.5 rounded-md bg-white/55 dark:bg-black/25 leading-none ${style.textClass}`}
                                >
                                  Batch {b.batch}
                                </span>
                                <span
                                  className={`font-grotesk text-[13.5px] font-bold leading-tight ${style.textClass}`}
                                >
                                  {b.code}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    );
                  })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface TimetableSectionProps {
  todayIso: string;
  subjects: Subject[];
  onOpenSubject: (subjectId: string) => void;
  onViewFullTimetable: () => void;
}

export const TimetableSection: React.FC<TimetableSectionProps> = ({
  todayIso,
  subjects,
  onOpenSubject,
  onViewFullTimetable,
}) => {
  const initialDayKey = getWeekdayKeyFromIso(todayIso) ?? 'mon';
  const [mobileView, setMobileView] = useState<'day' | 'week'>('day');
  const [selectedDayKey, setSelectedDayKey] = useState<TimetableDayKey>(initialDayKey);

  return (
    <section id="timetable-overview" aria-labelledby="timetable-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="timetable-heading"
            className="font-grotesk text-[20px] font-bold tracking-[-0.025em] text-[#18181B] dark:text-[#F4F4F5] leading-tight"
          >
            Timetable
          </h2>
          <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
            SYCM3 · Batch A · {TIMETABLE_WEEK_LABEL}
          </p>
        </div>

        <button
          type="button"
          onClick={onViewFullTimetable}
          className="inline-flex items-center gap-1 text-[13.5px] font-grotesk font-medium text-[#5B5BF0] dark:text-indigo-300 hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <span>Full view</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile Day / Week Switcher */}
      <div className="flex md:hidden items-center justify-between gap-2">
        <span className="text-[11.5px] font-mono text-[#71717A] dark:text-[#A1A1AA]">
          Tap any class to open subject
        </span>
        <div className="inline-flex items-center p-0.5 rounded-xl bg-[#F4F4F6] dark:bg-[#1C1C23] border border-black/[0.05] dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => setMobileView('day')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-medium cursor-pointer transition-colors ${
              mobileView === 'day'
                ? 'bg-white dark:bg-[#2C2C38] text-[#18181B] dark:text-[#F4F4F5] shadow-sm'
                : 'text-[#71717A] dark:text-[#A1A1AA]'
            }`}
          >
            <List className="w-3 h-3" aria-hidden="true" />
            <span>Day</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('week')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-medium cursor-pointer transition-colors ${
              mobileView === 'week'
                ? 'bg-white dark:bg-[#2C2C38] text-[#18181B] dark:text-[#F4F4F5] shadow-sm'
                : 'text-[#71717A] dark:text-[#A1A1AA]'
            }`}
          >
            <Grid3X3 className="w-3 h-3" aria-hidden="true" />
            <span>Week</span>
          </button>
        </div>
      </div>

      <TimetableMatrixCard
        todayIso={todayIso}
        subjects={subjects}
        compact
        mobileView={mobileView}
        selectedDayKey={selectedDayKey}
        onSelectDayKey={setSelectedDayKey}
        onOpenSubject={onOpenSubject}
      />
    </section>
  );
};

interface TimetablePageProps {
  todayIso: string;
  subjects: Subject[];
  onOpenSubject: (subjectId: string) => void;
}

export const TimetablePage: React.FC<TimetablePageProps> = ({
  todayIso,
  subjects,
  onOpenSubject,
}) => {
  const initialDayKey = getWeekdayKeyFromIso(todayIso) ?? 'mon';
  const [mobileView, setMobileView] = useState<'day' | 'week'>('day');
  const [selectedDayKey, setSelectedDayKey] = useState<TimetableDayKey>(initialDayKey);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-grotesk text-[28px] sm:text-[34px] md:text-[36px] font-bold tracking-[-0.03em] text-[#18181B] dark:text-[#F4F4F5] leading-[1.1]">
            Timetable
          </h1>
          <p className="text-[13.5px] sm:text-[14px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
            SYCM3 · Batch A · Week of {TIMETABLE_WEEK_LABEL} · Tap any slot to open its subject
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {/* Mobile Day / Week Switcher */}
          <div className="md:hidden inline-flex items-center p-1 rounded-full bg-[#F4F4F6] dark:bg-[#1C1C23] border border-black/[0.05] dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => setMobileView('day')}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                mobileView === 'day'
                  ? 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B]'
                  : 'text-[#71717A] dark:text-[#A1A1AA]'
              }`}
            >
              <List className="w-3 h-3" aria-hidden="true" />
              <span>Day</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileView('week')}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                mobileView === 'week'
                  ? 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B]'
                  : 'text-[#71717A] dark:text-[#A1A1AA]'
              }`}
            >
              <Grid3X3 className="w-3 h-3" aria-hidden="true" />
              <span>Week</span>
            </button>
          </div>
        </div>
      </header>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="os-glass-card border rounded-3xl p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
            <CalendarDays className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Schedule Window</span>
          </div>
          <p className="font-grotesk text-[16px] sm:text-[17px] font-bold text-[#18181B] dark:text-[#F4F4F5] mt-1.5">
            Mon – Sat
          </p>
          <p className="text-[11.5px] font-mono text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
            {TIMETABLE_WEEK_LABEL}
          </p>
        </div>

        <div className="os-glass-card border rounded-3xl p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Daily Hours</span>
          </div>
          <p className="font-grotesk text-[16px] sm:text-[17px] font-bold text-[#18181B] dark:text-[#F4F4F5] mt-1.5">
            9:00 AM – 6:00 PM
          </p>
          <p className="text-[11.5px] font-mono text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
            Break: 12:00 – 1:00 PM
          </p>
        </div>

        <div className="os-glass-card border rounded-3xl p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
            <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Morning Lectures</span>
          </div>
          <p className="font-grotesk text-[16px] sm:text-[17px] font-bold text-[#18181B] dark:text-[#F4F4F5] mt-1.5">
            18 / week
          </p>
          <p className="text-[11.5px] font-mono text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
            9:00 AM – 12:00 PM
          </p>
        </div>

        <div className="os-glass-card border rounded-3xl p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
            <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Afternoon Session</span>
          </div>
          <p className="font-grotesk text-[16px] sm:text-[17px] font-bold text-[#18181B] dark:text-[#F4F4F5] mt-1.5">
            Batch A
          </p>
          <p className="text-[11.5px] font-mono text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
            RM · 1:00 – 6:00 PM
          </p>
        </div>
      </div>

      {/* Main Timetable Matrix */}
      <TimetableMatrixCard
        todayIso={todayIso}
        subjects={subjects}
        mobileView={mobileView}
        selectedDayKey={selectedDayKey}
        onSelectDayKey={setSelectedDayKey}
        onOpenSubject={onOpenSubject}
      />

      {/* Subject Legend */}
      <section aria-labelledby="timetable-legend-heading" className="space-y-3.5">
        <div>
          <h2
            id="timetable-legend-heading"
            className="font-grotesk text-[18px] font-bold tracking-[-0.02em] text-[#18181B] dark:text-[#F4F4F5]"
          >
            Subjects Key
          </h2>
          <p className="text-[12.5px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
            Weekly schedule summary
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {TIMETABLE_LEGEND.map((item) => {
            const subj = subjectMap.get(item.subjectId);
            const style = getLayerStyle(item.subjectId);
            return (
              <button
                key={item.subjectId}
                type="button"
                onClick={() => onOpenSubject(item.subjectId)}
                className="group os-glass-card border rounded-2xl p-4 text-left hover:border-black/[0.18] dark:hover:border-white/[0.24] hover:-translate-y-0.5 transition-all cursor-pointer flex items-start gap-3"
              >
                <span
                  className={`px-2.5 py-1.5 rounded-xl font-mono text-[11px] font-bold shrink-0 ${style.surfaceClass} ${style.textClass}`}
                >
                  {item.code}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-grotesk text-[14px] font-semibold text-[#18181B] dark:text-[#F4F4F5] leading-snug group-hover:text-[#4F46E5] dark:group-hover:text-indigo-300 transition-colors">
                    {subj?.name ?? item.fallbackName}
                  </p>
                  <p className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                    {item.scheduleSummary} · {item.periodsPerWeekLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import {
  CalendarLayer,
  MainCalendarEvent,
  Subject,
  SubjectScheduleEvent,
  TodoItem,
} from '../types/academic';
import {
  formatDisplayDate,
  formatWeekdayAndDay,
  getLayerStyle,
  getMonthGridDays,
  MONTH_NAMES,
  WEEKDAY_LABELS,
} from '../utils/calendarUtils';
import { SelectedTaskTarget } from './CalendarTaskModals';

interface MainCalendarSectionProps {
  todayIso: string;
  subjects: Subject[];
  calendarEvents: MainCalendarEvent[];
  onSelectTask: (target: SelectedTaskTarget) => void;
  onOpenSlotCreate: (dateIso: string, defaultLayer: CalendarLayer) => void;
}

export const MainCalendarSection: React.FC<MainCalendarSectionProps> = ({
  todayIso,
  subjects,
  calendarEvents,
  onSelectTask,
  onOpenSlotCreate,
}) => {
  const [initYear, initMonth] = todayIso.split('-').map(Number);
  const [viewYear, setViewYear] = useState(initYear || 2026);
  const [viewMonth, setViewMonth] = useState((initMonth ? initMonth - 1 : 11));
  const [activeLayer, setActiveLayer] = useState<'all' | CalendarLayer>('all');
  const [selectedMobileDate, setSelectedMobileDate] = useState<string>(todayIso);

  const gridDays = useMemo(() => getMonthGridDays(viewYear, viewMonth), [viewYear, viewMonth]);

  const filteredEvents = useMemo(() => {
    if (activeLayer === 'all') return calendarEvents;
    return calendarEvents.filter((ev) => ev.layer === activeLayer);
  }, [calendarEvents, activeLayer]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, MainCalendarEvent[]>();
    for (const ev of filteredEvents) {
      const existing = map.get(ev.date) ?? [];
      existing.push(ev);
      map.set(ev.date, existing);
    }
    return map;
  }, [filteredEvents]);

  // Upcoming items on or after todayIso in IST (de-duplicated so a todo shows once by its submission date)
  const upcomingItems = useMemo(() => {
    return filteredEvents
      .filter((ev) => ev.date >= todayIso && ev.sourceType !== 'todo-added' && !ev.completed)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredEvents, todayIso]);

  const visibleUpcoming = upcomingItems.slice(0, 6);
  const mobileDayEvents = eventsByDate.get(selectedMobileDate) ?? [];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const openEventDetail = (ev: MainCalendarEvent) => {
    if (ev.sourceType === 'subject-event') {
      onSelectTask({ kind: 'subject-event', id: ev.sourceId });
    } else {
      onSelectTask({ kind: 'todo', id: ev.sourceId });
    }
  };

  const defaultLayerForCreate: CalendarLayer =
    activeLayer === 'all' ? 'personal' : activeLayer;

  return (
    <section id="main-calendar" aria-labelledby="main-calendar-heading" className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <h2
            id="main-calendar-heading"
            className="font-grotesk text-[20px] font-bold tracking-[-0.025em] text-[#18181B] dark:text-[#F4F4F5] leading-tight"
          >
            Main Calendar
          </h2>
          <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
            Everything important, in one place
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenSlotCreate(todayIso, defaultLayerForCreate)}
          className="inline-flex items-center gap-1.5 px-4 sm:px-4.5 py-2 rounded-full os-glass-card border hover:border-black/[0.2] dark:hover:border-white/[0.28] text-[13px] font-grotesk font-medium text-[#18181B] dark:text-[#F4F4F5] transition-all cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New event</span>
        </button>
      </div>

      {/* Main Calendar Card + Coming Up Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_305px] gap-4 sm:gap-5 items-start">
        {/* Left: Monthly Calendar Card */}
        <div className="os-glass-card border rounded-3xl overflow-hidden transition-colors min-w-0">
          {/* Calendar Toolbar: Month Nav + Subject/Personal Filter Tabs */}
          <div className="px-3.5 sm:px-5 py-3.5 sm:py-4 border-b border-black/[0.05] dark:border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center justify-between sm:justify-start gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#22222B] transition-colors cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h3 className="text-[15px] sm:text-[15.5px] font-semibold text-[#18181B] dark:text-[#F4F4F5] min-w-[132px] text-center tabular-nums">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </h3>
              <button
                type="button"
                onClick={handleNextMonth}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#22222B] transition-colors cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Horizontal short-code filter tabs */}
            <div
              role="tablist"
              aria-label="Filter calendar by subject or personal"
              className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0 -mx-1 px-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeLayer === 'all'}
                onClick={() => setActiveLayer('all')}
                className={`px-3 py-1 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeLayer === 'all'
                    ? 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B]'
                    : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#22222B]'
                }`}
              >
                All
              </button>

              {subjects.map((subj) => {
                const selected = activeLayer === subj.id;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveLayer(subj.id)}
                    title={subj.name}
                    className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B]'
                        : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#22222B]'
                    }`}
                  >
                    {subj.shortLabel}
                  </button>
                );
              })}

              <button
                type="button"
                role="tab"
                aria-selected={activeLayer === 'personal'}
                onClick={() => setActiveLayer('personal')}
                className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeLayer === 'personal'
                    ? 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B]'
                    : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#22222B]'
                }`}
              >
                Personal
              </button>
            </div>
          </div>

          {/* Weekday Header Row */}
          <div className="grid grid-cols-7 border-b border-black/[0.05] dark:border-white/[0.07] bg-[#FAFAFC] dark:bg-[#121217]">
            {WEEKDAY_LABELS.map((day) => (
              <div
                key={day}
                className="py-2 sm:py-2.5 text-center text-[9.5px] sm:text-[10.5px] font-semibold tracking-[0.04em] sm:tracking-[0.06em] text-[#9A9AA4] dark:text-[#71717A]"
              >
                <span className="sm:hidden">{day.slice(0, 1)}</span>
                <span className="hidden sm:inline">{day}</span>
              </div>
            ))}
          </div>

          {/* Month Grid */}
          <div className="grid grid-cols-7">
            {gridDays.map((cell, idx) => {
              const dayEvents = cell.inCurrentMonth ? eventsByDate.get(cell.iso) ?? [] : [];
              const isToday = cell.iso === todayIso && cell.inCurrentMonth;
              const isSelectedMobile = cell.iso === selectedMobileDate && cell.inCurrentMonth;
              const isLastCol = (idx + 1) % 7 === 0;
              const isLastRow = idx >= gridDays.length - 7;

              return (
                <div
                  key={cell.iso}
                  onClick={() => {
                    if (!cell.inCurrentMonth) return;
                    if (window.innerWidth < 640) {
                      setSelectedMobileDate(cell.iso);
                    } else {
                      onOpenSlotCreate(cell.iso, defaultLayerForCreate);
                    }
                  }}
                  role={cell.inCurrentMonth ? 'button' : undefined}
                  tabIndex={cell.inCurrentMonth ? 0 : undefined}
                  aria-label={
                    cell.inCurrentMonth
                      ? `Calendar day ${cell.iso}. Click to inspect or add a task or event`
                      : undefined
                  }
                  onKeyDown={(e) => {
                    if (!cell.inCurrentMonth) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (window.innerWidth < 640) {
                        setSelectedMobileDate(cell.iso);
                      } else {
                        onOpenSlotCreate(cell.iso, defaultLayerForCreate);
                      }
                    }
                  }}
                  className={`group/cell relative min-h-[54px] sm:min-h-[104px] lg:min-h-[116px] p-1 sm:p-2 lg:p-2.5 flex flex-col items-center sm:items-stretch justify-start transition-colors ${
                    !isLastCol ? 'border-r border-black/[0.045] dark:border-white/[0.06]' : ''
                  } ${
                    !isLastRow ? 'border-b border-black/[0.045] dark:border-white/[0.06]' : ''
                  } ${
                    !cell.inCurrentMonth
                      ? 'bg-[#FAFAFC]/60 dark:bg-[#101015]/60'
                      : isSelectedMobile
                      ? 'bg-[#EEF0FF] sm:bg-white dark:bg-indigo-500/[0.16] sm:dark:bg-[#15151B] cursor-pointer'
                      : isToday
                      ? 'bg-[#F6F6FF] dark:bg-indigo-500/[0.09] cursor-pointer'
                      : 'bg-white dark:bg-[#15151B] hover:bg-[#FAFAFC] dark:hover:bg-[#1A1A22] cursor-pointer'
                  }`}
                >
                  {cell.inCurrentMonth && (
                    <>
                      <div className="w-full flex items-center justify-center sm:justify-between mb-1 sm:mb-1.5">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[11.5px] sm:text-[12px] font-medium tabular-nums ${
                            isToday
                              ? 'bg-[#5B5BF0] text-white font-semibold shadow-sm'
                              : isSelectedMobile
                              ? 'bg-[#18181B] sm:bg-transparent text-white sm:text-[#3F3F46] dark:bg-[#F4F4F5] sm:dark:bg-transparent dark:text-[#18181B] sm:dark:text-[#D4D4D8] font-semibold sm:font-medium'
                              : 'text-[#3F3F46] dark:text-[#D4D4D8]'
                          }`}
                        >
                          {cell.day}
                        </span>

                        <span
                          aria-hidden="true"
                          className="hidden sm:inline-flex w-5 h-5 rounded-md items-center justify-center text-[#A1A1AA] opacity-0 group-hover/cell:opacity-100 transition-opacity"
                        >
                          <Plus className="w-3 h-3" />
                        </span>
                      </div>

                      {/* Mobile compact color dots (clean, zero clipping at 320px–639px) */}
                      {dayEvents.length > 0 && (
                        <div className="sm:hidden flex items-center justify-center gap-1 flex-wrap mt-0.5 max-w-full px-0.5">
                          {dayEvents.slice(0, 3).map((ev) => {
                            const style = getLayerStyle(ev.layer);
                            return (
                              <span
                                key={ev.id}
                                className={`w-1.5 h-1.5 rounded-full ${style.accentBarClass} ${
                                  ev.completed ? 'opacity-40' : ''
                                }`}
                              />
                            );
                          })}
                          {dayEvents.length > 3 && (
                            <span className="text-[9px] font-mono leading-none text-[#71717A] dark:text-[#A1A1AA]">
                              +
                            </span>
                          )}
                        </div>
                      )}

                      {/* Tablet & Desktop full event labels */}
                      <div className="hidden sm:block space-y-1 w-full">
                        {dayEvents.slice(0, 3).map((ev) => {
                          const style = getLayerStyle(ev.layer);
                          const displayText =
                            ev.layer === 'personal'
                              ? ev.sourceType === 'todo-added'
                                ? `Added · ${ev.title}`
                                : ev.title
                              : `${ev.layerLabel} · ${ev.title}`;

                          return (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEventDetail(ev);
                              }}
                              title={`${ev.layerFullName}: ${ev.title} (${ev.timeOrMeta})`}
                              className={`w-full text-left px-1.5 lg:px-2 py-1 rounded-[7px] text-[10.5px] lg:text-[11px] font-medium leading-tight truncate transition-colors cursor-pointer ${
                                style.surfaceClass
                              } ${style.textClass} ${
                                ev.completed ? 'line-through opacity-55' : ''
                              }`}
                            >
                              {displayText}
                            </button>
                          );
                        })}

                        {dayEvents.length > 3 && (
                          <span className="block px-1.5 text-[10.5px] font-medium text-[#71717A] dark:text-[#A1A1AA] tabular-nums">
                            +{dayEvents.length - 3} more
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Mobile Selected Day Agenda Panel (< sm) */}
          <div className="sm:hidden border-t border-black/[0.06] dark:border-white/[0.08] bg-[#FAFAFC]/80 dark:bg-[#111118]/80 px-4 py-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                  Selected Day
                </p>
                <p className="text-[14px] font-semibold text-[#18181B] dark:text-[#F4F4F5] tabular-nums">
                  {formatDisplayDate(selectedMobileDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenSlotCreate(selectedMobileDate, defaultLayerForCreate)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[12px] font-semibold whitespace-nowrap cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>

            {mobileDayEvents.length === 0 ? (
              <p className="text-[12.5px] text-[#71717A] dark:text-[#A1A1AA] py-1">
                No events scheduled on this date.
              </p>
            ) : (
              <ul className="space-y-2">
                {mobileDayEvents.map((ev) => {
                  const style = getLayerStyle(ev.layer);
                  return (
                    <li key={ev.id}>
                      <button
                        type="button"
                        onClick={() => openEventDetail(ev)}
                        className="w-full flex items-stretch gap-2.5 p-2.5 rounded-2xl bg-white dark:bg-[#17171F] border border-black/[0.06] dark:border-white/[0.08] text-left cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className={`w-[3px] rounded-full shrink-0 ${style.accentBarClass}`}
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-[13px] font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate ${
                              ev.completed ? 'line-through opacity-55' : ''
                            }`}
                          >
                            {ev.title}
                          </p>
                          <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] truncate mt-0.5">
                            {ev.layer === 'personal' ? 'Personal' : ev.layerLabel} · {ev.timeOrMeta}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right: Coming Up Sidebar Card */}
        <aside
          aria-labelledby="coming-up-heading"
          className="os-glass-card border rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-colors"
        >
          <div>
            <div className="flex items-baseline justify-between gap-3 mb-4 sm:mb-5">
              <h3
                id="coming-up-heading"
                className="font-grotesk text-[16px] font-semibold text-[#18181B] dark:text-[#F4F4F5]"
              >
                Coming up
              </h3>
              <span className="text-[12px] text-[#8A8A93] dark:text-[#71717A] tabular-nums">
                {upcomingItems.length} {upcomingItems.length === 1 ? 'event' : 'events'}
              </span>
            </div>

            {visibleUpcoming.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-[#71717A] dark:text-[#A1A1AA]">
                No upcoming events for this filter.
              </p>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3.5 sm:gap-4">
                {visibleUpcoming.map((ev) => {
                  const { weekday, day } = formatWeekdayAndDay(ev.date);
                  const style = getLayerStyle(ev.layer);

                  return (
                    <li key={ev.id}>
                      <button
                        type="button"
                        onClick={() => openEventDetail(ev)}
                        className="group w-full flex items-stretch gap-3 text-left rounded-xl p-1.5 -mx-1.5 hover:bg-[#F7F7F9] dark:hover:bg-[#1E1E26] transition-colors cursor-pointer"
                      >
                        <div className="w-9 shrink-0 text-center flex flex-col justify-center">
                          <span className="text-[10px] font-semibold tracking-wider text-[#8A8A93] dark:text-[#71717A] uppercase leading-tight">
                            {weekday}
                          </span>
                          <span className="text-[16px] font-bold text-[#18181B] dark:text-[#F4F4F5] tabular-nums leading-tight mt-0.5">
                            {day}
                          </span>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`w-[3px] rounded-full shrink-0 ${style.accentBarClass}`}
                        />

                        <div className="min-w-0 flex-1 py-0.5">
                          <p className="text-[13.5px] font-semibold text-[#18181B] dark:text-[#F4F4F5] group-hover:text-[#5B5BF0] dark:group-hover:text-indigo-300 leading-snug transition-colors">
                            {ev.title}
                          </p>
                          <p className="text-[11px] font-medium uppercase tracking-wide text-[#8A8A93] dark:text-[#71717A] mt-0.5">
                            {ev.layer === 'personal' ? 'PERSONAL' : ev.layerLabel}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenSlotCreate(todayIso, 'personal')}
            className="mt-5 sm:mt-6 w-full py-2.5 px-4 rounded-full border border-dashed border-black/[0.18] dark:border-white/[0.22] hover:border-black/[0.35] dark:hover:border-white/[0.4] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] text-[13px] font-grotesk font-medium text-[#52525B] dark:text-[#D4D4D8] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add personal event</span>
          </button>
        </aside>
      </div>
    </section>
  );
};

// Re-export unused types guard-free for clean module imports
export type { SubjectScheduleEvent, TodoItem };

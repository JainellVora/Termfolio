import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar as CalendarIcon,
  Check,
  CheckSquare,
  Code2,
  FileText,
  FileUp,
  LayoutGrid,
  LogOut,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import {
  AppTheme,
  MainCalendarEvent,
  ProfileId,
  ProfileMeta,
  SharedUploadNotification,
  Subject,
} from '../types/academic';
import { PROFILES } from '../data/initialData';
import { formatShortDate, getLayerStyle } from '../utils/calendarUtils';
import { SubjectIcon } from './SubjectIcon';
import { BrandMark } from './BrandMark';

export type ActiveTab = 'dashboard' | 'subjects' | 'calendar' | 'tasks';

const THEME_META: Record<
  AppTheme,
  { label: string; shortLabel: string; swatchClass: string }
> = {
  dark: {
    label: 'Dark',
    shortLabel: 'Dark',
    swatchClass: 'bg-[#18181B] border border-white/25',
  },
  light: {
    label: 'Light',
    shortLabel: 'Light',
    swatchClass: 'bg-[#FFFFFF] border border-black/20',
  },
  ultramarine: {
    label: 'Ultramarine Blue',
    shortLabel: 'Ultramarine',
    swatchClass: 'bg-[#2955F5] border border-blue-300/60',
  },
  'baby-pink': {
    label: 'Baby Pink',
    shortLabel: 'Baby Pink',
    swatchClass: 'bg-[#FFB7CE] border border-[#9D174D]/35',
  },
};

interface TopBarProps {
  todayIso: string;
  activeTab: ActiveTab;
  activeProfile: ProfileMeta;
  theme: AppTheme;
  availableThemes: AppTheme[];
  subjects: Subject[];
  upcomingEvents: MainCalendarEvent[];
  sharedNotifications: SharedUploadNotification[];
  onSelectTheme: (theme: AppTheme) => void;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenSubject: (subjectId: string) => void;
  onSelectCalendarEvent: (ev: MainCalendarEvent) => void;
  onSelectSharedNotification: (notif: SharedUploadNotification) => void;
  onSwitchProfile: (profileId: ProfileId) => void;
  onOpenProfileChooser: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  todayIso,
  activeTab,
  activeProfile,
  theme,
  availableThemes,
  subjects,
  upcomingEvents,
  sharedNotifications,
  onSelectTheme,
  onSelectTab,
  onOpenSubject,
  onSelectCalendarEvent,
  onSelectSharedNotification,
  onSwitchProfile,
  onOpenProfileChooser,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Cmd/Ctrl + K focuses the subject search box
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.innerWidth < 640) {
          setMobileSearchOpen(true);
          window.setTimeout(() => mobileSearchInputRef.current?.focus(), 0);
        } else {
          searchInputRef.current?.focus();
        }
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setMobileSearchOpen(false);
        setThemeMenuOpen(false);
        setNotifOpen(false);
        setProfileMenuOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(target)) {
        setMobileSearchOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(target)) {
        setThemeMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const matchedSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return subjects.slice(0, 6);
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.shortLabel.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q)
    );
  }, [subjects, searchQuery]);

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  ];

  const upcomingCount = upcomingEvents.filter((e) => e.date >= todayIso && !e.completed).length;
  const totalNotifCount = upcomingCount + sharedNotifications.length;

  return (
    <header className="sticky top-0 z-40 w-full os-glass-bar border-b border-black/[0.07] dark:border-white/[0.1] transition-colors">
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-7 h-14 sm:h-[68px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand + Inline Tabs */}
        <div className="flex items-center gap-4 md:gap-5 lg:gap-8 h-full min-w-0">
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="inline-flex items-center shrink-0 cursor-pointer focus:outline-none group"
          >
            <BrandMark variant="topbar" />
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-0.5 lg:gap-1 h-full">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative h-full inline-flex items-center gap-1.5 lg:gap-2 px-2.5 lg:px-3.5 text-[13px] lg:text-[13.5px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'font-semibold text-[#18181B] dark:text-[#F4F4F5]'
                      : 'font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#18181B] dark:bg-[#F4F4F5] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Search + Theme Toggle + Notifications + Profile Pill */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Mobile Search Trigger (< sm) */}
          <div ref={mobileSearchRef} className="sm:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((v) => {
                  const next = !v;
                  if (next) {
                    window.setTimeout(() => mobileSearchInputRef.current?.focus(), 0);
                  }
                  return next;
                });
                setThemeMenuOpen(false);
                setNotifOpen(false);
                setProfileMenuOpen(false);
              }}
              className="w-9 h-9 rounded-xl inline-flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#1C1C23] transition-colors cursor-pointer"
              aria-label="Search subjects"
            >
              <Search className="w-[17px] h-[17px]" aria-hidden="true" />
            </button>

            {mobileSearchOpen && (
              <div className="fixed left-3 right-3 top-[62px] rounded-3xl os-glass-card border shadow-[0_18px_48px_rgba(0,0,0,0.22)] overflow-hidden z-50">
                <div className="p-3 border-b border-black/[0.06] dark:border-white/[0.08]">
                  <div className="flex items-center gap-2 px-3 h-10 rounded-xl bg-[#F4F4F6] dark:bg-[#1C1C23]">
                    <Search className="w-4 h-4 text-[#8A8A93] shrink-0" aria-hidden="true" />
                    <input
                      ref={mobileSearchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && matchedSubjects[0]) {
                          onOpenSubject(matchedSubjects[0].id);
                          setSearchQuery('');
                          setMobileSearchOpen(false);
                        }
                      }}
                      placeholder="Search subjects by name or code"
                      aria-label="Search subjects"
                      className="w-full min-w-0 bg-transparent text-[13.5px] text-[#18181B] dark:text-[#F4F4F5] placeholder:text-[#8A8A93] focus:outline-none"
                    />
                  </div>
                </div>
                {matchedSubjects.length === 0 ? (
                  <p className="px-4 py-6 text-center text-[13px] text-[#71717A] dark:text-[#A1A1AA]">
                    No subjects match &ldquo;{searchQuery}&rdquo;
                  </p>
                ) : (
                  <ul className="max-h-[55dvh] overflow-y-auto py-1">
                    {matchedSubjects.map((subj) => {
                      const style = getLayerStyle(subj.id);
                      return (
                        <li key={subj.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onOpenSubject(subj.id);
                              setSearchQuery('');
                              setMobileSearchOpen(false);
                            }}
                            className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-[#F7F7F9] dark:hover:bg-[#22222B] text-left cursor-pointer transition-colors"
                          >
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.iconBgClass} ${style.iconTextClass}`}
                            >
                              <SubjectIcon iconKey={subj.iconKey} className="w-4 h-4 text-[13px]" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[13px] font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate">
                                {subj.name}
                              </span>
                              <span className="block text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                                {subj.shortLabel} · Next: {subj.nextTopic}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Desktop & Tablet Live Subject Search */}
          <div ref={searchContainerRef} className="relative hidden sm:block">
            <div className="flex items-center gap-2 px-3 h-9 w-[155px] md:w-[165px] lg:w-[225px] rounded-xl bg-[#F4F4F6] dark:bg-[#1C1C23] border border-transparent focus-within:border-black/[0.12] dark:focus-within:border-white/[0.16] focus-within:bg-white dark:focus-within:bg-[#18181F] transition-all">
              <Search className="w-3.5 h-3.5 text-[#8A8A93] shrink-0" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && matchedSubjects[0]) {
                    onOpenSubject(matchedSubjects[0].id);
                    setSearchQuery('');
                    setSearchFocused(false);
                    searchInputRef.current?.blur();
                  }
                }}
                placeholder="Search subjects"
                aria-label="Search subjects"
                className="w-full min-w-0 bg-transparent text-[13px] text-[#18181B] dark:text-[#F4F4F5] placeholder:text-[#8A8A93] focus:outline-none"
              />
              <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded-md bg-white dark:bg-[#272730] border border-black/[0.07] dark:border-white/[0.08] font-mono text-[10px] text-[#71717A] dark:text-[#A1A1AA] shrink-0">
                ⌘K
              </kbd>
            </div>

            {searchFocused && (
              <div className="absolute right-0 mt-2 w-[310px] max-w-[calc(100vw-2rem)] rounded-3xl os-glass-card border shadow-[0_18px_48px_rgba(0,0,0,0.18)] overflow-hidden z-50">
                <div className="px-3.5 py-2 border-b border-black/[0.05] dark:border-white/[0.07] text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA] flex items-center justify-between">
                  <span>{searchQuery.trim() ? 'Matching subjects' : 'Quick jump to subject'}</span>
                  <span className="font-mono">{matchedSubjects.length}</span>
                </div>
                {matchedSubjects.length === 0 ? (
                  <p className="px-4 py-6 text-center text-[13px] text-[#71717A] dark:text-[#A1A1AA]">
                    No subjects match &ldquo;{searchQuery}&rdquo;
                  </p>
                ) : (
                  <ul className="max-h-72 overflow-y-auto py-1">
                    {matchedSubjects.map((subj) => {
                      const style = getLayerStyle(subj.id);
                      return (
                        <li key={subj.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onOpenSubject(subj.id);
                              setSearchQuery('');
                              setSearchFocused(false);
                            }}
                            className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-[#F7F7F9] dark:hover:bg-[#22222B] text-left cursor-pointer transition-colors"
                          >
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.iconBgClass} ${style.iconTextClass}`}
                            >
                              <SubjectIcon iconKey={subj.iconKey} className="w-4 h-4 text-[13px]" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[13px] font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate">
                                {subj.name}
                              </span>
                              <span className="block text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                                {subj.shortLabel} · Next: {subj.nextTopic}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Per-Profile Theme Selector */}
          <div ref={themeRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setThemeMenuOpen((v) => !v);
                setMobileSearchOpen(false);
                setNotifOpen(false);
                setProfileMenuOpen(false);
              }}
              className="h-9 px-2 sm:px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#1C1C23] transition-colors cursor-pointer"
              aria-label={`Change theme (${THEME_META[theme].label})`}
              title={`Theme: ${THEME_META[theme].label}`}
            >
              {theme === 'light' ? (
                <Sun className="w-[16px] h-[16px] text-amber-500" aria-hidden="true" />
              ) : theme === 'dark' ? (
                <Moon className="w-[16px] h-[16px]" aria-hidden="true" />
              ) : theme === 'ultramarine' ? (
                <Palette className="w-[16px] h-[16px] text-[#7DA4FF]" aria-hidden="true" />
              ) : (
                <Sparkles className="w-[16px] h-[16px] text-[#D84A86]" aria-hidden="true" />
              )}
              <span className="hidden xl:inline text-[12.5px] font-medium whitespace-nowrap">
                {THEME_META[theme].shortLabel}
              </span>
            </button>

            {themeMenuOpen && (
              <div className="fixed right-3 top-[62px] sm:absolute sm:right-0 sm:top-full sm:mt-2 w-52 max-w-[calc(100vw-1.5rem)] rounded-3xl os-glass-card border shadow-[0_18px_48px_rgba(0,0,0,0.18)] overflow-hidden z-50 p-1.5">
                <p className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                  {activeProfile.name} Theme
                </p>
                {availableThemes.map((option) => {
                  const meta = THEME_META[option];
                  const isCurrent = theme === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        onSelectTheme(option);
                        setThemeMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left text-[13px] transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#F4F4F6] dark:bg-[#252530] font-semibold text-[#18181B] dark:text-[#F4F4F5]'
                          : 'text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F7F7F9] dark:hover:bg-[#202028]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <span className={`w-4 h-4 rounded-full shrink-0 ${meta.swatchClass}`} />
                        <span>{meta.label}</span>
                      </span>
                      {isCurrent && (
                        <Check className="w-3.5 h-3.5 text-[#5B5BF0] dark:text-indigo-300" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notifications Popover */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setMobileSearchOpen(false);
                setThemeMenuOpen(false);
                setProfileMenuOpen(false);
              }}
              className="relative w-9 h-9 rounded-xl inline-flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F6] dark:hover:bg-[#1C1C23] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-[17px] h-[17px]" aria-hidden="true" />
              {totalNotifCount > 0 && (
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
              )}
            </button>

            {notifOpen && (
              <div className="fixed left-3 right-3 top-[62px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[350px] sm:max-w-[calc(100vw-2rem)] rounded-3xl os-glass-card border shadow-[0_18px_48px_rgba(0,0,0,0.18)] overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                  <span className="text-[13.5px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    Notifications
                  </span>
                  <span className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] tabular-nums">
                    {totalNotifCount} total
                  </span>
                </div>

                <div className="max-h-[65dvh] sm:max-h-[420px] overflow-y-auto divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                  {/* Shared Resource Lab Uploads */}
                  <div>
                    <div className="px-4 py-2 bg-[#FAFAFC] dark:bg-[#121218] flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                        <Users className="w-3 h-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>Shared Uploads</span>
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                        {sharedNotifications.length}
                      </span>
                    </div>

                    {sharedNotifications.length === 0 ? (
                      <p className="px-4 py-4 text-[12.5px] text-[#71717A] dark:text-[#A1A1AA]">
                        No shared notes, code, or PDFs uploaded yet.
                      </p>
                    ) : (
                      <ul className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {sharedNotifications.map((item) => {
                          const isCode = item.materialType === 'code';
                          const isPdf = item.materialType === 'pdf';
                          const typeLabel = isCode
                            ? `Code${item.language ? ` · ${item.language.toUpperCase()}` : ''}`
                            : isPdf
                              ? 'PDF'
                              : 'Note';
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectSharedNotification(item);
                                  setNotifOpen(false);
                                }}
                                className="w-full px-4 py-3 text-left hover:bg-[#F7F7F9] dark:hover:bg-[#22222B] transition-colors cursor-pointer flex items-start gap-3"
                              >
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                    isCode
                                      ? 'bg-[#ECECFE] dark:bg-indigo-500/20 text-[#5B5BF0] dark:text-indigo-300'
                                      : isPdf
                                        ? 'bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300'
                                        : 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                  }`}
                                >
                                  {isCode ? (
                                    <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : isPdf ? (
                                    <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : (
                                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                  )}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[13px] font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate">
                                    {item.title}
                                  </p>
                                  <p className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5 truncate">
                                    {typeLabel} · {item.moduleShortLabel}
                                    {item.uploadedBy ? ` · by ${item.uploadedBy.toUpperCase()}` : ''} · {formatShortDate(item.date)}
                                  </p>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  {/* Upcoming Schedule */}
                  <div>
                    <div className="px-4 py-2 bg-[#FAFAFC] dark:bg-[#121218] flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                        Upcoming Schedule
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                        {upcomingCount}
                      </span>
                    </div>

                    {upcomingEvents.length === 0 ? (
                      <p className="px-4 py-4 text-[12.5px] text-[#71717A] dark:text-[#A1A1AA]">
                        All caught up for now.
                      </p>
                    ) : (
                      <ul className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {upcomingEvents.slice(0, 5).map((ev) => {
                          const style = getLayerStyle(ev.layer);
                          return (
                            <li key={ev.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectCalendarEvent(ev);
                                  setNotifOpen(false);
                                }}
                                className="w-full px-4 py-3 text-left hover:bg-[#F7F7F9] dark:hover:bg-[#22222B] transition-colors cursor-pointer flex items-start gap-3"
                              >
                                <span
                                  className={`w-1 self-stretch rounded-full shrink-0 ${style.accentBarClass}`}
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[13px] font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate">
                                    {ev.title}
                                  </p>
                                  <p className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                                    {ev.layerLabel.toUpperCase()} · {formatShortDate(ev.date)}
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
              </div>
            )}
          </div>

          {/* Profile Switcher Pill */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((v) => !v);
                setMobileSearchOpen(false);
                setThemeMenuOpen(false);
                setNotifOpen(false);
              }}
              className="inline-flex items-center gap-1.5 sm:gap-2 pl-1 pr-2.5 sm:pl-1.5 sm:pr-3 py-1 rounded-full bg-[#F4F4F6] dark:bg-[#1C1C23] hover:bg-[#EAEAEF] dark:hover:bg-[#262630] border border-black/[0.05] dark:border-white/[0.08] transition-colors cursor-pointer"
              aria-label={`Active profile ${activeProfile.name}. Click to switch profile`}
            >
              <span
                className={`w-7 h-7 rounded-full text-white text-[13px] font-bold leading-none flex items-center justify-center shrink-0 ${
                  activeProfile.accent === 'indigo' ? 'bg-[#5B5BF0]' : 'bg-[#10B981]'
                }`}
              >
                {activeProfile.chipBadge}
              </span>
              <span className="text-[12.5px] sm:text-[13px] font-semibold text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap">
                {activeProfile.name}
              </span>
            </button>

            {profileMenuOpen && (
              <div className="fixed right-3 top-[62px] sm:absolute sm:right-0 sm:top-full sm:mt-2 w-56 max-w-[calc(100vw-1.5rem)] rounded-3xl os-glass-card border shadow-[0_18px_48px_rgba(0,0,0,0.18)] overflow-hidden z-50 p-1.5">
                <p className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                  Switch Profile
                </p>
                {PROFILES.map((p) => {
                  const isCurrent = p.id === activeProfile.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSwitchProfile(p.id);
                        setProfileMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left text-[13px] transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#F4F4F6] dark:bg-[#252530] font-semibold text-[#18181B] dark:text-[#F4F4F5]'
                          : 'text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F7F7F9] dark:hover:bg-[#202028]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-full text-white text-[11.5px] font-bold leading-none flex items-center justify-center ${
                            p.accent === 'indigo' ? 'bg-[#5B5BF0]' : 'bg-[#10B981]'
                          }`}
                        >
                          {p.chipBadge}
                        </span>
                        <span>{p.name}</span>
                      </span>
                      {isCurrent && (
                        <span className="text-[11px] text-[#5B5BF0] dark:text-indigo-400">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
                <div className="my-1 border-t border-black/[0.06] dark:border-white/[0.08]" />
                <button
                  type="button"
                  onClick={() => {
                    onOpenProfileChooser();
                    setProfileMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl flex items-center gap-2 text-[13px] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F7F7F9] dark:hover:bg-[#202028] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>All Profiles Screen</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Strip (kept compact so aggregate sticky height stays <= 15% on mobile) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden grid grid-cols-4 border-t border-black/[0.05] dark:border-white/[0.06] px-1 bg-white/90 dark:bg-[#111116]/90"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative h-10 px-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 text-[11.5px] sm:text-[12.5px] whitespace-nowrap cursor-pointer transition-colors ${
                isActive
                  ? 'font-semibold text-[#18181B] dark:text-[#F4F4F5]'
                  : 'font-medium text-[#71717A] dark:text-[#A1A1AA]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-2.5 right-2.5 h-[2px] bg-[#18181B] dark:bg-[#F4F4F5] rounded-full" />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};

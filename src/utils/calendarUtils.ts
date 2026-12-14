import { PriorityLevel, Subject } from '../types/academic';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WEEKDAY_LABELS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const monthShort = MONTH_NAMES[m - 1]?.slice(0, 3) ?? '';
  return `${monthShort} ${String(d).padStart(2, '0')}, ${y}`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const monthShort = MONTH_NAMES[m - 1]?.slice(0, 3) ?? '';
  return `${monthShort} ${d}`;
}

export function formatWeekdayAndDay(isoDate: string): { weekday: string; day: string } {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return { weekday: '---', day: '--' };
  const dateObj = new Date(y, m - 1, d);
  const weekday = WEEKDAY_LABELS[dateObj.getDay()] ?? '---';
  return { weekday, day: String(d) };
}

export function formatFullGreetingDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  const fullWeekdays = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  return `${fullWeekdays[dateObj.getDay()]}, ${MONTH_NAMES[m - 1]} ${d}`;
}

export const IST_TIMEZONE = 'Asia/Kolkata';

export interface IndianDateTimeInfo {
  isoDate: string; // YYYY-MM-DD in IST
  year: number;
  monthIndex: number; // 0-11
  day: number;
  hour: number; // 0-23 in IST
  formattedDate: string; // e.g. "Saturday, December 12"
  greeting: 'Good morning' | 'Good afternoon' | 'Good evening';
}

export function getIndianDateTimeInfo(date: Date = new Date()): IndianDateTimeInfo {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    weekday: 'long',
  }).formatToParts(date);

  const getPart = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? '';

  const year = Number(getPart('year')) || date.getFullYear();
  const monthNum = Number(getPart('month')) || date.getMonth() + 1;
  const day = Number(getPart('day')) || date.getDate();
  const hour = Number(getPart('hour'));
  const weekday = getPart('weekday');

  const monthIndex = Math.max(0, Math.min(11, monthNum - 1));
  const isoDate = `${year}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const formattedDate = `${weekday}, ${MONTH_NAMES[monthIndex]} ${day}`;

  let greeting: IndianDateTimeInfo['greeting'];
  if (hour >= 5 && hour < 12) {
    greeting = 'Good morning';
  } else if (hour >= 12 && hour < 17) {
    greeting = 'Good afternoon';
  } else {
    greeting = 'Good evening';
  }

  return {
    isoDate,
    year,
    monthIndex,
    day,
    hour,
    formattedDate,
    greeting,
  };
}

export function addDaysToIso(isoDate: string, offsetDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

export function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getMonthGridDays(year: number, monthIndex: number): Array<{
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}> {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();

  const cells: Array<{ iso: string; day: number; inCurrentMonth: boolean }> = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const prevDate = new Date(year, monthIndex - 1, d);
    cells.push({
      iso: toIsoDate(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate()),
      day: d,
      inCurrentMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      iso: toIsoDate(year, monthIndex, d),
      day: d,
      inCurrentMonth: true,
    });
  }

  const totalNeeded = cells.length <= 35 ? 35 : 42;
  const remaining = totalNeeded - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const nextDate = new Date(year, monthIndex + 1, d);
    cells.push({
      iso: toIsoDate(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate()),
      day: d,
      inCurrentMonth: false,
    });
  }

  return cells;
}

export function getSubjectProgress(entity: Pick<Subject, 'syllabus'>): {
  studied: number;
  total: number;
  percent: number;
} {
  let studied = 0;
  let total = 0;
  for (const unit of entity.syllabus) {
    for (const topic of unit.topics) {
      if (topic.subtopics && topic.subtopics.length > 0) {
        for (const sub of topic.subtopics) {
          total += 1;
          if (sub.studied) studied += 1;
        }
      } else {
        total += 1;
        if (topic.studied) studied += 1;
      }
    }
  }
  const percent = total === 0 ? 0 : Math.round((studied / total) * 100);
  return { studied, total, percent };
}

export interface LayerStyle {
  textClass: string;
  surfaceClass: string;
  iconBgClass: string;
  iconTextClass: string;
  barFillClass: string;
  accentBarClass: string;
}

const SUBJECT_STYLES: Record<string, LayerStyle> = {
  personal: {
    textClass: 'text-[#0E7F61] dark:text-emerald-300',
    surfaceClass: 'bg-[#E3F7F0] hover:bg-[#D5F2E8] dark:bg-emerald-500/18 dark:hover:bg-emerald-500/28',
    iconBgClass: 'bg-[#E3F7F0] dark:bg-emerald-500/15',
    iconTextClass: 'text-[#0E7F61] dark:text-emerald-300',
    barFillClass: 'bg-[#10B981]',
    accentBarClass: 'bg-[#10B981]',
  },
  aoa: {
    textClass: 'text-[#4F46E5] dark:text-indigo-300',
    surfaceClass: 'bg-[#ECECFE] hover:bg-[#E1E1FD] dark:bg-indigo-500/18 dark:hover:bg-indigo-500/28',
    iconBgClass: 'bg-[#EEF0FF] dark:bg-indigo-500/15',
    iconTextClass: 'text-[#5B5BF0] dark:text-indigo-300',
    barFillClass: 'bg-[#6366F1]',
    accentBarClass: 'bg-[#6366F1]',
  },
  dbms: {
    textClass: 'text-[#BE3455] dark:text-rose-300',
    surfaceClass: 'bg-[#FCEBF0] hover:bg-[#F9DDE6] dark:bg-rose-500/18 dark:hover:bg-rose-500/28',
    iconBgClass: 'bg-[#FCECF1] dark:bg-rose-500/15',
    iconTextClass: 'text-[#E14A70] dark:text-rose-300',
    barFillClass: 'bg-[#E85D75]',
    accentBarClass: 'bg-[#E85D75]',
  },
  flat: {
    textClass: 'text-[#0E7F68] dark:text-teal-300',
    surfaceClass: 'bg-[#E5F7F2] hover:bg-[#D6F1EA] dark:bg-teal-500/18 dark:hover:bg-teal-500/28',
    iconBgClass: 'bg-[#E6F7F2] dark:bg-teal-500/15',
    iconTextClass: 'text-[#0F9D7A] dark:text-teal-300',
    barFillClass: 'bg-[#14B88A]',
    accentBarClass: 'bg-[#14B88A]',
  },
  qs: {
    textClass: 'text-[#B96A14] dark:text-amber-300',
    surfaceClass: 'bg-[#FEF3E2] hover:bg-[#FDE9CA] dark:bg-amber-500/18 dark:hover:bg-amber-500/28',
    iconBgClass: 'bg-[#FEF4E4] dark:bg-amber-500/15',
    iconTextClass: 'text-[#D9821E] dark:text-amber-300',
    barFillClass: 'bg-[#E59834]',
    accentBarClass: 'bg-[#E59834]',
  },
  iot: {
    textClass: 'text-[#1D6FA5] dark:text-sky-300',
    surfaceClass: 'bg-[#E8F4FE] hover:bg-[#D9ECFD] dark:bg-sky-500/18 dark:hover:bg-sky-500/28',
    iconBgClass: 'bg-[#EBF4FE] dark:bg-sky-500/15',
    iconTextClass: 'text-[#2B86C5] dark:text-sky-300',
    barFillClass: 'bg-[#2B8CE6]',
    accentBarClass: 'bg-[#2B8CE6]',
  },
  ahw: {
    textClass: 'text-[#2E7D32] dark:text-green-300',
    surfaceClass: 'bg-[#EAF7E9] hover:bg-[#DCF1DA] dark:bg-green-500/18 dark:hover:bg-green-500/28',
    iconBgClass: 'bg-[#ECF7EA] dark:bg-green-500/15',
    iconTextClass: 'text-[#399944] dark:text-green-300',
    barFillClass: 'bg-[#3FA84A]',
    accentBarClass: 'bg-[#3FA84A]',
  },
  rm: {
    textClass: 'text-[#7C3AED] dark:text-purple-300',
    surfaceClass: 'bg-[#F3EBFE] hover:bg-[#E9DCFD] dark:bg-purple-500/18 dark:hover:bg-purple-500/28',
    iconBgClass: 'bg-[#F4EEFE] dark:bg-purple-500/15',
    iconTextClass: 'text-[#8B5CF6] dark:text-purple-300',
    barFillClass: 'bg-[#8B5CF6]',
    accentBarClass: 'bg-[#8B5CF6]',
  },
  python: {
    textClass: 'text-[#2563EB] dark:text-blue-300',
    surfaceClass: 'bg-[#EBF2FE] hover:bg-[#DCE8FD] dark:bg-blue-500/18 dark:hover:bg-blue-500/28',
    iconBgClass: 'bg-[#EDF3FE] dark:bg-blue-500/15',
    iconTextClass: 'text-[#3B73E6] dark:text-blue-300',
    barFillClass: 'bg-[#3B82F6]',
    accentBarClass: 'bg-[#3B82F6]',
  },
  french: {
    textClass: 'text-[#C8543B] dark:text-orange-300',
    surfaceClass: 'bg-[#FDEEE9] hover:bg-[#FBE1D8] dark:bg-orange-500/18 dark:hover:bg-orange-500/28',
    iconBgClass: 'bg-[#FDEFE9] dark:bg-orange-500/15',
    iconTextClass: 'text-[#D8654C] dark:text-orange-300',
    barFillClass: 'bg-[#E06A52]',
    accentBarClass: 'bg-[#E06A52]',
  },
  edl: {
    textClass: 'text-[#9F6B17] dark:text-yellow-300',
    surfaceClass: 'bg-[#FBF3E0] hover:bg-[#F7E8C8] dark:bg-yellow-500/18 dark:hover:bg-yellow-500/28',
    iconBgClass: 'bg-[#FCF4E2] dark:bg-yellow-500/15',
    iconTextClass: 'text-[#B57B1E] dark:text-yellow-300',
    barFillClass: 'bg-[#C4892B]',
    accentBarClass: 'bg-[#C4892B]',
  },
};

const FALLBACK_STYLES: LayerStyle[] = [
  SUBJECT_STYLES.aoa,
  SUBJECT_STYLES.flat,
  SUBJECT_STYLES.qs,
  SUBJECT_STYLES.dbms,
];

export function getLayerStyle(layerId: string): LayerStyle {
  if (SUBJECT_STYLES[layerId]) {
    return SUBJECT_STYLES[layerId];
  }
  let hash = 0;
  for (let i = 0; i < layerId.length; i++) {
    hash = (hash * 31 + layerId.charCodeAt(i)) | 0;
  }
  return FALLBACK_STYLES[Math.abs(hash) % FALLBACK_STYLES.length];
}

export const PRIORITY_WEIGHT: Record<PriorityLevel, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export interface PriorityStyle {
  label: string;
  badgeClass: string;
  dotClass: string;
}

const PRIORITY_STYLES: Record<PriorityLevel, PriorityStyle> = {
  high: {
    label: 'High',
    badgeClass:
      'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-500/30',
    dotClass: 'bg-rose-500',
  },
  medium: {
    label: 'Medium',
    badgeClass:
      'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30',
    dotClass: 'bg-amber-500',
  },
  low: {
    label: 'Low',
    badgeClass:
      'bg-[#F4F4F6] dark:bg-white/[0.08] text-[#52525B] dark:text-[#D4D4D8] border border-black/[0.07] dark:border-white/[0.1]',
    dotClass: 'bg-[#71717A] dark:bg-[#A1A1AA]',
  },
};

export function getPriorityStyle(priority: PriorityLevel = 'medium'): PriorityStyle {
  return PRIORITY_STYLES[priority] ?? PRIORITY_STYLES.medium;
}

export function getDeadlineBadgeInfo(
  deadlineIso: string,
  todayIso: string,
  completed?: boolean
): { label: string; toneClass: string } {
  if (completed) {
    return {
      label: 'Submitted',
      toneClass: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  const [dy, dm, dd] = deadlineIso.split('-').map(Number);
  const [ty, tm, td] = todayIso.split('-').map(Number);
  if (!dy || !dm || !dd || !ty || !tm || !td) {
    return { label: deadlineIso, toneClass: 'text-[#71717A] dark:text-[#A1A1AA]' };
  }
  const dueUtc = Date.UTC(dy, dm - 1, dd);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const diffDays = Math.round((dueUtc - todayUtc) / 86_400_000);

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label: overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`,
      toneClass: 'text-rose-600 dark:text-rose-400',
    };
  }
  if (diffDays === 0) {
    return {
      label: 'Due today',
      toneClass: 'text-rose-600 dark:text-rose-400',
    };
  }
  if (diffDays === 1) {
    return {
      label: 'Due tomorrow',
      toneClass: 'text-amber-600 dark:text-amber-400',
    };
  }
  if (diffDays <= 3) {
    return {
      label: `Due in ${diffDays} days`,
      toneClass: 'text-amber-600 dark:text-amber-400',
    };
  }
  return {
    label: `Due in ${diffDays} days`,
    toneClass: 'text-[#71717A] dark:text-[#A1A1AA]',
  };
}


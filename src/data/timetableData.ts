import { SubjectScheduleEvent } from '../types/academic';

export type TimetableDayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export interface TimetableDayMeta {
  key: TimetableDayKey;
  label: string;
  shortLabel: string;
  dateLabel: string;
  shortDateLabel: string;
  isoDate: string;
  weekdayIndex: number; // JS getDay(): 1=Mon ... 6=Sat
}

export interface TimetableSlot {
  subjectId: string;
  code: string;
}

export interface TimetableMorningPeriod {
  periodNo: number;
  timeRange: string;
  shortTime: string;
  slots: Record<TimetableDayKey, TimetableSlot>;
}

export interface TimetableAfternoonPeriodRow {
  periodNo: number;
  timeRange: string;
  shortTime: string;
}

export interface TimetableBatchSlot extends TimetableSlot {
  batch: 'A';
}

export const TIMETABLE_WEEK_LABEL = '4th – 9th January 2027';

export const TIMETABLE_DAYS: TimetableDayMeta[] = [
  {
    key: 'mon',
    label: 'Monday',
    shortLabel: 'Mon',
    dateLabel: '4th January 2027',
    shortDateLabel: '4 Jan',
    isoDate: '2027-01-04',
    weekdayIndex: 1,
  },
  {
    key: 'tue',
    label: 'Tuesday',
    shortLabel: 'Tue',
    dateLabel: '5th January 2027',
    shortDateLabel: '5 Jan',
    isoDate: '2027-01-05',
    weekdayIndex: 2,
  },
  {
    key: 'wed',
    label: 'Wednesday',
    shortLabel: 'Wed',
    dateLabel: '6th January 2027',
    shortDateLabel: '6 Jan',
    isoDate: '2027-01-06',
    weekdayIndex: 3,
  },
  {
    key: 'thu',
    label: 'Thursday',
    shortLabel: 'Thu',
    dateLabel: '7th January 2027',
    shortDateLabel: '7 Jan',
    isoDate: '2027-01-07',
    weekdayIndex: 4,
  },
  {
    key: 'fri',
    label: 'Friday',
    shortLabel: 'Fri',
    dateLabel: '8th January 2027',
    shortDateLabel: '8 Jan',
    isoDate: '2027-01-08',
    weekdayIndex: 5,
  },
  {
    key: 'sat',
    label: 'Saturday',
    shortLabel: 'Sat',
    dateLabel: '9th January 2027',
    shortDateLabel: '9 Jan',
    isoDate: '2027-01-09',
    weekdayIndex: 6,
  },
];

export const TIMETABLE_MORNING_PERIODS: TimetableMorningPeriod[] = [
  {
    periodNo: 1,
    timeRange: '09:00 AM to 10:00 AM',
    shortTime: '9:00 – 10:00 AM',
    slots: {
      mon: { subjectId: 'iot', code: 'IOT' },
      tue: { subjectId: 'qs', code: 'QS' },
      wed: { subjectId: 'iot', code: 'IOT' },
      thu: { subjectId: 'qs', code: 'QS' },
      fri: { subjectId: 'flat', code: 'FLAT' },
      sat: { subjectId: 'flat', code: 'FLAT' },
    },
  },
  {
    periodNo: 2,
    timeRange: '10:00 AM to 11:00 AM',
    shortTime: '10:00 – 11:00 AM',
    slots: {
      mon: { subjectId: 'aoa', code: 'AOA' },
      tue: { subjectId: 'dbms', code: 'DBMS' },
      wed: { subjectId: 'aoa', code: 'AOA' },
      thu: { subjectId: 'dbms', code: 'DBMS' },
      fri: { subjectId: 'aoa', code: 'AOA' },
      sat: { subjectId: 'dbms', code: 'DBMS' },
    },
  },
  {
    periodNo: 3,
    timeRange: '11:00 AM to 12:00 PM',
    shortTime: '11:00 AM – 12:00 PM',
    slots: {
      mon: { subjectId: 'aoa', code: 'AOA' },
      tue: { subjectId: 'dbms', code: 'DBMS' },
      wed: { subjectId: 'aoa', code: 'AOA' },
      thu: { subjectId: 'dbms', code: 'DBMS' },
      fri: { subjectId: 'aoa', code: 'AOA' },
      sat: { subjectId: 'dbms', code: 'DBMS' },
    },
  },
];

export const TIMETABLE_BREAK_TIME = '12:00 PM to 1:00 PM';

export const TIMETABLE_AFTERNOON_PERIODS: TimetableAfternoonPeriodRow[] = [
  { periodNo: 4, timeRange: '1:00 PM to 2:00 PM', shortTime: '1:00 – 2:00 PM' },
  { periodNo: 5, timeRange: '2:00 PM to 3:00 PM', shortTime: '2:00 – 3:00 PM' },
  { periodNo: 6, timeRange: '3:00 PM to 4:00 PM', shortTime: '3:00 – 4:00 PM' },
  { periodNo: 7, timeRange: '4:00 PM to 5:00 PM', shortTime: '4:00 – 5:00 PM' },
  { periodNo: 8, timeRange: '5:00 PM to 6:00 PM', shortTime: '5:00 – 6:00 PM' },
];

export const TIMETABLE_AFTERNOON_SPAN_LABEL = '1:00 PM – 6:00 PM';

export const TIMETABLE_AFTERNOON_BATCHES: Record<TimetableDayKey, TimetableBatchSlot[]> = {
  mon: [{ batch: 'A', subjectId: 'rm', code: 'RM' }],
  tue: [{ batch: 'A', subjectId: 'rm', code: 'RM' }],
  wed: [{ batch: 'A', subjectId: 'rm', code: 'RM' }],
  thu: [{ batch: 'A', subjectId: 'rm', code: 'RM' }],
  fri: [{ batch: 'A', subjectId: 'rm', code: 'RM' }],
  sat: [{ batch: 'A', subjectId: 'rm', code: 'RM' }],
};

export interface TimetableLegendItem {
  subjectId: string;
  code: string;
  fallbackName: string;
  periodsPerWeekLabel: string;
  scheduleSummary: string;
}

export const TIMETABLE_LEGEND: TimetableLegendItem[] = [
  {
    subjectId: 'aoa',
    code: 'AOA',
    fallbackName: 'Analysis of Algorithms',
    periodsPerWeekLabel: '6 hrs/wk',
    scheduleSummary: 'Mon, Wed, Fri · P2 & P3',
  },
  {
    subjectId: 'dbms',
    code: 'DBMS',
    fallbackName: 'Database Management Systems',
    periodsPerWeekLabel: '6 hrs/wk',
    scheduleSummary: 'Tue, Thu, Sat · P2 & P3',
  },
  {
    subjectId: 'iot',
    code: 'IOT',
    fallbackName: 'IoT Systems and Applications',
    periodsPerWeekLabel: '2 hrs/wk',
    scheduleSummary: 'Mon, Wed · P1',
  },
  {
    subjectId: 'qs',
    code: 'QS',
    fallbackName: 'Quantitative Statistics',
    periodsPerWeekLabel: '2 hrs/wk',
    scheduleSummary: 'Tue, Thu · P1',
  },
  {
    subjectId: 'flat',
    code: 'FLAT',
    fallbackName: 'Formal Languages and Automata Theory',
    periodsPerWeekLabel: '2 hrs/wk',
    scheduleSummary: 'Fri, Sat · P1',
  },
  {
    subjectId: 'rm',
    code: 'RM',
    fallbackName: 'Research Methodology',
    periodsPerWeekLabel: '30 hrs/wk',
    scheduleSummary: 'Mon – Sat · P4–P8 (1:00 – 6:00 PM)',
  },
];

export function getWeekdayKeyFromIso(isoDate: string): TimetableDayKey | null {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return null;
  const weekday = new Date(y, m - 1, d).getDay();
  const match = TIMETABLE_DAYS.find((day) => day.weekdayIndex === weekday);
  return match?.key ?? null;
}

export function buildTimetableCalendarEvents(): SubjectScheduleEvent[] {
  const events: SubjectScheduleEvent[] = [];

  for (const day of TIMETABLE_DAYS) {
    // Merge consecutive morning periods of the same subject (e.g., P2 & P3) into one event
    let idx = 0;
    while (idx < TIMETABLE_MORNING_PERIODS.length) {
      const startPeriod = TIMETABLE_MORNING_PERIODS[idx];
      const slot = startPeriod.slots[day.key];
      let endIdx = idx;

      while (
        endIdx + 1 < TIMETABLE_MORNING_PERIODS.length &&
        TIMETABLE_MORNING_PERIODS[endIdx + 1].slots[day.key].subjectId ===
          slot.subjectId
      ) {
        endIdx += 1;
      }

      const endPeriod = TIMETABLE_MORNING_PERIODS[endIdx];
      const startTime = startPeriod.timeRange.split(' to ')[0] ?? startPeriod.timeRange;
      const endTime = endPeriod.timeRange.split(' to ')[1] ?? endPeriod.timeRange;
      const periodLabel =
        idx === endIdx
          ? `P${startPeriod.periodNo}`
          : `P${startPeriod.periodNo}–P${endPeriod.periodNo}`;

      events.push({
        id: `tt-${day.key}-p${startPeriod.periodNo}-${slot.subjectId}`,
        title: `Lecture (${periodLabel})`,
        subjectId: slot.subjectId,
        date: day.isoDate,
        timeSlot: `${startTime} – ${endTime}`,
        venue: '',
        notes: `SYCM3 Timetable · ${day.label}, ${day.dateLabel}`,
        priority: 'medium',
        completed: false,
      });

      idx = endIdx + 1;
    }

    // Afternoon Batch A session (Periods 4–8)
    for (const batchSlot of TIMETABLE_AFTERNOON_BATCHES[day.key]) {
      events.push({
        id: `tt-${day.key}-batch-${batchSlot.batch.toLowerCase()}-${batchSlot.subjectId}`,
        title: `Batch ${batchSlot.batch} (P4–P8)`,
        subjectId: batchSlot.subjectId,
        date: day.isoDate,
        timeSlot: TIMETABLE_AFTERNOON_SPAN_LABEL,
        venue: '',
        notes: `SYCM3 Timetable · Batch ${batchSlot.batch} · ${day.label}, ${day.dateLabel}`,
        priority: 'medium',
        completed: false,
      });
    }
  }

  return events;
}

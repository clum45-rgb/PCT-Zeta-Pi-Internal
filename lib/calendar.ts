import type { Event, TaskItem } from '../types';
import { parseEventDate, toEventDateParam } from './dates';

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export type CalendarMonth = {
  year: number;
  /** 0-indexed month (0 = January, 11 = December). */
  month: number;
};

export type CalendarCell = {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
};

export type CalendarItem =
  { kind: 'event'; event: Event } | { kind: 'task'; task: TaskItem };

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_KEY_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function monthFromDateKey(dateKey: string): CalendarMonth {
  const date = parseEventDate(dateKey);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function isSameMonth(a: CalendarMonth, b: CalendarMonth): boolean {
  return a.year === b.year && a.month === b.month;
}

export function shiftMonth(month: CalendarMonth, delta: number): CalendarMonth {
  const date = new Date(month.year, month.month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function formatMonthTitle(month: CalendarMonth): string {
  return new Date(month.year, month.month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function formatAgendaHeading(dateKey: string): string {
  return parseEventDate(dateKey).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function buildMonthGrid(month: CalendarMonth): CalendarCell[] {
  const firstOfMonth = new Date(month.year, month.month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(month.year, month.month + 1, 0).getDate();
  const totalCells = Math.max(
    35,
    Math.ceil((startWeekday + daysInMonth) / 7) * 7
  );

  const cells: CalendarCell[] = [];
  for (let index = 0; index < totalCells; index += 1) {
    const date = new Date(month.year, month.month, 1 - startWeekday + index);
    cells.push({
      dateKey: toEventDateParam(date),
      dayNumber: date.getDate(),
      inCurrentMonth:
        date.getFullYear() === month.year && date.getMonth() === month.month,
    });
  }

  return cells;
}

export function chunkWeeks(cells: CalendarCell[]): CalendarCell[][] {
  const weeks: CalendarCell[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }
  return weeks;
}

function timeToMinutes(startTime: string | null): number | null {
  if (!startTime) {
    return null;
  }

  const [hourText, minuteText] = startTime.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText ?? 0);
  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    return null;
  }

  return hour * 60 + minute;
}

export function compareCalendarItems(a: CalendarItem, b: CalendarItem): number {
  if (a.kind !== b.kind) {
    return a.kind === 'event' ? -1 : 1;
  }

  if (a.kind === 'event' && b.kind === 'event') {
    const aMinutes = timeToMinutes(a.event.start_time);
    const bMinutes = timeToMinutes(b.event.start_time);
    if (aMinutes === null && bMinutes !== null) {
      return -1;
    }
    if (aMinutes !== null && bMinutes === null) {
      return 1;
    }
    if (aMinutes !== null && bMinutes !== null && aMinutes !== bMinutes) {
      return aMinutes - bMinutes;
    }
    return a.event.title.localeCompare(b.event.title);
  }

  if (a.kind === 'task' && b.kind === 'task') {
    const aDone = a.task.completion !== null;
    const bDone = b.task.completion !== null;
    if (aDone !== bDone) {
      return aDone ? 1 : -1;
    }
    return a.task.title.localeCompare(b.task.title);
  }

  return 0;
}

export function buildCalendarIndex(
  events: Event[],
  tasks: TaskItem[]
): Map<string, CalendarItem[]> {
  const index = new Map<string, CalendarItem[]>();

  for (const event of events) {
    if (!isDateKey(event.event_date)) {
      continue;
    }
    const items = index.get(event.event_date) ?? [];
    items.push({ kind: 'event', event });
    index.set(event.event_date, items);
  }

  for (const task of tasks) {
    if (!isDateKey(task.due_date)) {
      continue;
    }
    const items = index.get(task.due_date) ?? [];
    items.push({ kind: 'task', task });
    index.set(task.due_date, items);
  }

  for (const [dateKey, items] of index) {
    index.set(dateKey, [...items].sort(compareCalendarItems));
  }

  return index;
}

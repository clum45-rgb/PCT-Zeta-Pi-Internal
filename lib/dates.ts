import type { DueUrgency, Event } from '../types';

export function startOfToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function addDaysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseEventDate(eventDate: string): Date {
  const [year, month, day] = eventDate.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function parseEventTime(
  eventDate: string,
  startTime: string | null
): Date | null {
  if (!startTime) {
    return null;
  }

  const [hourText, minuteText] = startTime.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText ?? 0);
  if (Number.isNaN(hour)) {
    return null;
  }

  const date = parseEventDate(eventDate);
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function formatTime(startTime: string | null): string | null {
  if (!startTime) {
    return null;
  }

  const [hourText, minuteText] = startTime.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText ?? 0);
  if (Number.isNaN(hour)) {
    return startTime;
  }

  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

export function formatEventDateLabel(event: Event): string {
  const date = parseEventDate(event.event_date);
  const datePart = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const time = formatTime(event.start_time);
  return time ? `${datePart} · ${time}` : datePart;
}

export function formatDayName(event: Event): string {
  return parseEventDate(event.event_date).toLocaleDateString('en-US', {
    weekday: 'short',
  });
}

export function formatDateTimeLocation(event: Event): string {
  const date = parseEventDate(event.event_date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const time = formatTime(event.start_time);
  const parts = [date];
  if (time) {
    parts.push(time);
  }
  if (event.location) {
    parts.push(event.location);
  }
  return parts.join(' · ');
}

export function timeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

function quarterKey(date: Date): string {
  const month = date.getMonth();
  const bucket = month <= 2 ? 'W' : month <= 5 ? 'Sp' : month <= 7 ? 'Su' : 'F';
  return `${date.getFullYear()}-${bucket}`;
}

export function currentQuarterLabel(now = new Date()): string {
  const month = now.getMonth();
  const year = now.getFullYear();
  if (month <= 2) {
    return `Winter ${year}`;
  }
  if (month <= 5) {
    return `Spring ${year}`;
  }
  if (month <= 7) {
    return `Summer ${year}`;
  }
  return `Fall ${year}`;
}

export function isInCurrentQuarter(
  eventDate: string,
  now = new Date()
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}/.test(eventDate)) {
    return false;
  }
  return quarterKey(parseEventDate(eventDate)) === quarterKey(now);
}

export function formatShortDate(eventDate: string): string {
  return parseEventDate(eventDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDueDate(dueDate: string): {
  label: string;
  urgency: DueUrgency;
} {
  const today = parseEventDate(startOfToday());
  const due = parseEventDate(dueDate);
  const diffDays = Math.round(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  const monthDay = formatShortDate(dueDate);

  if (diffDays < 0) {
    return { label: 'Overdue', urgency: 'urgent' };
  }
  if (diffDays === 0) {
    return { label: 'Due today', urgency: 'urgent' };
  }
  if (diffDays === 1) {
    return { label: 'Due tomorrow', urgency: 'urgent' };
  }
  if (diffDays <= 5) {
    return { label: `Due ${monthDay}`, urgency: 'soon' };
  }
  return { label: `Due ${monthDay}`, urgency: 'later' };
}

export function formatPickerDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatPickerTime(date: Date): string {
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return formatTime(`${hour}:${minute}`) ?? '';
}

export function toEventDateParam(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function toEventTimeParam(date: Date): string {
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${hour}:${minute}:00`;
}

export function displayName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim() || 'Member';
}

export function initialsFromNames(firstName: string, lastName: string): string {
  const first = firstName.trim();
  const last = lastName.trim();
  if (first && last) {
    return `${first[0]}${last[0]}`.toUpperCase();
  }
  if (first) {
    return first.slice(0, 2).toUpperCase();
  }
  if (last) {
    return last.slice(0, 2).toUpperCase();
  }
  return 'M';
}

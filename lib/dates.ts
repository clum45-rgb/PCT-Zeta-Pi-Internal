import type { Event } from '../types';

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

export function firstNameFrom(name: string): string {
  const [first] = name.trim().split(/\s+/);
  return first || 'Member';
}

export function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'M';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

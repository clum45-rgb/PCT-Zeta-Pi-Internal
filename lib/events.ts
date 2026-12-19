import type { Event, EventWriteInput, NewEventInput } from '../types';
import { invalidateCache, removeCache } from './cache';
import { addDaysFromToday, startOfToday } from './dates';
import { supabase } from './supabase';

const EVENT_COLUMNS =
  'id, title, description, event_date, start_time, dress_code, location, created_at';

function toEvent(row: Record<string, unknown>): Event {
  return {
    id: String(row.id),
    title: String(row.title),
    description: (row.description as string | null) ?? null,
    event_date: String(row.event_date),
    start_time: (row.start_time as string | null) ?? null,
    dress_code: (row.dress_code as string | null) ?? null,
    location: (row.location as string | null) ?? null,
    is_mandatory: Boolean(row.is_mandatory),
    created_by: (row.created_by as string | null) ?? null,
    created_at: String(row.created_at ?? ''),
  };
}

export async function fetchEventById(eventId: string): Promise<{
  data: Event | null;
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('events')
    .select(
      'id, title, description, event_date, start_time, dress_code, location, is_mandatory, created_by, created_at'
    )
    .eq('id', eventId)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data ? toEvent(data) : null, error: null };
}

export async function fetchUpcomingEvents(days = 7): Promise<{
  data: Event[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_COLUMNS)
    .gte('event_date', startOfToday())
    .lte('event_date', addDaysFromToday(days))
    .order('event_date', { ascending: true })
    .order('start_time', { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: (data ?? []).map((row) => toEvent(row)), error: null };
}

export async function fetchAllEvents(): Promise<{
  data: Event[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_COLUMNS)
    .gte('event_date', startOfToday())
    .order('event_date', { ascending: true })
    .order('start_time', { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: (data ?? []).map((row) => toEvent(row)), error: null };
}

export async function fetchPastEvents(): Promise<{
  data: Event[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_COLUMNS)
    .lt('event_date', startOfToday())
    .order('event_date', { ascending: false })
    .order('start_time', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: (data ?? []).map((row) => toEvent(row)), error: null };
}

export async function createEvent(input: NewEventInput): Promise<{
  data: Event | null;
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('events')
    .insert({
      title: input.title,
      description: input.description,
      event_date: input.event_date,
      start_time: input.start_time,
      dress_code: input.dress_code,
      location: input.location,
      is_mandatory: input.is_mandatory,
      created_by: input.created_by,
    })
    .select(
      'id, title, description, event_date, start_time, dress_code, location, is_mandatory, created_by, created_at'
    )
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  invalidateCache('events:');
  invalidateCache('attendance:');
  return { data: data ? toEvent(data) : null, error: null };
}

export async function updateEvent(
  eventId: string,
  input: EventWriteInput
): Promise<{ data: Event | null; error: string | null }> {
  const { data, error } = await supabase
    .from('events')
    .update({
      title: input.title,
      description: input.description,
      event_date: input.event_date,
      start_time: input.start_time,
      dress_code: input.dress_code,
      location: input.location,
      is_mandatory: input.is_mandatory,
    })
    .eq('id', eventId)
    .select(
      'id, title, description, event_date, start_time, dress_code, location, is_mandatory, created_by, created_at'
    )
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  invalidateCache('events:');
  invalidateCache(`event:${eventId}`);
  invalidateCache('attendance:');
  return { data: data ? toEvent(data) : null, error: null };
}

export async function deleteEvent(eventId: string): Promise<string | null> {
  const { error } = await supabase.from('events').delete().eq('id', eventId);
  if (!error) {
    invalidateCache('events:');
    removeCache(`event:${eventId}`);
    invalidateCache('attendance:');
  }
  return error?.message ?? null;
}

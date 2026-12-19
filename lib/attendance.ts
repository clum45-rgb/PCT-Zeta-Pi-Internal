import type {
  AttendanceRecord,
  MemberAttendanceSummary,
  UserRole,
} from '../types';
import { invalidateCache } from './cache';
import { supabase } from './supabase';

function isUserRole(value: string): value is UserRole {
  return (
    value === 'inactive' ||
    value === 'pledge' ||
    value === 'active' ||
    value === 'leadership' ||
    value === 'exec' ||
    value === 'admin'
  );
}

type EventEmbed = {
  title?: string | null;
  event_date?: string | null;
};

type RsvpRow = {
  id: string;
  user_id: string;
  event_id: string;
  status: string;
  reason?: string | null;
  excused?: boolean | null;
  events?: EventEmbed | EventEmbed[] | null;
};

type UserRow = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  name?: string | null;
  committee: string | null;
  avatar_url: string | null;
  role: string;
  role_title?: string | null;
};

function eventFromEmbed(embed: EventEmbed | EventEmbed[] | null | undefined) {
  const event = Array.isArray(embed) ? embed[0] : embed;
  return {
    title: event?.title?.trim() || 'Event',
    event_date: event?.event_date ?? '',
  };
}

function toRecord(row: RsvpRow): AttendanceRecord | null {
  if (row.status !== 'late' && row.status !== 'not_going') {
    return null;
  }

  const event = eventFromEmbed(row.events);

  return {
    id: row.id,
    user_id: row.user_id,
    event_id: row.event_id,
    status: row.status,
    reason: row.reason ?? null,
    excused: Boolean(row.excused),
    event_title: event.title,
    event_date: event.event_date,
  };
}

function summarize(
  user: UserRow,
  records: AttendanceRecord[]
): MemberAttendanceSummary {
  const lates = records.filter((row) => row.status === 'late');
  const absences = records.filter((row) => row.status === 'not_going');
  const legacy = user.name?.trim().split(/\s+/) ?? [];

  return {
    id: user.id,
    first_name: user.first_name?.trim() || legacy[0] || 'Member',
    last_name: user.last_name?.trim() || legacy.slice(1).join(' '),
    role: isUserRole(user.role) ? user.role : 'active',
    role_title:
      typeof user.role_title === 'string'
        ? user.role_title.trim() || null
        : null,
    committee: user.committee,
    avatar_url: user.avatar_url,
    unexcusedLate: lates.filter((row) => !row.excused).length,
    unexcusedAbsent: absences.filter((row) => !row.excused).length,
    hasLate: lates.length > 0,
    hasAbsent: absences.length > 0,
  };
}

const USER_COLUMNS =
  'id, first_name, last_name, name, committee, avatar_url, role, role_title';
const RSVP_COLUMNS =
  'id, user_id, event_id, status, reason, excused, events(title, event_date)';

async function fetchIssueRsvps(userId?: string): Promise<{
  data: AttendanceRecord[];
  error: string | null;
}> {
  let query = supabase
    .from('rsvps')
    .select(RSVP_COLUMNS)
    .in('status', ['late', 'not_going']);

  if (userId) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;
  if (error) {
    return { data: [], error: error.message };
  }

  return {
    data: (data ?? [])
      .map((row) => toRecord(row))
      .filter((row): row is AttendanceRecord => row !== null),
    error: null,
  };
}

export async function fetchAttendanceOverview(): Promise<{
  data: MemberAttendanceSummary[];
  error: string | null;
}> {
  const [usersResult, rsvpsResult] = await Promise.all([
    supabase
      .from('users')
      .select(USER_COLUMNS)
      .order('last_name', { ascending: true })
      .order('first_name', { ascending: true }),
    fetchIssueRsvps(),
  ]);

  if (usersResult.error) {
    return { data: [], error: usersResult.error.message };
  }
  if (rsvpsResult.error) {
    return { data: [], error: rsvpsResult.error };
  }

  const recordsByUser = new Map<string, AttendanceRecord[]>();
  for (const record of rsvpsResult.data) {
    const list = recordsByUser.get(record.user_id) ?? [];
    list.push(record);
    recordsByUser.set(record.user_id, list);
  }

  return {
    data: (usersResult.data ?? [])
      .filter((row) => isUserRole(row.role) && row.role !== 'inactive')
      .map((row) => summarize(row, recordsByUser.get(row.id) ?? []))
      .sort((a, b) => {
        if (a.unexcusedAbsent !== b.unexcusedAbsent) {
          return b.unexcusedAbsent - a.unexcusedAbsent;
        }
        if (a.unexcusedLate !== b.unexcusedLate) {
          return b.unexcusedLate - a.unexcusedLate;
        }
        const last = a.last_name.localeCompare(b.last_name);
        if (last !== 0) {
          return last;
        }
        return a.first_name.localeCompare(b.first_name);
      }),
    error: null,
  };
}

export async function fetchMemberAttendance(userId: string): Promise<{
  member: MemberAttendanceSummary | null;
  records: AttendanceRecord[];
  error: string | null;
}> {
  const [userResult, rsvpsResult] = await Promise.all([
    supabase.from('users').select(USER_COLUMNS).eq('id', userId).maybeSingle(),
    fetchIssueRsvps(userId),
  ]);

  if (userResult.error) {
    return { member: null, records: [], error: userResult.error.message };
  }
  if (rsvpsResult.error) {
    return { member: null, records: [], error: rsvpsResult.error };
  }
  if (!userResult.data || !isUserRole(userResult.data.role)) {
    return { member: null, records: [], error: null };
  }

  const records = [...rsvpsResult.data].sort((a, b) =>
    b.event_date.localeCompare(a.event_date)
  );

  return {
    member: summarize(userResult.data, records),
    records,
    error: null,
  };
}

export async function setRsvpExcused(
  rsvpId: string,
  excused: boolean
): Promise<string | null> {
  const { data, error } = await supabase
    .from('rsvps')
    .update({ excused })
    .eq('id', rsvpId)
    .select('excused')
    .maybeSingle();

  if (error) {
    return error.message;
  }
  if (!data || data.excused !== excused) {
    return 'Only exec members can update excused status.';
  }
  invalidateCache('attendance:');
  invalidateCache('event:');
  return null;
}

export type UserRole = 'active' | 'leadership' | 'exec';

export type User = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  committee: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Event = {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  start_time: string | null;
  dress_code: string | null;
  location: string | null;
  is_mandatory: boolean;
  created_by: string | null;
  created_at: string;
};

export type RsvpStatus = 'going' | 'late' | 'not_going';

export type Rsvp = {
  id: string;
  event_id: string;
  user_id: string;
  status: RsvpStatus;
  reason: string | null;
  updated_at: string;
};

export type RsvpMember = {
  id: string;
  event_id: string;
  user_id: string;
  status: RsvpStatus;
  reason: string | null;
  updated_at: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
};

export type Attendance = {
  id: string;
  event_id: string;
  user_id: string;
  checked_in_at: string;
};

export type CheckInPayload = {
  eventId: string;
  expiresAt: number;
};

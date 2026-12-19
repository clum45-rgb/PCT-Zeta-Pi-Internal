export type UserRole =
  | 'inactive'
  | 'pledge'
  | 'active'
  | 'leadership'
  | 'exec'
  | 'pledge_ed'
  | 'admin';

export type User = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  role_title: string | null;
  committee: string | null;
  pledge_class: string | null;
  family_line: string | null;
  graduation: string | null;
  hometown: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type DressCode = 'Casual' | 'Business Casual' | 'Business Formal';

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

export type EventWriteInput = {
  title: string;
  description: string | null;
  event_date: string;
  start_time: string;
  dress_code: DressCode;
  location: string;
  is_mandatory: boolean;
};

export type NewEventInput = EventWriteInput & {
  created_by: string;
};

export type RsvpStatus = 'going' | 'late' | 'not_going';

export type Rsvp = {
  id: string;
  event_id: string;
  user_id: string;
  status: RsvpStatus;
  reason: string | null;
  excused: boolean;
  updated_at: string;
};

export type RsvpMember = {
  id: string;
  event_id: string;
  user_id: string;
  status: RsvpStatus;
  reason: string | null;
  excused: boolean;
  updated_at: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
};

export type AttendanceIssueStatus = Extract<RsvpStatus, 'late' | 'not_going'>;

export type AttendanceRecord = {
  id: string;
  user_id: string;
  event_id: string;
  status: AttendanceIssueStatus;
  reason: string | null;
  excused: boolean;
  event_title: string;
  event_date: string;
};

export type MemberAttendanceSummary = {
  id: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  role_title: string | null;
  committee: string | null;
  avatar_url: string | null;
  unexcusedLate: number;
  unexcusedAbsent: number;
  hasLate: boolean;
  hasAbsent: boolean;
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

export type TaskAssignee = {
  id: string;
  first_name: string;
  last_name: string;
};

export type AssignableMember = TaskAssignee & {
  role: UserRole;
  role_title: string | null;
  committee: string | null;
  avatar_url: string | null;
};

export type Task = {
  id: string;
  title: string;
  description: string | null;
  due_date: string;
  created_by: string | null;
  created_at: string;
  assignees: TaskAssignee[];
};

export type TaskWriteInput = {
  title: string;
  description: string | null;
  due_date: string;
  assignee_ids: string[];
};

export type NewTaskInput = TaskWriteInput & {
  created_by: string;
};

export type TaskCompletion = {
  id: string;
  task_id: string;
  user_id: string;
  completed_at: string;
};

export type TaskItem = Task & {
  completion: TaskCompletion | null;
};

export type DueUrgency = 'urgent' | 'soon' | 'later';

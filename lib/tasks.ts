import type {
  AssignableMember,
  NewTaskInput,
  Task,
  TaskAssignee,
  TaskCompletion,
  TaskItem,
  TaskWriteInput,
  UserRole,
} from '../types';
import { invalidateCache, removeCache } from './cache';
import { displayName } from './dates';
import { notifyIncompleteTasksChanged } from './incomplete-task-count';
import { supabase } from './supabase';

const TASK_COLUMNS = 'id, title, description, due_date, created_by, created_at';
const ASSIGNEE_COLUMNS = 'task_id, user_id, completed, completed_at';
const MEMBER_COLUMNS =
  'id, first_name, last_name, name, committee, avatar_url, role, role_title';

type NameRow = {
  id: string;
  first_name?: string | null;
  last_name?: string | null;
  name?: string | null;
};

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

function namesFromRow(row: NameRow): { first_name: string; last_name: string } {
  const legacy = row.name?.trim().split(/\s+/) ?? [];
  return {
    first_name: row.first_name?.trim() || legacy[0] || 'Member',
    last_name: row.last_name?.trim() || legacy.slice(1).join(' '),
  };
}

function toAssignee(row: NameRow): TaskAssignee {
  return {
    id: String(row.id),
    ...namesFromRow(row),
  };
}

function sortAssignees(people: TaskAssignee[]): TaskAssignee[] {
  return [...people].sort((a, b) =>
    displayName(a.first_name, a.last_name).localeCompare(
      displayName(b.first_name, b.last_name)
    )
  );
}

export function formatAssigneeLabel(assignees: TaskAssignee[]): string {
  const count = assignees.length;
  if (count === 0) {
    return 'Assigned to nobody';
  }

  const names = assignees.map((person) =>
    displayName(person.first_name, person.last_name)
  );
  if (count === 1) {
    return `Assigned to ${names[0]}`;
  }
  if (count === 2) {
    return `Assigned to ${names[0]} and ${names[1]}`;
  }
  if (count === 3) {
    return `Assigned to ${names[0]}, ${names[1]}, and ${names[2]}`;
  }
  return `Assigned to ${count} people`;
}

function toTask(row: Record<string, unknown>, assignees: TaskAssignee[]): Task {
  return {
    id: String(row.id),
    title: String(row.title),
    description: (row.description as string | null) ?? null,
    due_date: String(row.due_date),
    created_by: (row.created_by as string | null) ?? null,
    created_at: String(row.created_at ?? ''),
    assignees,
  };
}

function toCompletion(row: {
  task_id: string;
  user_id: string;
  completed_at?: string | null;
}): TaskCompletion {
  return {
    id: `${row.task_id}:${row.user_id}`,
    task_id: row.task_id,
    user_id: row.user_id,
    completed_at: row.completed_at ? String(row.completed_at) : '',
  };
}

async function fetchAssigneeMap(
  taskIds: string[],
  userId: string
): Promise<{
  data: Map<string, TaskAssignee[]>;
  completions: Map<string, TaskCompletion>;
  error: string | null;
}> {
  if (taskIds.length === 0) {
    return { data: new Map(), completions: new Map(), error: null };
  }

  const { data: links, error: linkError } = await supabase
    .from('task_assignees')
    .select(ASSIGNEE_COLUMNS)
    .in('task_id', taskIds);

  if (linkError) {
    return {
      data: new Map(),
      completions: new Map(),
      error: linkError.message,
    };
  }

  const userIds = [...new Set((links ?? []).map((row) => String(row.user_id)))];
  const usersById = new Map<string, TaskAssignee>();

  if (userIds.length > 0) {
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, first_name, last_name, name')
      .in('id', userIds);

    if (usersError) {
      return {
        data: new Map(),
        completions: new Map(),
        error: usersError.message,
      };
    }

    for (const row of users ?? []) {
      const person = toAssignee(row);
      usersById.set(person.id, person);
    }
  }

  const grouped = new Map<string, TaskAssignee[]>();
  const completions = new Map<string, TaskCompletion>();
  for (const link of links ?? []) {
    const taskId = String(link.task_id);
    const assigneeId = String(link.user_id);
    const person = usersById.get(assigneeId);
    if (!person) {
      continue;
    }
    const list = grouped.get(taskId) ?? [];
    list.push(person);
    grouped.set(taskId, list);
    if (assigneeId === userId && link.completed) {
      completions.set(
        taskId,
        toCompletion({
          task_id: taskId,
          user_id: assigneeId,
          completed_at: link.completed_at,
        })
      );
    }
  }

  for (const [taskId, people] of grouped) {
    grouped.set(taskId, sortAssignees(people));
  }

  return { data: grouped, completions, error: null };
}

export async function fetchAssignableMembers(): Promise<{
  data: AssignableMember[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('users')
    .select(MEMBER_COLUMNS)
    .order('last_name', { ascending: true })
    .order('first_name', { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  const members = (data ?? [])
    .filter((row) => String(row.role) !== 'inactive')
    .map((row) => {
      const names = namesFromRow(row);
      const role = isUserRole(String(row.role)) ? row.role : 'active';
      return {
        id: String(row.id),
        first_name: names.first_name,
        last_name: names.last_name,
        role,
        role_title:
          typeof row.role_title === 'string'
            ? row.role_title.trim() || null
            : null,
        committee: row.committee?.trim() || null,
        avatar_url: row.avatar_url ?? null,
      };
    });

  members.sort((a, b) =>
    displayName(a.first_name, a.last_name).localeCompare(
      displayName(b.first_name, b.last_name)
    )
  );

  return { data: members, error: null };
}

export async function fetchTaskById(
  taskId: string,
  userId: string
): Promise<{ data: TaskItem | null; error: string | null }> {
  const [taskResult, assigneesResult] = await Promise.all([
    supabase.from('tasks').select(TASK_COLUMNS).eq('id', taskId).maybeSingle(),
    fetchAssigneeMap([taskId], userId),
  ]);

  if (taskResult.error) {
    return { data: null, error: taskResult.error.message };
  }
  if (assigneesResult.error) {
    return { data: null, error: assigneesResult.error };
  }
  if (!taskResult.data) {
    return { data: null, error: null };
  }

  return {
    data: {
      ...toTask(taskResult.data, assigneesResult.data.get(taskId) ?? []),
      completion: assigneesResult.completions.get(taskId) ?? null,
    },
    error: null,
  };
}

async function saveTask(
  taskId: string | null,
  input: TaskWriteInput
): Promise<{ data: { id: string } | null; error: string | null }> {
  if (input.assignee_ids.length < 1) {
    return { data: null, error: 'Select at least one person.' };
  }

  const { data, error } = await supabase.rpc('save_task', {
    target_id: taskId,
    task_title: input.title,
    task_description: input.description,
    task_due_date: input.due_date,
    assignee_ids: input.assignee_ids,
  });

  if (error) {
    return { data: null, error: error.message };
  }
  if (!data) {
    return { data: null, error: 'Could not save task.' };
  }

  invalidateCache('tasks:');
  invalidateCache('task:');
  notifyIncompleteTasksChanged();
  return { data: { id: String(data) }, error: null };
}

export async function createTask(input: NewTaskInput): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  return saveTask(null, input);
}

export async function updateTask(
  taskId: string,
  input: TaskWriteInput
): Promise<{ data: { id: string } | null; error: string | null }> {
  return saveTask(taskId, input);
}

export async function deleteTask(taskId: string): Promise<string | null> {
  const { error } = await supabase.rpc('delete_task', { target_id: taskId });
  if (!error) {
    invalidateCache('tasks:');
    removeCache(`task:${taskId}:`);
    notifyIncompleteTasksChanged();
  }
  return error?.message ?? null;
}

export async function fetchTasks(userId: string): Promise<{
  data: TaskItem[];
  error: string | null;
}> {
  const { data: rows, error } = await supabase
    .from('tasks')
    .select(TASK_COLUMNS)
    .order('due_date', { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  const tasks = rows ?? [];
  const assigneesResult = await fetchAssigneeMap(
    tasks.map((row) => String(row.id)),
    userId
  );
  if (assigneesResult.error) {
    return { data: [], error: assigneesResult.error };
  }

  return {
    data: tasks.map((row) => {
      const task = toTask(row, assigneesResult.data.get(String(row.id)) ?? []);
      return {
        ...task,
        completion: assigneesResult.completions.get(task.id) ?? null,
      };
    }),
    error: null,
  };
}

export async function completeTask(
  taskId: string,
  userId: string
): Promise<{ data: TaskCompletion | null; error: string | null }> {
  const { data, error } = await supabase
    .from('task_assignees')
    .update({ completed: true })
    .eq('task_id', taskId)
    .eq('user_id', userId)
    .select(ASSIGNEE_COLUMNS)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }
  if (!data?.completed) {
    return { data: null, error: 'Could not mark this task complete.' };
  }

  invalidateCache('tasks:');
  invalidateCache(`task:${taskId}:`);
  notifyIncompleteTasksChanged();
  return {
    data: toCompletion({
      task_id: String(data.task_id),
      user_id: String(data.user_id),
      completed_at: data.completed_at,
    }),
    error: null,
  };
}

export async function uncompleteTask(
  taskId: string,
  userId: string
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('task_assignees')
    .update({ completed: false })
    .eq('task_id', taskId)
    .eq('user_id', userId);

  if (!error) {
    invalidateCache('tasks:');
    invalidateCache(`task:${taskId}:`);
    notifyIncompleteTasksChanged();
  }
  return { error: error?.message ?? null };
}

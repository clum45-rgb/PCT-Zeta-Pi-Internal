import type {
  NewTaskInput,
  Task,
  TaskCompletion,
  TaskItem,
  TaskWriteInput,
} from '../types';
import { supabase } from './supabase';

const TASK_COLUMNS = 'id, title, description, due_date, created_by, created_at';
const COMPLETION_COLUMNS = 'id, task_id, user_id, completed_at';

function toTask(row: Record<string, unknown>): Task {
  return {
    id: String(row.id),
    title: String(row.title),
    description: (row.description as string | null) ?? null,
    due_date: String(row.due_date),
    created_by: (row.created_by as string | null) ?? null,
    created_at: String(row.created_at ?? ''),
  };
}

function toCompletion(row: Record<string, unknown>): TaskCompletion {
  return {
    id: String(row.id),
    task_id: String(row.task_id),
    user_id: String(row.user_id),
    completed_at: String(row.completed_at ?? ''),
  };
}

export async function fetchTaskById(
  taskId: string,
  userId: string
): Promise<{ data: TaskItem | null; error: string | null }> {
  const [taskResult, completionResult] = await Promise.all([
    supabase.from('tasks').select(TASK_COLUMNS).eq('id', taskId).maybeSingle(),
    supabase
      .from('task_completions')
      .select(COMPLETION_COLUMNS)
      .eq('task_id', taskId)
      .eq('user_id', userId)
      .maybeSingle(),
  ]);

  if (taskResult.error) {
    return { data: null, error: taskResult.error.message };
  }
  if (completionResult.error) {
    return { data: null, error: completionResult.error.message };
  }
  if (!taskResult.data) {
    return { data: null, error: null };
  }

  return {
    data: {
      ...toTask(taskResult.data),
      completion: completionResult.data
        ? toCompletion(completionResult.data)
        : null,
    },
    error: null,
  };
}

export async function createTask(input: NewTaskInput): Promise<{
  data: Task | null;
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      title: input.title,
      description: input.description,
      due_date: input.due_date,
      created_by: input.created_by,
    })
    .select(TASK_COLUMNS)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data ? toTask(data) : null, error: null };
}

export async function updateTask(
  taskId: string,
  input: TaskWriteInput
): Promise<{ data: Task | null; error: string | null }> {
  const { data, error } = await supabase
    .from('tasks')
    .update({
      title: input.title,
      description: input.description,
      due_date: input.due_date,
    })
    .eq('id', taskId)
    .select(TASK_COLUMNS)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data ? toTask(data) : null, error: null };
}

export async function deleteTask(taskId: string): Promise<string | null> {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);
  return error?.message ?? null;
}

export async function fetchTasks(userId: string): Promise<{
  data: TaskItem[];
  error: string | null;
}> {
  const [tasksResult, completionsResult] = await Promise.all([
    supabase.from('tasks').select(TASK_COLUMNS).order('due_date', {
      ascending: true,
    }),
    supabase
      .from('task_completions')
      .select(COMPLETION_COLUMNS)
      .eq('user_id', userId),
  ]);

  if (tasksResult.error) {
    return { data: [], error: tasksResult.error.message };
  }
  if (completionsResult.error) {
    return { data: [], error: completionsResult.error.message };
  }

  const completions = new Map(
    (completionsResult.data ?? []).map((row) => {
      const completion = toCompletion(row);
      return [completion.task_id, completion] as const;
    })
  );

  return {
    data: (tasksResult.data ?? []).map((row) => {
      const task = toTask(row);
      return { ...task, completion: completions.get(task.id) ?? null };
    }),
    error: null,
  };
}

export async function completeTask(
  taskId: string,
  userId: string
): Promise<{ data: TaskCompletion | null; error: string | null }> {
  const { data, error } = await supabase
    .from('task_completions')
    .insert({ task_id: taskId, user_id: userId })
    .select(COMPLETION_COLUMNS)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data ? toCompletion(data) : null, error: null };
}

export async function uncompleteTask(
  taskId: string,
  userId: string
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('task_completions')
    .delete()
    .eq('task_id', taskId)
    .eq('user_id', userId);

  return { error: error?.message ?? null };
}

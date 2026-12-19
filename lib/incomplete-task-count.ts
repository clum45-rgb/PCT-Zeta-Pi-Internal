import { supabase } from './supabase';

const listeners = new Set<() => void>();

export function notifyIncompleteTasksChanged() {
  listeners.forEach((listener) => listener());
}

export function subscribeIncompleteTasks(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function fetchIncompleteTaskCount(
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from('task_assignees')
    .select('task_id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('completed', false);

  if (error) {
    return 0;
  }
  return count ?? 0;
}

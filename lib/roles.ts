import type { UserRole } from '../types';

const ROLE_LABELS: Record<UserRole, string> = {
  inactive: 'Inactive',
  pledge: 'Pledge',
  active: 'Active',
  leadership: 'Leadership',
  exec: 'Exec',
  pledge_ed: 'Pledge Ed',
  admin: 'Admin',
};

export const EXEC_ROLES: readonly UserRole[] = ['exec', 'pledge_ed', 'admin'];
export const EVENT_TASK_ROLES: readonly UserRole[] = [
  'leadership',
  ...EXEC_ROLES,
];

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && Object.hasOwn(ROLE_LABELS, value);
}

export function canEditRoleTitle(role: UserRole | undefined): boolean {
  return role === 'leadership' || role === 'exec';
}

export function formatRole(role: UserRole): string {
  return ROLE_LABELS[role];
}

export function formatRoleTitle(
  role: UserRole,
  roleTitle?: string | null
): string {
  const title = roleTitle?.trim();
  return title && canEditRoleTitle(role) ? title : formatRole(role);
}

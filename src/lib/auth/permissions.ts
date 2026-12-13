export type AppRole = 'ADMIN' | 'TEACHER' | 'STUDENT';

export type AuthAction = 'read' | 'create' | 'update' | 'delete' | 'retrain' | 'manage';
export type AuthResource =
  | 'users'
  | 'models'
  | 'dataset'
  | 'students'
  | 'predictions'
  | 'recommendations'
  | 'reports';

export interface PermissionUser {
  id?: string | null;
  role?: string | null;
}

export function normalizeRole(role?: string | null): AppRole {
  const upper = (role || '').toUpperCase();
  if (upper === 'ADMIN' || upper === 'CHAIRMAN') return 'ADMIN';
  if (
    upper === 'TEACHER' ||
    upper === 'FACULTY' ||
    upper === 'ADVISOR' ||
    upper === 'INSTRUCTOR' ||
    upper === 'ACADEMIC_ADVISOR'
  ) {
    return 'TEACHER';
  }
  return 'STUDENT';
}

const ROLE_MATRIX: Record<AppRole, Record<AuthResource, AuthAction[]>> = {
  ADMIN: {
    users: ['read', 'create', 'update', 'delete', 'manage'],
    models: ['read', 'retrain', 'manage'],
    dataset: ['read', 'create', 'delete', 'manage'],
    students: ['read', 'create', 'update', 'delete', 'manage'],
    predictions: ['read', 'create', 'update', 'delete', 'manage'],
    recommendations: ['read', 'create', 'update', 'delete'],
    reports: ['read', 'create'],
  },
  TEACHER: {
    users: [],
    models: ['read'],
    dataset: ['read', 'create'],
    students: ['read', 'create', 'update'],
    predictions: ['read', 'create'],
    recommendations: ['read', 'create'],
    reports: ['read', 'create'],
  },
  STUDENT: {
    users: [],
    models: [],
    dataset: [],
    students: [],
    predictions: ['read'],
    recommendations: ['read'],
    reports: ['read'],
  },
};

/**
 * Checks whether a user has permission to perform `action` on `resource`.
 */
export function can(
  user: PermissionUser | null | undefined,
  action: AuthAction,
  resource: AuthResource
): boolean {
  if (!user) return false;
  const role = normalizeRole(user.role);
  const allowed = ROLE_MATRIX[role]?.[resource] ?? [];
  return allowed.includes(action);
}

// src/lib/auth.ts — API helper, session storage and role-based access (RBAC)
import type { TabType } from '../components/Sidebar';

export type UserRole = 'Faculty' | 'Head of Department' | 'Dean Academic';
export type ApiRole = 'FACULTY' | 'HOD' | 'DEAN' | 'ADMIN';

export const API_BASE: string =
  (import.meta as any).env?.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1';

const TOKEN_KEY = 'ledger_token';
const USER_KEY = 'ledger_user';
const CTX_KEY = 'ledger_ctx';

export interface UserContext {
  course: string | null;
  course_code: string | null;
  class: string | null;
  term: string | null;
  year: string | null;
  department: string | null;
}

export function getContext(): UserContext | null {
  try {
    const raw = localStorage.getItem(CTX_KEY);
    return raw ? (JSON.parse(raw) as UserContext) : null;
  } catch {
    return null;
  }
}

/** Loads course/class info (and creates the faculty's workspace on first login). */
export async function loadContext(): Promise<UserContext | null> {
  try {
    const ctx = await api<UserContext>('/me/context');
    localStorage.setItem(CTX_KEY, JSON.stringify(ctx));
    return ctx;
  } catch {
    return null;
  }
}

export interface ApiUser {
  id: number;
  full_name: string;
  email: string;
  role: ApiRole;
  department: string | null;
}

export const UI_TO_API: Record<UserRole, ApiRole> = {
  'Faculty': 'FACULTY',
  'Head of Department': 'HOD',
  'Dean Academic': 'DEAN',
};

export const API_TO_UI: Partial<Record<ApiRole, UserRole>> = {
  FACULTY: 'Faculty',
  HOD: 'Head of Department',
  DEAN: 'Dean Academic',
};

// ---------------------------------------------------------------- RBAC
// Which sidebar tabs each role may open. Mirrors what Sidebar.tsx shows.
const TAB_ACCESS: Record<UserRole, TabType[]> = {
  'Faculty': ['dashboard', 'timetable', 'lessonplan', 'attendance', 'lab', 'projects', 'reports'],
  'Head of Department': ['hod', 'reports'],
  'Dean Academic': ['hod', 'reports'],
};

export const canAccess = (role: UserRole, tab: TabType): boolean => TAB_ACCESS[role].includes(tab);
export const defaultTab = (role: UserRole): TabType => (role === 'Faculty' ? 'dashboard' : 'hod');

// ---------------------------------------------------------------- session
export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export function getSession(): { token: string; user: ApiUser; role: UserRole } | null {
  try {
    const token = getToken();
    const raw = localStorage.getItem(USER_KEY);
    if (!token || !raw) return null;
    const user = JSON.parse(raw) as ApiUser;
    const role = API_TO_UI[user.role];
    return role ? { token, user, role } : null;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: ApiUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(CTX_KEY);
}

// ---------------------------------------------------------------- http
async function errorMessage(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data.detail === 'string') return data.detail;
    if (Array.isArray(data.detail)) return data.detail.map((e: any) => e.msg).join(', ');
  } catch {
    /* ignore */
  }
  return `Request failed (${res.status})`;
}

async function send(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_BASE}${path}`, init);
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on http://127.0.0.1:8000 ?');
  }
}

/** Authenticated request: adds the Bearer token, returns parsed JSON. */
export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  const res = await send(path, { ...init, headers });
  if (res.status === 401) {
    clearSession();
    window.dispatchEvent(new Event('auth:expired')); // App can listen and show Login
  }
  if (!res.ok) throw new Error(await errorMessage(res));
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------- auth calls
export async function loginRequest(email: string, password: string, role: UserRole) {
  const body = new URLSearchParams({
    username: email.trim(),
    password,
    role: UI_TO_API[role],
  });
  const res = await send('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error(await errorMessage(res));
  const data = (await res.json()) as { access_token: string; user: ApiUser };
  saveSession(data.access_token, data.user);
  await loadContext();
  return data.user;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  role: ApiRole;
  employee_code?: string;
}

export async function registerRequest(payload: RegisterPayload) {
  const res = await send('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
  return res.json();
}
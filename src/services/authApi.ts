export interface AuthStatus {
  configured: boolean;
  viaEnv: boolean;
  teacherNameHint: string | null;
  authorizedGoogleEmail: string;
}

export interface CredentialTeacherSession {
  token: string;
  expiresAt: number;
  teacher: {
    email: string;
    name: string;
    role: 'teacher';
    authMethod: 'credentials';
  };
}

export async function fetchAuthStatus(): Promise<AuthStatus> {
  const res = await fetch('/api/auth/status', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Could not reach K1 Academy authentication server.');
  }
  return (await res.json()) as AuthStatus;
}

export async function setupTeacherCredentials(payload: {
  email: string;
  password: string;
  teacherName: string;
}): Promise<CredentialTeacherSession> {
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & Partial<CredentialTeacherSession>;
  if (!res.ok || !data.token || !data.teacher) {
    throw new Error(data.error || 'Could not complete teacher setup.');
  }
  return data as CredentialTeacherSession;
}

export async function loginTeacherWithCredentials(payload: {
  email: string;
  password: string;
}): Promise<CredentialTeacherSession> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & Partial<CredentialTeacherSession>;
  if (!res.ok || !data.token || !data.teacher) {
    throw new Error(data.error || 'Invalid teacher email or password.');
  }
  return data as CredentialTeacherSession;
}

export async function changeTeacherPassword(
  token: string,
  payload: { currentPassword: string; newPassword: string },
): Promise<void> {
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not update password.');
  }
}

export async function logoutTeacherSession(token: string): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    // Ignore network failures during sign-out cleanup
  }
}

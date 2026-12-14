import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractBearerToken,
  isAuthorizedTeacherEmail,
  TeacherAuthManager,
} from './authStore.ts';

test('first-run setup claims teacher credentials once and locks against re-setup', () => {
  const manager = new TeacherAuthManager(() => ({}));
  assert.equal(manager.getStatus().configured, false);

  const badShort = manager.setupFirstRunTeacher('teacher@k1academy.edu', 'short', 'Khalid Hasan');
  assert.equal(badShort.ok, false);
  if (!badShort.ok) assert.equal(badShort.status, 400);

  const claimed = manager.setupFirstRunTeacher(
    'Teacher@K1Academy.edu',
    'StrongPass123!',
    'Khalid Hasan',
  );
  assert.equal(claimed.ok, true);
  if (!claimed.ok) return;
  assert.equal(claimed.teacher.email, 'teacher@k1academy.edu');
  assert.equal(manager.getStatus().configured, true);

  // Second setup attempt must be blocked (409)
  const second = manager.setupFirstRunTeacher('intruder@evil.com', 'HackPass999!', 'Intruder');
  assert.equal(second.ok, false);
  if (!second.ok) assert.equal(second.status, 409);

  // Token verifies cleanly
  const verified = manager.verifyToken(claimed.token);
  assert.equal(verified.valid, true);
});

test('login accepts only valid teacher credentials, rejects bad passwords, and revokes on logout', () => {
  const manager = new TeacherAuthManager(() => ({}));
  manager.setupFirstRunTeacher('teacher@k1academy.edu', 'TeacherSecret99', 'Khalid Hasan');

  const wrongPwd = manager.login('teacher@k1academy.edu', 'WrongPass99', 'ip-1');
  assert.equal(wrongPwd.ok, false);
  if (!wrongPwd.ok) assert.equal(wrongPwd.status, 401);

  const wrongEmail = manager.login('student@k1academy.edu', 'TeacherSecret99', 'ip-1');
  assert.equal(wrongEmail.ok, false);
  if (!wrongEmail.ok) assert.equal(wrongEmail.status, 401);

  const success = manager.login('TEACHER@k1academy.edu', 'TeacherSecret99', 'ip-1');
  assert.equal(success.ok, true);
  if (!success.ok) return;

  assert.equal(manager.verifyToken(success.token).valid, true);
  assert.equal(manager.verifyToken(`${success.token}tampered`).valid, false);

  // Logout revokes token
  manager.revokeToken(success.token);
  assert.equal(manager.verifyToken(success.token).valid, false);
});

test('configured environment credentials always override claimed fallback credentials', () => {
  let envPassword: string | undefined = undefined;
  let envEmail: string | undefined = undefined;

  const manager = new TeacherAuthManager(() => ({
    teacherEmail: envEmail,
    teacherPassword: envPassword,
  }));

  manager.setupFirstRunTeacher('claimed@k1academy.edu', 'ClaimedPass123', 'Khalid');

  // Now configure env override
  envEmail = 'admin.teacher@k1academy.edu';
  envPassword = 'EnvMasterPassword!2026';

  assert.equal(manager.getStatus().viaEnv, true);

  // Old claimed password must fail
  const oldAttempt = manager.login('claimed@k1academy.edu', 'ClaimedPass123', 'ip-2');
  assert.equal(oldAttempt.ok, false);

  // Env credentials must succeed
  const envAttempt = manager.login('admin.teacher@k1academy.edu', 'EnvMasterPassword!2026', 'ip-2');
  assert.equal(envAttempt.ok, true);
});

test('rate limiter blocks brute force attempts after threshold', () => {
  const manager = new TeacherAuthManager(() => ({
    teacherEmail: 'teacher@k1academy.edu',
    teacherPassword: 'CorrectPassword123',
  }));

  const baseNow = 1_700_000_000_000;
  for (let i = 0; i < 10; i++) {
    const res = manager.login('teacher@k1academy.edu', 'wrong', 'attacker-ip', baseNow + i * 1000);
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.status, 401);
  }

  const blocked = manager.login('teacher@k1academy.edu', 'CorrectPassword123', 'attacker-ip', baseNow + 20_000);
  assert.equal(blocked.ok, false);
  if (!blocked.ok) assert.equal(blocked.status, 429);
});

test('password change updates claimed credentials and bearer parser / email allowlist work', () => {
  const manager = new TeacherAuthManager(() => ({}));
  const setup = manager.setupFirstRunTeacher('teacher@k1academy.edu', 'OldPass1234', 'Khalid');
  assert.equal(setup.ok, true);
  if (!setup.ok) return;

  const changed = manager.changePassword(setup.token, 'OldPass1234', 'NewPass5678!');
  assert.equal(changed.ok, true);

  const oldLogin = manager.login('teacher@k1academy.edu', 'OldPass1234', 'ip-3');
  assert.equal(oldLogin.ok, false);

  const newLogin = manager.login('teacher@k1academy.edu', 'NewPass5678!', 'ip-3');
  assert.equal(newLogin.ok, true);

  assert.equal(extractBearerToken('Bearer abc.def_123'), 'abc.def_123');
  assert.equal(extractBearerToken('Basic foo'), null);
  assert.equal(isAuthorizedTeacherEmail('YEATASIMSHAHIN052@gmail.com'), true);
  assert.equal(isAuthorizedTeacherEmail('student@gmail.com'), false);
});

test('env-backed sessions remain valid across separate serverless instances', () => {
  const sharedEnv = () => ({
    teacherEmail: 'teacher@k1academy.edu',
    teacherPassword: 'VercelMasterPassword!2026',
    teacherName: 'Khalid Hasan',
  });
  const instanceA = new TeacherAuthManager(sharedEnv);
  const instanceB = new TeacherAuthManager(sharedEnv);

  const login = instanceA.login('teacher@k1academy.edu', 'VercelMasterPassword!2026', 'ip-vercel');
  assert.equal(login.ok, true);
  if (!login.ok) return;

  const verifiedOnB = instanceB.verifyToken(login.token);
  assert.equal(verifiedOnB.valid, true);
});


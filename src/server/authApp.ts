import express from 'express';
import { extractBearerToken, TeacherAuthManager } from './authStore.ts';

function getClientKey(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function createAuthApp(authManager: TeacherAuthManager = new TeacherAuthManager()): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/auth/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(authManager.getStatus());
  });

  app.post('/api/auth/setup', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const { email, password, teacherName } = req.body ?? {};
    const result = authManager.setupFirstRunTeacher(email, password, teacherName);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({
      token: result.token,
      expiresAt: result.expiresAt,
      teacher: result.teacher,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const { email, password } = req.body ?? {};
    const result = authManager.login(email, password, getClientKey(req));
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({
      token: result.token,
      expiresAt: result.expiresAt,
      teacher: result.teacher,
    });
  });

  app.get('/api/auth/verify', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    const verified = authManager.verifyToken(token);
    if (!verified.valid) {
      res.status(401).json({ authenticated: false, error: 'Unauthorized' });
      return;
    }
    res.json({ authenticated: true, teacher: verified.teacher });
  });

  app.post('/api/auth/change-password', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    const { currentPassword, newPassword } = req.body ?? {};
    const result = authManager.changePassword(token, currentPassword, newPassword);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/auth/logout', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    authManager.revokeToken(token);
    res.json({ ok: true });
  });

  return app;
}

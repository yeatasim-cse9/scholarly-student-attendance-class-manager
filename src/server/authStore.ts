import crypto from 'node:crypto';

export const AUTHORIZED_TEACHER_GOOGLE_EMAIL = 'yeatasimshahin052@gmail.com';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 10;

export interface TeacherIdentity {
  email: string;
  name: string;
  role: 'teacher';
  authMethod: 'credentials';
}

export interface AuthStatusResponse {
  configured: boolean;
  viaEnv: boolean;
  teacherNameHint: string | null;
  authorizedGoogleEmail: string;
}

export interface AuthSuccessResult {
  ok: true;
  token: string;
  expiresAt: number;
  teacher: TeacherIdentity;
}

export interface AuthErrorResult {
  ok: false;
  status: number;
  error: string;
}

export type AuthResult = AuthSuccessResult | AuthErrorResult;

interface StoredHashRecord {
  email: string;
  name: string;
  saltHex: string;
  hashHex: string;
}

interface EnvConfig {
  teacherEmail?: string;
  teacherPassword?: string;
  teacherName?: string;
  sessionSecret?: string;
}

interface RateLimitBucket {
  attempts: number;
  resetAt: number;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmailFormat(email: string): boolean {
  const clean = normalizeEmail(email);
  return clean.length >= 5 && clean.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer of equal length to avoid leaking length timing trivially
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPassword(password: string, saltHex?: string): { saltHex: string; hashHex: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { saltHex: salt, hashHex: derived };
}

export function verifyPasswordHash(password: string, saltHex: string, expectedHashHex: string): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export class TeacherAuthManager {
  private readonly envProvider: () => EnvConfig;
  private readonly fallbackSessionSecret: string;
  private claimedCredential: StoredHashRecord | null = null;
  private readonly revokedTokenIds = new Set<string>();
  private readonly rateLimits = new Map<string, RateLimitBucket>();

  constructor(envProvider?: () => EnvConfig) {
    this.envProvider =
      envProvider ||
      (() => ({
        teacherEmail: process.env.TEACHER_EMAIL,
        teacherPassword: process.env.TEACHER_PASSWORD,
        teacherName: process.env.TEACHER_NAME,
        sessionSecret: process.env.AUTH_SESSION_SECRET,
      }));
    this.fallbackSessionSecret = crypto.randomBytes(32).toString('hex');
  }

  private getSigningSecret(): string {
    const envSecret = this.envProvider().sessionSecret?.trim();
    if (envSecret && envSecret.length >= 16) {
      return envSecret;
    }
    const envCred = this.getEnvCredentials();
    if (envCred) {
      return crypto
        .createHmac('sha256', 'k1-academy-serverless-session-v1')
        .update(`${envCred.email}:${envCred.password}`)
        .digest('hex');
    }
    return this.fallbackSessionSecret;
  }

  private getEnvCredentials(): { email: string; password: string; name: string } | null {
    const cfg = this.envProvider();
    const pwd = cfg.teacherPassword?.trim();
    if (!pwd) return null;
    const email = normalizeEmail(cfg.teacherEmail || AUTHORIZED_TEACHER_GOOGLE_EMAIL);
    const name = cfg.teacherName?.trim() || 'Khalid Hasan';
    return { email, password: pwd, name };
  }

  public getStatus(): AuthStatusResponse {
    const envCred = this.getEnvCredentials();
    if (envCred) {
      return {
        configured: true,
        viaEnv: true,
        teacherNameHint: envCred.name,
        authorizedGoogleEmail: envCred.email,
      };
    }

    if (this.claimedCredential) {
      return {
        configured: true,
        viaEnv: false,
        teacherNameHint: this.claimedCredential.name,
        authorizedGoogleEmail: AUTHORIZED_TEACHER_GOOGLE_EMAIL,
      };
    }

    return {
      configured: false,
      viaEnv: false,
      teacherNameHint: null,
      authorizedGoogleEmail: AUTHORIZED_TEACHER_GOOGLE_EMAIL,
    };
  }

  public setupFirstRunTeacher(
    emailInput: unknown,
    passwordInput: unknown,
    nameInput: unknown,
    nowMs: number = Date.now(),
  ): AuthResult {
    // Locked forever once process.env.TEACHER_PASSWORD is set or first teacher already claimed
    if (this.getEnvCredentials() || this.claimedCredential) {
      return {
        ok: false,
        status: 409,
        error: 'Teacher credentials are already configured. Please sign in.',
      };
    }

    if (typeof emailInput !== 'string' || !isValidEmailFormat(emailInput)) {
      return {
        ok: false,
        status: 400,
        error: 'Enter a valid teacher email address.',
      };
    }

    if (typeof passwordInput !== 'string' || passwordInput.length < 8 || passwordInput.length > 128) {
      return {
        ok: false,
        status: 400,
        error: 'Password must be between 8 and 128 characters.',
      };
    }

    const cleanEmail = normalizeEmail(emailInput);
    const cleanName =
      typeof nameInput === 'string' && nameInput.trim().length > 0
        ? nameInput.trim().slice(0, 100)
        : 'Class Teacher';

    const { saltHex, hashHex } = hashPassword(passwordInput);
    this.claimedCredential = {
      email: cleanEmail,
      name: cleanName,
      saltHex,
      hashHex,
    };

    const teacher: TeacherIdentity = {
      email: cleanEmail,
      name: cleanName,
      role: 'teacher',
      authMethod: 'credentials',
    };

    const { token, expiresAt } = this.issueToken(teacher, nowMs);
    return { ok: true, token, expiresAt, teacher };
  }

  public login(
    emailInput: unknown,
    passwordInput: unknown,
    clientKey: string = 'default',
    nowMs: number = Date.now(),
  ): AuthResult {
    const rateCheck = this.checkRateLimit(clientKey, nowMs);
    if (!rateCheck.allowed) {
      return {
        ok: false,
        status: 429,
        error: 'Too many failed sign-in attempts. Please wait a few minutes and try again.',
      };
    }

    if (typeof emailInput !== 'string' || typeof passwordInput !== 'string') {
      this.recordFailedAttempt(clientKey, nowMs);
      return {
        ok: false,
        status: 400,
        error: 'Teacher email and password are required.',
      };
    }

    const cleanEmail = normalizeEmail(emailInput);
    const envCred = this.getEnvCredentials();

    // Configured process.env credentials ALWAYS override any claimed fallback hash
    if (envCred) {
      const emailOk = timingSafeEqualString(cleanEmail, envCred.email);
      const passOk = timingSafeEqualString(passwordInput, envCred.password);
      if (!emailOk || !passOk) {
        this.recordFailedAttempt(clientKey, nowMs);
        return {
          ok: false,
          status: 401,
          error: 'Invalid teacher email or password.',
        };
      }

      this.clearRateLimit(clientKey);
      const teacher: TeacherIdentity = {
        email: envCred.email,
        name: envCred.name,
        role: 'teacher',
        authMethod: 'credentials',
      };
      const { token, expiresAt } = this.issueToken(teacher, nowMs);
      return { ok: true, token, expiresAt, teacher };
    }

    if (!this.claimedCredential) {
      return {
        ok: false,
        status: 409,
        error: 'Teacher account has not been set up yet. Complete first-time teacher setup first.',
      };
    }

    const emailOk = timingSafeEqualString(cleanEmail, this.claimedCredential.email);
    const passOk = verifyPasswordHash(
      passwordInput,
      this.claimedCredential.saltHex,
      this.claimedCredential.hashHex,
    );

    if (!emailOk || !passOk) {
      this.recordFailedAttempt(clientKey, nowMs);
      return {
        ok: false,
        status: 401,
        error: 'Invalid teacher email or password.',
      };
    }

    this.clearRateLimit(clientKey);
    const teacher: TeacherIdentity = {
      email: this.claimedCredential.email,
      name: this.claimedCredential.name,
      role: 'teacher',
      authMethod: 'credentials',
    };
    const { token, expiresAt } = this.issueToken(teacher, nowMs);
    return { ok: true, token, expiresAt, teacher };
  }

  public issueToken(
    teacher: TeacherIdentity,
    nowMs: number = Date.now(),
  ): { token: string; expiresAt: number } {
    const expiresAt = nowMs + SESSION_TTL_MS;
    const payload = {
      jti: crypto.randomBytes(16).toString('hex'),
      email: teacher.email,
      name: teacher.name,
      role: 'teacher' as const,
      authMethod: 'credentials' as const,
      iat: nowMs,
      exp: expiresAt,
    };
    const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const signature = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(encodedPayload)
      .digest('base64url');

    return {
      token: `${encodedPayload}.${signature}`,
      expiresAt,
    };
  }

  public verifyToken(
    token: string | null | undefined,
    nowMs: number = Date.now(),
  ): { valid: true; teacher: TeacherIdentity; jti: string } | { valid: false } {
    if (!token || typeof token !== 'string') return { valid: false };
    const parts = token.split('.');
    if (parts.length !== 2) return { valid: false };

    const [encodedPayload, providedSig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(encodedPayload)
      .digest('base64url');

    if (!timingSafeEqualString(providedSig, expectedSig)) {
      return { valid: false };
    }

    try {
      const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
        jti?: string;
        email?: string;
        name?: string;
        role?: string;
        authMethod?: string;
        exp?: number;
      };
      if (
        !parsed ||
        typeof parsed.jti !== 'string' ||
        typeof parsed.email !== 'string' ||
        typeof parsed.name !== 'string' ||
        parsed.role !== 'teacher' ||
        typeof parsed.exp !== 'number'
      ) {
        return { valid: false };
      }

      if (parsed.exp <= nowMs || this.revokedTokenIds.has(parsed.jti)) {
        return { valid: false };
      }

      return {
        valid: true,
        jti: parsed.jti,
        teacher: {
          email: parsed.email,
          name: parsed.name,
          role: 'teacher',
          authMethod: 'credentials',
        },
      };
    } catch {
      return { valid: false };
    }
  }

  public revokeToken(token: string | null | undefined): void {
    const check = this.verifyToken(token);
    if (check.valid) {
      this.revokedTokenIds.add(check.jti);
    }
  }

  public changePassword(
    token: string | null | undefined,
    currentPassword: unknown,
    newPassword: unknown,
    nowMs: number = Date.now(),
  ): { ok: true } | AuthErrorResult {
    const verified = this.verifyToken(token, nowMs);
    if (!verified.valid) {
      return { ok: false, status: 401, error: 'Please sign in as the teacher first.' };
    }

    if (this.getEnvCredentials()) {
      return {
        ok: false,
        status: 400,
        error: 'Teacher password is managed via server Secrets (TEACHER_PASSWORD). Update it in Settings → Secrets.',
      };
    }

    if (!this.claimedCredential) {
      return { ok: false, status: 409, error: 'No teacher credential found.' };
    }

    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      return { ok: false, status: 400, error: 'Current and new passwords are required.' };
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return { ok: false, status: 400, error: 'New password must be between 8 and 128 characters.' };
    }

    const currentValid = verifyPasswordHash(
      currentPassword,
      this.claimedCredential.saltHex,
      this.claimedCredential.hashHex,
    );
    if (!currentValid) {
      return { ok: false, status: 401, error: 'Current password is incorrect.' };
    }

    const { saltHex, hashHex } = hashPassword(newPassword);
    this.claimedCredential = {
      ...this.claimedCredential,
      saltHex,
      hashHex,
    };

    return { ok: true };
  }

  private checkRateLimit(clientKey: string, nowMs: number): { allowed: boolean } {
    const bucket = this.rateLimits.get(clientKey);
    if (!bucket || bucket.resetAt <= nowMs) {
      return { allowed: true };
    }
    return { allowed: bucket.attempts < RATE_LIMIT_MAX_ATTEMPTS };
  }

  private recordFailedAttempt(clientKey: string, nowMs: number): void {
    const existing = this.rateLimits.get(clientKey);
    if (!existing || existing.resetAt <= nowMs) {
      this.rateLimits.set(clientKey, {
        attempts: 1,
        resetAt: nowMs + RATE_LIMIT_WINDOW_MS,
      });
      return;
    }
    existing.attempts += 1;
  }

  private clearRateLimit(clientKey: string): void {
    this.rateLimits.delete(clientKey);
  }
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || typeof authHeader !== 'string') return null;
  const match = /^Bearer\s+([A-Za-z0-9\-_.]+)$/.exec(authHeader.trim());
  return match ? match[1] : null;
}

export function isAuthorizedTeacherEmail(
  email: string | null | undefined,
  allowedEmail: string = AUTHORIZED_TEACHER_GOOGLE_EMAIL,
): boolean {
  if (!email) return false;
  return normalizeEmail(email) === normalizeEmail(allowedEmail);
}

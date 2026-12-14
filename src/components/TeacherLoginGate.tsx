import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import {
  AuthStatus,
  CredentialTeacherSession,
  loginTeacherWithCredentials,
  setupTeacherCredentials,
} from '../services/authApi';

interface TeacherLoginGateProps {
  authStatus: AuthStatus | null;
  statusLoading: boolean;
  googleLoading: boolean;
  externalError: string | null;
  onCredentialAuthSuccess: (session: CredentialTeacherSession) => void;
  onGoogleSignIn: () => Promise<void>;
}

export const TeacherLoginGate: React.FC<TeacherLoginGateProps> = ({
  authStatus,
  statusLoading,
  googleLoading,
  externalError,
  onCredentialAuthSuccess,
  onGoogleSignIn,
}) => {
  const isFirstRunSetup = Boolean(authStatus && !authStatus.configured);

  const [teacherName, setTeacherName] = useState('Khalid Hasan');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const activeError = formError || externalError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFormError('Please enter your teacher email address.');
      return;
    }
    if (!password) {
      setFormError('Please enter your password.');
      return;
    }

    if (isFirstRunSetup) {
      if (password.length < 8) {
        setFormError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isFirstRunSetup) {
        const session = await setupTeacherCredentials({
          email: trimmedEmail,
          password,
          teacherName: teacherName.trim() || 'Class Teacher',
        });
        onCredentialAuthSuccess(session);
      } else {
        const session = await loginTeacherWithCredentials({
          email: trimmedEmail,
          password,
        });
        onCredentialAuthSuccess(session);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#111318] flex flex-col lg:flex-row">
      {/* Left Brand & Security Assurance Panel */}
      <div className="lg:w-[44%] xl:w-[42%] bg-[#111318] text-white px-6 py-8 sm:px-10 lg:px-12 lg:py-12 flex flex-col justify-between">
        <div>
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-white flex items-center justify-center shrink-0">
              <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5" aria-hidden="true">
                <path
                  d="M14 2.5C10.2 6.8 7 12.2 7 17.5C7 21.4 10.1 24.5 14 24.5C17.9 24.5 21 21.4 21 17.5C21 12.2 17.8 6.8 14 2.5Z"
                  fill="#111318"
                />
                <path
                  d="M14 10V21.5M14 14.5L10.5 18.5M14 16.5L17.5 19.5"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="font-display font-bold text-xl tracking-tight text-white">
              K1 Academy
            </span>
          </div>

          <div className="mt-10 lg:mt-16 max-w-md">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-white/75 mb-4">
              <ShieldCheck className="w-4 h-4 text-[#F1AEB8]" />
              <span>Authorized Faculty Portal</span>
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-[34px] leading-tight tracking-tight text-white">
              Teacher-only access to student records & daily attendance.
            </h1>

            <p className="mt-4 text-sm text-white/70 leading-relaxed">
              Sign in with your verified K1 Academy teacher credentials to manage your class roster,
              mark attendance, and generate reports automatically.
            </p>
          </div>
        </div>

        {/* Minimal Structured Highlights (No clutter) */}
        <div className="mt-8 lg:mt-0 pt-6 border-t border-white/10 space-y-2.5 text-xs text-white/75">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#F1AEB8] shrink-0" />
            <span>Server-verified teacher credentials with hashed passwords</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#E5D34B] shrink-0" />
            <span>Student self-registration & unauthorized accounts are blocked</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#6CE9A6] shrink-0" />
            <span>Optional Google Cloud sync locked to the authorized teacher</span>
          </div>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-8 lg:p-12">
        <div className="w-full max-w-[440px] bg-white border border-[#ECEEF2] rounded-3xl p-6 sm:p-8 shadow-xs">
          {statusLoading ? (
            <div className="py-12 space-y-4" aria-busy="true" aria-label="Checking portal status">
              <div className="h-7 w-48 bg-[#F4F5F7] rounded-lg animate-pulse" />
              <div className="h-4 w-64 bg-[#F4F5F7] rounded-lg animate-pulse" />
              <div className="h-11 w-full bg-[#F4F5F7] rounded-xl animate-pulse mt-6" />
              <div className="h-11 w-full bg-[#F4F5F7] rounded-xl animate-pulse" />
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#111318]">
                  {isFirstRunSetup ? 'Set Up Teacher Credentials' : 'Teacher Sign In'}
                </h2>
                <p className="text-xs sm:text-[13px] text-[#667085] mt-1 leading-relaxed">
                  {isFirstRunSetup
                    ? 'First-time setup: create your private teacher email and password to lock K1 Academy. Once saved, only these credentials can enter.'
                    : 'Enter your K1 Academy teacher email and password to open the classroom workspace.'}
                </p>
              </div>

              {activeError && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-[#FCEBEC] border border-[#F9C6C2] text-xs text-[#912018]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D92D20]" />
                  <span>{activeError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {isFirstRunSetup && (
                  <div>
                    <label
                      htmlFor="auth-teacher-name"
                      className="block text-xs font-medium text-[#344054] mb-1.5"
                    >
                      Teacher Full Name
                    </label>
                    <div className="relative">
                      <UserRound className="w-4 h-4 text-[#8A909E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-teacher-name"
                        type="text"
                        autoComplete="name"
                        value={teacherName}
                        onChange={(e) => setTeacherName(e.target.value)}
                        placeholder="e.g. Khalid Hasan"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318] focus:ring-2 focus:ring-[#111318]/10"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-[#344054] mb-1.5"
                  >
                    Teacher Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8A909E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="username"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="teacher@k1academy.edu"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318] focus:ring-2 focus:ring-[#111318]/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-[#344054] mb-1.5"
                  >
                    {isFirstRunSetup ? 'Create Password (min. 8 characters)' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8A909E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isFirstRunSetup ? 'new-password' : 'current-password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318] focus:ring-2 focus:ring-[#111318]/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8A909E] hover:text-[#111318]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {isFirstRunSetup && (
                  <div>
                    <label
                      htmlFor="auth-confirm-password"
                      className="block text-xs font-medium text-[#344054] mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8A909E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318] focus:ring-2 focus:ring-[#111318]/10"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#111318] hover:bg-[#242834] disabled:opacity-50 text-white text-sm font-medium transition-colors"
                >
                  <span>
                    {submitting
                      ? isFirstRunSetup
                        ? 'Locking Teacher Portal...'
                        : 'Verifying Credentials...'
                      : isFirstRunSetup
                        ? 'Create Teacher Account & Enter'
                        : 'Sign In to K1 Academy'}
                  </span>
                  {!submitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#ECEEF2]" />
                <span className="text-[11px] font-medium text-[#98A2B3] uppercase tracking-wider">
                  or
                </span>
                <div className="h-px flex-1 bg-[#ECEEF2]" />
              </div>

              <button
                type="button"
                disabled={googleLoading}
                onClick={() => {
                  setFormError(null);
                  void onGoogleSignIn();
                }}
                className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-full border border-[#E4E7EC] hover:bg-[#F8F9FB] disabled:opacity-50 text-[#111318] text-[13px] font-medium transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span>
                  {googleLoading
                    ? 'Verifying Google Teacher Account...'
                    : 'Sign in with Authorized Teacher Google'}
                </span>
              </button>

              <p className="mt-5 text-center text-[11.5px] text-[#8A909E] leading-relaxed">
                Restricted portal for K1 Academy faculty only. Public and student registration is
                disabled.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

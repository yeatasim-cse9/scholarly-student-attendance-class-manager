import React, { useEffect, useState } from 'react';
import { Check, Cloud, Download, KeyRound, LogIn, LogOut, RotateCcw, UploadCloud } from 'lucide-react';
import { LanguageCode, TeacherProfile } from '../types/scholarly';

interface SettingsViewProps {
  profile: TeacherProfile;
  isSignedIn: boolean;
  userEmail?: string | null;
  credentialToken?: string | null;
  credentialsManagedByEnv?: boolean;
  cloudSyncing: boolean;
  onSaveProfile: (next: Omit<TeacherProfile, 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void> | void;
  onChangePassword?: (currentPassword: string, newPassword: string) => Promise<void>;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncLocalToCloud: () => Promise<void>;
  onExportJsonBackup: () => void;
  onResetSampleData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  isSignedIn,
  userEmail,
  credentialToken,
  credentialsManagedByEnv,
  cloudSyncing,
  onSaveProfile,
  onChangePassword,
  onSignIn,
  onSignOut,
  onSyncLocalToCloud,
  onExportJsonBackup,
  onResetSampleData,
}) => {
  const [teacherName, setTeacherName] = useState(profile.teacherName);
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [schoolName, setSchoolName] = useState(profile.schoolName);
  const [className, setClassName] = useState(profile.className);
  const [section, setSection] = useState(profile.section);
  const [academicYear, setAcademicYear] = useState(profile.academicYear);
  const [lowThreshold, setLowThreshold] = useState(profile.lowAttendanceThreshold);
  const [language, setLanguage] = useState<LanguageCode>(profile.language);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onChangePassword) return;
    setPasswordStatus(null);
    if (newPassword.length < 8) {
      setPasswordStatus({ type: 'err', msg: 'New password must be at least 8 characters.' });
      return;
    }
    setUpdatingPassword(true);
    try {
      await onChangePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPasswordStatus({ type: 'ok', msg: 'Teacher password updated.' });
    } catch (err) {
      setPasswordStatus({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Failed to update password.',
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  useEffect(() => {
    setTeacherName(profile.teacherName);
    setRoleTitle(profile.roleTitle);
    setSchoolName(profile.schoolName);
    setClassName(profile.className);
    setSection(profile.section);
    setAcademicYear(profile.academicYear);
    setLowThreshold(profile.lowAttendanceThreshold);
    setLanguage(profile.language);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveProfile({
      teacherName: teacherName.trim() || 'Teacher',
      roleTitle: roleTitle.trim() || 'Class Teacher',
      schoolName: schoolName.trim() || 'K1 Academy',
      className: className.trim() || 'Grade 10',
      section: section.trim(),
      academicYear: academicYear.trim() || '2026',
      lowAttendanceThreshold: lowThreshold,
      language,
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Class & Profile Configuration */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#ECEEF2] rounded-2xl p-6 space-y-5"
      >
        <div>
          <h2 className="font-display font-bold text-base text-[#111318]">
            Class & Teacher Details
          </h2>
          <p className="text-xs text-[#8A909E] mt-0.5">
            Automatically included on generated reports, headers, and parent alert drafts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-tname" className="block text-xs font-medium text-[#344054] mb-1.5">
              Teacher Name
            </label>
            <input
              id="set-tname"
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
            />
          </div>

          <div>
            <label htmlFor="set-role" className="block text-xs font-medium text-[#344054] mb-1.5">
              Role Title
            </label>
            <input
              id="set-role"
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-school" className="block text-xs font-medium text-[#344054] mb-1.5">
              School / Institution Name
            </label>
            <input
              id="set-school"
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
            />
          </div>

          <div>
            <label htmlFor="set-class" className="block text-xs font-medium text-[#344054] mb-1.5">
              Default Class / Grade
            </label>
            <input
              id="set-class"
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="set-sec" className="block text-xs font-medium text-[#344054] mb-1.5">
                Section
              </label>
              <input
                id="set-sec"
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
              />
            </div>

            <div>
              <label htmlFor="set-year" className="block text-xs font-medium text-[#344054] mb-1.5">
                Session Year
              </label>
              <input
                id="set-year"
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] font-mono text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
              />
            </div>
          </div>
        </div>

        {/* Auto-Alert Threshold & Language */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#F0F1F5]">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="set-threshold" className="text-xs font-medium text-[#344054]">
                Low-Attendance Alert Threshold
              </label>
              <span className="font-mono text-xs font-semibold text-[#111318] tabular-nums">
                {lowThreshold}%
              </span>
            </div>
            <input
              id="set-threshold"
              type="range"
              min={50}
              max={95}
              step={5}
              value={lowThreshold}
              onChange={(e) => setLowThreshold(Number(e.target.value))}
              className="w-full accent-[#111318]"
            />
            <p className="text-[11.5px] text-[#8A909E] mt-1">
              Students below {lowThreshold}% automatically appear in follow-up alerts.
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#344054] mb-1.5">
              Interface Language
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-[#F6F7F9] rounded-xl">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  language === 'en'
                    ? 'bg-white text-[#111318] shadow-xs'
                    : 'text-[#667085] hover:text-[#111318]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('bn')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  language === 'bn'
                    ? 'bg-white text-[#111318] shadow-xs'
                    : 'text-[#667085] hover:text-[#111318]'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#F0F1F5]">
          {savedFeedback && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#067647]">
              <Check className="w-3.5 h-3.5" />
              Settings saved
            </span>
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-[#111318] hover:bg-[#242834] text-white text-xs font-medium transition-colors"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Cloud Sync & Data Management */}
      <div className="bg-white border border-[#ECEEF2] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-base text-[#111318]">
              Cloud Sync & Data Backup
            </h2>
            <p className="text-xs text-[#8A909E] mt-0.5">
              {isSignedIn
                ? `Signed in as ${userEmail}. All student & attendance changes save securely to Cloud Firestore.`
                : 'Currently saving locally in this browser. Sign in with Google to sync across devices.'}
            </p>
          </div>

          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E4E7EC] hover:bg-[#F8F9FB] text-xs font-medium text-[#344054]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] hover:bg-[#242834] text-white text-xs font-medium"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in with Google</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#F0F1F5]">
          {isSignedIn && (
            <button
              type="button"
              disabled={cloudSyncing}
              onClick={onSyncLocalToCloud}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F6F7F9] hover:bg-[#ECEEF2] text-xs font-medium text-[#111318] disabled:opacity-50"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>{cloudSyncing ? 'Syncing...' : 'Push Current Roster to Cloud'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExportJsonBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4E7EC] hover:bg-[#F8F9FB] text-xs font-medium text-[#344054]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON Backup</span>
          </button>

          {!isSignedIn && (
            <button
              type="button"
              onClick={onResetSampleData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4E7EC] hover:bg-[#F8F9FB] text-xs font-medium text-[#667085]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Sample Data</span>
            </button>
          )}
        </div>

        {isSignedIn && (
          <div className="flex items-center gap-2 text-xs text-[#067647]">
            <Cloud className="w-4 h-4" />
            <span>Cloud database connected and protected by teacher-only security rules.</span>
          </div>
        )}
      </div>

      {/* Teacher Credentials Security Card */}
      {credentialToken && (
        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-4 h-4 text-[#111318]" />
            <div>
              <h2 className="font-display font-bold text-base text-[#111318]">
                Teacher Login Security
              </h2>
              <p className="text-xs text-[#8A909E]">
                {credentialsManagedByEnv
                  ? 'Teacher credentials are locked via server environment secrets (TEACHER_EMAIL & TEACHER_PASSWORD).'
                  : 'Update your K1 Academy teacher sign-in password below.'}
              </p>
            </div>
          </div>

          {!credentialsManagedByEnv && (
            <form onSubmit={handlePasswordSubmit} className="space-y-3 pt-2 border-t border-[#F0F1F5]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cur-pass" className="block text-xs font-medium text-[#344054] mb-1.5">
                    Current Password
                  </label>
                  <input
                    id="cur-pass"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
                  />
                </div>
                <div>
                  <label htmlFor="new-pass" className="block text-xs font-medium text-[#344054] mb-1.5">
                    New Password (min. 8 chars)
                  </label>
                  <input
                    id="new-pass"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {passwordStatus ? (
                  <span
                    className={`text-xs font-medium ${
                      passwordStatus.type === 'ok' ? 'text-[#067647]' : 'text-[#D92D20]'
                    }`}
                  >
                    {passwordStatus.msg}
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="px-4 py-2 rounded-full bg-[#111318] hover:bg-[#242834] disabled:opacity-50 text-white text-xs font-medium transition-colors"
                >
                  {updatingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

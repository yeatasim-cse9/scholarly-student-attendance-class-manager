import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  CalendarCheck2,
  Cloud,
  FileText,
  LayoutGrid,
  Plus,
  UploadCloud,
  UserRound,
  X,
} from 'lucide-react';
import {
  Announcement,
  AnnouncementCategory,
  AttendanceRecord,
  AttendanceStatus,
  Holiday,
  NavTab,
  Student,
  StudentInput,
  TeacherProfile,
} from './types/scholarly';
import {
  addDaysIso,
  applyBulkAttendanceRecords,
  formatShortDate,
  generateAttendanceCsv,
  generateAutoNotices,
  getAnchorForMonth,
  getTodayIso,
  getWeekDays,
  sortStudents,
} from './utils/attendanceEngine';
import { buildSeedData, DEFAULT_TEACHER_PROFILE, SEED_ANCHOR_DATE } from './data/seedData';
import {
  auth,
  signInWithGooglePopup,
  signOutTeacher,
  testConnection,
} from './lib/firebase';
import {
  createAnnouncementCloud,
  createStudentCloud,
  deleteAnnouncementCloud,
  deleteAttendanceCloud,
  deleteHolidayCloud,
  deleteStudentCloud,
  loadTeacherWorkspace,
  makeAttendanceDocId,
  makeHolidayDocId,
  makeSafeId,
  saveTeacherProfileCloud,
  syncLocalWorkspaceToCloud,
  toggleAnnouncementPinCloud,
  updateStudentCloud,
  upsertAttendanceCloud,
  upsertHolidayCloud,
} from './services/firestoreService';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { AttendanceView } from './components/AttendanceView';
import { StudentsView } from './components/StudentsView';
import { DashboardView } from './components/DashboardView';
import { ReportView } from './components/ReportView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { HelpCenterView } from './components/HelpCenterView';
import { SettingsView } from './components/SettingsView';
import { StudentModal } from './components/StudentModal';
import { StudentDetailDrawer } from './components/StudentDetailDrawer';
import { TeacherLoginGate } from './components/TeacherLoginGate';
import {
  AuthStatus,
  changeTeacherPassword,
  CredentialTeacherSession,
  fetchAuthStatus,
  logoutTeacherSession,
} from './services/authApi';

const DEFAULT_AUTHORIZED_TEACHER_EMAIL = 'yeatasimshahin052@gmail.com';

const LOCAL_STORAGE_KEY = 'scholarly_workspace_v1';

interface LocalWorkspaceSnapshot {
  profile: TeacherProfile;
  students: Student[];
  records: AttendanceRecord[];
  holidays: Holiday[];
  announcements: Announcement[];
}

function loadLocalWorkspace(): LocalWorkspaceSnapshot {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalWorkspaceSnapshot>;
      if (parsed && parsed.profile && Array.isArray(parsed.students)) {
        const mergedProfile = { ...DEFAULT_TEACHER_PROFILE, ...parsed.profile };
        if (
          mergedProfile.schoolName === 'Scholarly High Academy' ||
          mergedProfile.schoolName === 'Scholarly Academy'
        ) {
          mergedProfile.schoolName = 'K1 Academy';
        }
        if (mergedProfile.teacherName === 'Mithun Ray') {
          mergedProfile.teacherName = 'Khalid Hasan';
        }
        const migratedStudents = parsed.students.map((st) =>
          st.email && st.email.endsWith('@scholarly.edu')
            ? { ...st, email: st.email.replace(/@scholarly\.edu$/, '@k1academy.edu') }
            : st,
        );
        return {
          profile: mergedProfile,
          students: migratedStudents,
          records: Array.isArray(parsed.records) ? parsed.records : [],
          holidays: Array.isArray(parsed.holidays) ? parsed.holidays : [],
          announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
        };
      }
    }
  } catch {
    // fallback to seed
  }
  return buildSeedData('local_preview');
}

export default function App() {
  const initialLocal = useMemo(() => loadLocalWorkspace(), []);

  const [activeTab, setActiveTab] = useState<NavTab>('attendance');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [weekAnchorIso, setWeekAnchorIso] = useState<string>(SEED_ANCHOR_DATE);

  // Teacher-Only Auth & Cloud State (Bearer token lives strictly in React memory)
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [credentialSession, setCredentialSession] = useState<CredentialTeacherSession | null>(null);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authGateError, setAuthGateError] = useState<string | null>(null);
  const [googleAuthLoading, setGoogleAuthLoading] = useState(false);
  const [profileExistsInCloud, setProfileExistsInCloud] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [showCloudImportPrompt, setShowCloudImportPrompt] = useState(false);

  // Core Workspace Data
  const [profile, setProfile] = useState<TeacherProfile>(initialLocal.profile);
  const [students, setStudents] = useState<Student[]>(initialLocal.students);
  const [records, setRecords] = useState<AttendanceRecord[]>(initialLocal.records);
  const [holidays, setHolidays] = useState<Holiday[]>(initialLocal.holidays);
  const [announcements, setAnnouncements] = useState<Announcement[]>(
    initialLocal.announcements,
  );

  // Modals & Drawers
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [inspectedStudentId, setInspectedStudentId] = useState<string | null>(null);
  const [composeAnnouncementOpen, setComposeAnnouncementOpen] = useState(false);

  // Subtle Toast Message
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Fetch server-side teacher auth configuration status
  const refreshAuthStatus = useCallback(async () => {
    setAuthStatusLoading(true);
    try {
      const status = await fetchAuthStatus();
      setAuthStatus(status);
    } catch {
      setAuthStatus({
        configured: false,
        viaEnv: false,
        teacherNameHint: null,
        authorizedGoogleEmail: DEFAULT_AUTHORIZED_TEACHER_EMAIL,
      });
    } finally {
      setAuthStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuthStatus();
  }, [refreshAuthStatus]);

  // Startup Firestore connectivity test
  useEffect(() => {
    void testConnection();
  }, []);

  // Persist to localStorage whenever authenticated via credentials (non-cloud mode)
  useEffect(() => {
    if (authUser || !credentialSession) return;
    try {
      const payload: LocalWorkspaceSnapshot = {
        profile,
        students,
        records,
        holidays,
        announcements,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota failures
    }
  }, [authUser, credentialSession, profile, students, records, holidays, announcements]);

  // Subscribe to Firebase Authentication state (strictly restricted to authorized teacher)
  useEffect(() => {
    const allowedEmail = (
      authStatus?.authorizedGoogleEmail || DEFAULT_AUTHORIZED_TEACHER_EMAIL
    ).toLowerCase();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAuthUser(null);
        setFirebaseAuthReady(true);
        const localData = loadLocalWorkspace();
        setProfile(localData.profile);
        setStudents(localData.students);
        setRecords(localData.records);
        setHolidays(localData.holidays);
        setAnnouncements(localData.announcements);
        setProfileExistsInCloud(false);
        setShowCloudImportPrompt(false);
        return;
      }

      const signedEmail = (user.email || '').trim().toLowerCase();
      if (!user.emailVerified || signedEmail !== allowedEmail) {
        await signOutTeacher();
        setAuthUser(null);
        setFirebaseAuthReady(true);
        setAuthGateError(
          'Access denied. Only the authorized K1 Academy teacher account can access this portal.',
        );
        return;
      }

      setAuthGateError(null);
      setAuthUser(user);
      setFirebaseAuthReady(true);
      setCloudLoading(true);
      try {
        const workspace = await loadTeacherWorkspace(user.uid);
        if (workspace.profile) {
          setProfile(workspace.profile);
          setProfileExistsInCloud(true);
        } else {
          setProfile({
            ...DEFAULT_TEACHER_PROFILE,
            ownerId: user.uid,
            teacherName: user.displayName || DEFAULT_TEACHER_PROFILE.teacherName,
          });
          setProfileExistsInCloud(false);
        }
        setStudents(workspace.students);
        setRecords(workspace.records);
        setHolidays(workspace.holidays);
        setAnnouncements(workspace.announcements);
        setShowCloudImportPrompt(workspace.students.length === 0);
      } catch (err) {
        console.error(err);
        showToast('Could not load cloud data. Check connection or permissions.');
      } finally {
        setCloudLoading(false);
      }
    });

    return unsubscribe;
  }, [authStatus?.authorizedGoogleEmail, showToast]);

  const weekDays = useMemo(() => getWeekDays(weekAnchorIso), [weekAnchorIso]);

  // Global search filter applied cleanly to students
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.roll.toLowerCase().includes(q) ||
        s.guardianName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q),
    );
  }, [students, searchQuery]);

  // Auto-generated smart notices (computed continuously from real attendance + holidays)
  const autoNotices = useMemo(
    () => generateAutoNotices(students, records, holidays, profile, weekDays),
    [students, records, holidays, profile, weekDays],
  );

  const inspectedStudent = useMemo(
    () => students.find((s) => s.id === inspectedStudentId) || null,
    [students, inspectedStudentId],
  );

  // =========================================================================
  // Auth & Cloud Sync Handlers
  // =========================================================================

  const handleCredentialAuthSuccess = (session: CredentialTeacherSession) => {
    setAuthGateError(null);
    setCredentialSession(session);
    setAuthStatus((prev) => ({
      configured: true,
      viaEnv: prev?.viaEnv ?? false,
      teacherNameHint: session.teacher.name,
      authorizedGoogleEmail: prev?.authorizedGoogleEmail ?? DEFAULT_AUTHORIZED_TEACHER_EMAIL,
    }));
    setProfile((prev) => ({
      ...prev,
      teacherName: session.teacher.name || prev.teacherName,
    }));
    showToast(`Welcome, ${session.teacher.name}`);
  };

  const handleSignIn = async () => {
    setAuthGateError(null);
    setGoogleAuthLoading(true);
    try {
      await signInWithGooglePopup();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        const friendly = 'Sign in cancelled or blocked by browser popup settings.';
        setAuthGateError(friendly);
        showToast(friendly);
      }
    } finally {
      setGoogleAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    const activeToken = credentialSession?.token;
    setCredentialSession(null);
    if (activeToken) {
      await logoutTeacherSession(activeToken);
    }
    if (authUser) {
      try {
        await signOutTeacher();
      } catch {
        showToast('Unable to sign out of Google right now.');
      }
    }
    setMobileMenuOpen(false);
    await refreshAuthStatus();
    showToast('Signed out of K1 Academy');
  };

  const handleChangeTeacherPassword = async (currentPassword: string, newPassword: string) => {
    if (!credentialSession?.token) {
      throw new Error('Sign in with teacher credentials first.');
    }
    await changeTeacherPassword(credentialSession.token, { currentPassword, newPassword });
    showToast('Teacher password updated');
  };

  const handleSyncSampleOrLocalToCloud = async () => {
    if (!authUser) return;
    setCloudSyncing(true);
    try {
      const localData = loadLocalWorkspace();
      const targetStudents = students.length > 0 ? students : localData.students;
      const targetRecords = records.length > 0 ? records : localData.records;
      const targetHolidays = holidays.length > 0 ? holidays : localData.holidays;
      const targetAnnouncements =
        announcements.length > 0 ? announcements : localData.announcements;

      const syncedProfile: TeacherProfile = {
        ...profile,
        ownerId: authUser.uid,
      };

      await syncLocalWorkspaceToCloud(
        authUser.uid,
        syncedProfile,
        targetStudents,
        targetRecords,
        targetHolidays,
        targetAnnouncements,
      );

      setProfile(syncedProfile);
      setProfileExistsInCloud(true);
      setStudents(targetStudents.map((s) => ({ ...s, ownerId: authUser.uid })));
      setRecords(
        targetRecords.map((r) => ({
          ...r,
          id: makeAttendanceDocId(authUser.uid, r.date, r.studentId),
          ownerId: authUser.uid,
        })),
      );
      setHolidays(
        targetHolidays.map((h) => ({
          ...h,
          id: makeHolidayDocId(authUser.uid, h.date),
          ownerId: authUser.uid,
        })),
      );
      setAnnouncements(targetAnnouncements.map((a) => ({ ...a, ownerId: authUser.uid })));
      setShowCloudImportPrompt(false);
      showToast('Workspace synced to Cloud Firestore');
    } catch {
      showToast('Sync failed. Please try again.');
    } finally {
      setCloudSyncing(false);
    }
  };

  // =========================================================================
  // Student CRUD Handlers
  // =========================================================================

  const handleSaveStudent = async (input: StudentInput, editingId?: string) => {
    const ownerId = authUser?.uid || 'local_preview';

    if (editingId) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? { ...s, ...input, avatarColor: input.avatarColor || s.avatarColor }
            : s,
        ),
      );
      if (authUser) {
        await updateStudentCloud(editingId, input);
      }
      showToast(`Updated ${input.name}`);
      return;
    }

    const newId = makeSafeId('stu');
    const newStudent: Student = {
      id: newId,
      ownerId,
      ...input,
      avatarColor: input.avatarColor || 'sky',
    };

    setStudents((prev) => [...prev, newStudent]);
    setShowCloudImportPrompt(false);

    if (authUser) {
      await createStudentCloud(authUser.uid, newId, input);
    }
    showToast(`Added ${input.name} (Roll ${input.roll})`);
  };

  const handleDeleteStudent = async (student: Student) => {
    const relatedIds = records
      .filter((r) => r.studentId === student.id)
      .map((r) => r.id);

    setStudents((prev) => prev.filter((s) => s.id !== student.id));
    setRecords((prev) => prev.filter((r) => r.studentId !== student.id));
    if (inspectedStudentId === student.id) {
      setInspectedStudentId(null);
    }

    if (authUser) {
      await deleteStudentCloud(student.id, relatedIds);
    }
    showToast(`Removed ${student.name}`);
  };

  const handleBulkDeleteStudents = async (targetStudents: Student[]) => {
    if (targetStudents.length === 0) return;
    const idSet = new Set(targetStudents.map((s) => s.id));
    const relatedByStudent = new Map<string, string[]>();
    for (const r of records) {
      if (idSet.has(r.studentId)) {
        const list = relatedByStudent.get(r.studentId) || [];
        list.push(r.id);
        relatedByStudent.set(r.studentId, list);
      }
    }

    setStudents((prev) => prev.filter((s) => !idSet.has(s.id)));
    setRecords((prev) => prev.filter((r) => !idSet.has(r.studentId)));
    if (inspectedStudentId && idSet.has(inspectedStudentId)) {
      setInspectedStudentId(null);
    }

    if (authUser) {
      await Promise.all(
        targetStudents.map((st) =>
          deleteStudentCloud(st.id, relatedByStudent.get(st.id) || []),
        ),
      );
    }
    showToast(`Removed ${targetStudents.length} student${targetStudents.length === 1 ? '' : 's'}`);
  };

  const handleExportSelectedStudentsCsv = (targetStudents: Student[]) => {
    if (targetStudents.length === 0) return;
    const csv = generateAttendanceCsv(
      sortStudents(targetStudents, 'roll', 'asc'),
      records,
      holidays,
      profile.lowAttendanceThreshold,
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `k1-academy-selected-${targetStudents.length}-students-${getTodayIso()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported CSV for ${targetStudents.length} selected student${targetStudents.length === 1 ? '' : 's'}`);
  };

  // =========================================================================
  // Attendance & Holiday Handlers
  // =========================================================================

  const handleSetAttendance = async (
    studentId: string,
    date: string,
    status: AttendanceStatus,
    reason: string,
  ) => {
    const ownerId = authUser?.uid || 'local_preview';
    const docId = makeAttendanceDocId(ownerId, date, studentId);
    const existing = records.find((r) => r.studentId === studentId && r.date === date);

    const updatedRec: AttendanceRecord = {
      id: existing?.id || docId,
      ownerId,
      studentId,
      date,
      status,
      reason,
    };

    setRecords((prev) => {
      const filtered = prev.filter((r) => !(r.studentId === studentId && r.date === date));
      return [...filtered, updatedRec];
    });

    if (authUser) {
      await upsertAttendanceCloud(
        authUser.uid,
        studentId,
        date,
        status,
        reason,
        Boolean(existing),
      );
    }
  };

  const handleClearAttendance = async (studentId: string, date: string) => {
    const existing = records.find((r) => r.studentId === studentId && r.date === date);
    if (!existing) return;

    setRecords((prev) =>
      prev.filter((r) => !(r.studentId === studentId && r.date === date)),
    );

    if (authUser) {
      await deleteAttendanceCloud(existing.id);
    }
  };

  const handleBulkMarkDay = async (date: string, status: AttendanceStatus) => {
    const ownerId = authUser?.uid || 'local_preview';
    const existingMap = new Map(
      records.filter((r) => r.date === date).map((r) => [r.studentId, r]),
    );

    const nextForDay: AttendanceRecord[] = filteredStudents.map((st) => ({
      id: existingMap.get(st.id)?.id || makeAttendanceDocId(ownerId, date, st.id),
      ownerId,
      studentId: st.id,
      date,
      status,
      reason: '',
    }));

    const affectedStudentIds = new Set(filteredStudents.map((s) => s.id));
    setRecords((prev) => [
      ...prev.filter((r) => !(r.date === date && affectedStudentIds.has(r.studentId))),
      ...nextForDay,
    ]);

    if (authUser) {
      await Promise.all(
        filteredStudents.map((st) =>
          upsertAttendanceCloud(
            authUser.uid,
            st.id,
            date,
            status,
            '',
            existingMap.has(st.id),
          ),
        ),
      );
    }
    showToast(`Marked ${filteredStudents.length} students On time`);
  };

  const handleClearDay = async (date: string) => {
    const toDelete = records.filter((r) => r.date === date);
    setRecords((prev) => prev.filter((r) => r.date !== date));

    if (authUser) {
      await Promise.all(toDelete.map((r) => deleteAttendanceCloud(r.id)));
    }
    showToast(`Cleared marks for ${formatShortDate(date)}`);
  };

  const handleClearSelectedStudentsWeek = async (
    studentIds: string[],
    dates: string[],
  ) => {
    const idSet = new Set(studentIds);
    const dateSet = new Set(dates);
    const toDelete = records.filter(
      (r) => idSet.has(r.studentId) && dateSet.has(r.date),
    );
    setRecords((prev) =>
      prev.filter((r) => !(idSet.has(r.studentId) && dateSet.has(r.date))),
    );

    if (authUser) {
      await Promise.all(toDelete.map((r) => deleteAttendanceCloud(r.id)));
    }
    showToast(`Cleared attendance for ${studentIds.length} student${studentIds.length === 1 ? '' : 's'}`);
  };

  const handleBulkSetSelectedAttendance = async (
    studentIds: string[],
    dates: string[],
    status: AttendanceStatus,
    reason: string,
  ) => {
    const ownerId = authUser?.uid || 'local_preview';
    const result = applyBulkAttendanceRecords(
      records,
      studentIds,
      dates,
      holidays,
      status,
      reason,
      ownerId,
      makeAttendanceDocId,
    );

    if (result.updatedCount === 0) {
      showToast('Selected date is a holiday — no working days updated');
      return;
    }

    setRecords(result.nextRecords);

    if (authUser) {
      const cleanReason = status === 'on_time' ? '' : reason.trim();
      await Promise.all(
        result.upsertItems.map((item) =>
          upsertAttendanceCloud(
            authUser.uid,
            item.studentId,
            item.date,
            status,
            cleanReason,
            item.existed,
          ),
        ),
      );
    }

    const statusLabel =
      status === 'on_time' ? 'On time' : status === 'late' ? 'Late' : 'Absent';
    const daySummary =
      result.affectedDates.length === 1
        ? formatShortDate(result.affectedDates[0])
        : `${result.affectedDates.length} working days`;
    showToast(
      `Marked ${studentIds.length} student${studentIds.length === 1 ? '' : 's'} ${statusLabel} (${daySummary})`,
    );
  };

  const handleSetHoliday = async (date: string, title: string) => {
    const ownerId = authUser?.uid || 'local_preview';
    const existing = holidays.find((h) => h.date === date);
    const holidayId = existing?.id || makeHolidayDocId(ownerId, date);

    const nextHoliday: Holiday = {
      id: holidayId,
      ownerId,
      date,
      title,
    };

    setHolidays((prev) => [...prev.filter((h) => h.date !== date), nextHoliday]);

    if (authUser) {
      await upsertHolidayCloud(authUser.uid, date, title, Boolean(existing));
    }
    showToast(`Holiday set: ${title}`);
  };

  const handleRemoveHoliday = async (date: string) => {
    const existing = holidays.find((h) => h.date === date);
    if (!existing) return;

    setHolidays((prev) => prev.filter((h) => h.date !== date));

    if (authUser) {
      await deleteHolidayCloud(existing.id);
    }
    showToast('Holiday removed');
  };

  // =========================================================================
  // Announcement & Settings Handlers
  // =========================================================================

  const handleCreateAnnouncement = async (payload: {
    title: string;
    message: string;
    category: AnnouncementCategory;
    pinned: boolean;
  }) => {
    const ownerId = authUser?.uid || 'local_preview';
    const newId = makeSafeId('ann');
    const nextAnn: Announcement = {
      id: newId,
      ownerId,
      ...payload,
      createdDateLabel: formatShortDate(getTodayIso()),
    };

    setAnnouncements((prev) => [nextAnn, ...prev]);

    if (authUser) {
      await createAnnouncementCloud(authUser.uid, newId, payload);
    }
    showToast('Announcement published');
  };

  const handleTogglePin = async (ann: Announcement) => {
    const nextPinned = !ann.pinned;
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === ann.id ? { ...a, pinned: nextPinned } : a)),
    );
    if (authUser) {
      await toggleAnnouncementPinCloud(ann.id, nextPinned);
    }
  };

  const handleDeleteAnnouncement = async (ann: Announcement) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== ann.id));
    if (authUser) {
      await deleteAnnouncementCloud(ann.id);
    }
    showToast('Announcement deleted');
  };

  const handleSaveProfile = async (
    next: Omit<TeacherProfile, 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => {
    const ownerId = authUser?.uid || 'local_preview';
    setProfile({ ...next, ownerId });

    if (authUser) {
      await saveTeacherProfileCloud(authUser.uid, next, profileExistsInCloud);
      setProfileExistsInCloud(true);
    }
    showToast('Preferences saved');
  };

  const handleExportJsonBackup = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      profile,
      students,
      records,
      holidays,
      announcements,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `k1-academy-backup-${getTodayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded');
  };

  const handleResetSampleData = () => {
    const fresh = buildSeedData('local_preview');
    setProfile(fresh.profile);
    setStudents(fresh.students);
    setRecords(fresh.records);
    setHolidays(fresh.holidays);
    setAnnouncements(fresh.announcements);
    setWeekAnchorIso(SEED_ANCHOR_DATE);
    showToast('Sample classroom data restored');
  };

  const handleQuickReportAction = () => {
    setActiveTab('report');
    if (students.length > 0) {
      const csv = generateAttendanceCsv(
        sortStudents(students, 'roll', 'asc'),
        records,
        holidays,
        profile.lowAttendanceThreshold,
      );
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `k1-academy-attendance-${getTodayIso()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Attendance CSV report downloaded');
    }
  };

  const handleQuickAnnouncementAction = () => {
    setActiveTab('announcements');
    setComposeAnnouncementOpen(true);
  };

  const alertCount = autoNotices.filter(
    (n) => n.severity === 'critical' || n.severity === 'warning',
  ).length;

  const isTeacherAuthenticated = Boolean(credentialSession || authUser);

  if (!firebaseAuthReady || !isTeacherAuthenticated) {
    return (
      <TeacherLoginGate
        authStatus={authStatus}
        statusLoading={authStatusLoading || !firebaseAuthReady}
        googleLoading={googleAuthLoading}
        externalError={authGateError}
        onCredentialAuthSuccess={handleCredentialAuthSuccess}
        onGoogleSignIn={handleSignIn}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#111318] flex">
      {/* Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAddStudent={() => {
          setEditingStudent(null);
          setStudentModalOpen(true);
        }}
        onQuickReportAction={handleQuickReportAction}
        onQuickAnnouncementAction={handleQuickAnnouncementAction}
        onAuthAction={handleSignOut}
        isSignedIn={true}
        recentStudents={students}
        alertCount={alertCount}
        language={profile.language}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen bg-white">
        <TopHeader
          activeTab={activeTab}
          profile={profile}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          autoNotices={autoNotices}
          isSignedIn={Boolean(authUser)}
          userPhotoUrl={authUser?.photoURL}
          userEmail={authUser?.email || credentialSession?.teacher.email}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveTab}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        <main className="flex-1 px-3.5 sm:px-6 lg:px-8 pt-3.5 pb-24 lg:py-5 max-w-[1600px] w-full mx-auto bg-[#F8F9FB] md:bg-white">
          {/* Cloud Empty Workspace Helper Banner (explicit user choice, never auto-seeded silently) */}
          {authUser && showCloudImportPrompt && !cloudLoading && (
            <div className="mb-5 px-4 py-3.5 rounded-2xl bg-[#F8F9FB] border border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex items-center gap-3 min-w-0">
                <Cloud className="w-5 h-5 text-[#111318] shrink-0" />
                <div className="text-xs text-[#344054]">
                  <span className="font-semibold text-[#111318]">
                    Your cloud workspace is ready.
                  </span>{' '}
                  Add your own students now, or import your local roster to Cloud Firestore.
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={cloudSyncing}
                  onClick={handleSyncSampleOrLocalToCloud}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111318] text-white text-xs font-medium hover:bg-[#242834] disabled:opacity-50"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>{cloudSyncing ? 'Syncing...' : 'Sync Local Roster to Cloud'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCloudImportPrompt(false)}
                  aria-label="Dismiss cloud prompt"
                  className="p-1.5 rounded-lg text-[#667085] hover:bg-[#ECEEF2]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {cloudLoading ? (
            <div className="space-y-4 py-4" aria-busy="true" aria-label="Loading workspace">
              <div className="h-10 bg-[#F4F5F7] rounded-xl animate-pulse w-72" />
              <div className="h-[440px] bg-[#F8F9FB] border border-[#ECEEF2] rounded-2xl animate-pulse" />
            </div>
          ) : (
            <>
              {activeTab === 'attendance' && (
                <AttendanceView
                  students={filteredStudents}
                  records={records}
                  holidays={holidays}
                  weekDays={weekDays}
                  language={profile.language}
                  onPrevWeek={() => setWeekAnchorIso((prev) => addDaysIso(prev, -7))}
                  onNextWeek={() => setWeekAnchorIso((prev) => addDaysIso(prev, 7))}
                  onSelectMonth={(monthIdx) => {
                    const year = weekDays[0]?.year || new Date().getFullYear();
                    setWeekAnchorIso(getAnchorForMonth(year, monthIdx));
                  }}
                  onJumpToday={() => setWeekAnchorIso(getTodayIso())}
                  onSetAttendance={handleSetAttendance}
                  onClearAttendance={handleClearAttendance}
                  onBulkMarkDay={handleBulkMarkDay}
                  onBulkSetSelectedAttendance={handleBulkSetSelectedAttendance}
                  onClearDay={handleClearDay}
                  onClearSelectedStudentsWeek={handleClearSelectedStudentsWeek}
                  onSetHoliday={handleSetHoliday}
                  onRemoveHoliday={handleRemoveHoliday}
                  onSelectStudentProfile={(st) => setInspectedStudentId(st.id)}
                  onOpenAddStudent={() => {
                    setEditingStudent(null);
                    setStudentModalOpen(true);
                  }}
                />
              )}

              {activeTab === 'dashboard' && (
                <DashboardView
                  students={students}
                  records={records}
                  holidays={holidays}
                  weekDays={weekDays}
                  profile={profile}
                  onNavigate={setActiveTab}
                  onOpenAddStudent={() => {
                    setEditingStudent(null);
                    setStudentModalOpen(true);
                  }}
                  onInspectStudent={(st) => setInspectedStudentId(st.id)}
                />
              )}

              {activeTab === 'students' && (
                <StudentsView
                  students={filteredStudents}
                  records={records}
                  holidays={holidays}
                  lowThreshold={profile.lowAttendanceThreshold}
                  onAddStudent={() => {
                    setEditingStudent(null);
                    setStudentModalOpen(true);
                  }}
                  onEditStudent={(st) => {
                    setEditingStudent(st);
                    setStudentModalOpen(true);
                  }}
                  onDeleteStudent={handleDeleteStudent}
                  onBulkDeleteStudents={handleBulkDeleteStudents}
                  onBulkMarkToday={(studentIds, status) =>
                    handleBulkSetSelectedAttendance(
                      studentIds,
                      [weekDays[0]?.iso || getTodayIso()],
                      status,
                      status === 'absent' ? 'Health Problem' : status === 'late' ? 'Traffic Jam' : '',
                    )
                  }
                  onExportSelectedCsv={handleExportSelectedStudentsCsv}
                  onInspectStudent={(st) => setInspectedStudentId(st.id)}
                />
              )}

              {activeTab === 'report' && (
                <ReportView
                  students={filteredStudents}
                  records={records}
                  holidays={holidays}
                  weekDays={weekDays}
                  profile={profile}
                  onInspectStudent={(st) => setInspectedStudentId(st.id)}
                />
              )}

              {activeTab === 'announcements' && (
                <AnnouncementsView
                  autoNotices={autoNotices}
                  announcements={announcements}
                  composeOpen={composeAnnouncementOpen}
                  onSetComposeOpen={setComposeAnnouncementOpen}
                  onCreateAnnouncement={handleCreateAnnouncement}
                  onTogglePin={handleTogglePin}
                  onDeleteAnnouncement={handleDeleteAnnouncement}
                />
              )}

              {activeTab === 'help' && (
                <HelpCenterView
                  onNavigate={setActiveTab}
                  onOpenAddStudent={() => {
                    setEditingStudent(null);
                    setStudentModalOpen(true);
                  }}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  profile={profile}
                  isSignedIn={Boolean(authUser)}
                  userEmail={authUser?.email || credentialSession?.teacher.email}
                  credentialToken={credentialSession?.token}
                  credentialsManagedByEnv={Boolean(authStatus?.viaEnv)}
                  cloudSyncing={cloudSyncing}
                  onSaveProfile={handleSaveProfile}
                  onChangePassword={handleChangeTeacherPassword}
                  onSignIn={handleSignIn}
                  onSignOut={handleSignOut}
                  onSyncLocalToCloud={handleSyncSampleOrLocalToCloud}
                  onExportJsonBackup={handleExportJsonBackup}
                  onResetSampleData={handleResetSampleData}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Student Modal */}
      <StudentModal
        open={studentModalOpen}
        editingStudent={editingStudent}
        existingStudents={students}
        defaultClassName={profile.className}
        defaultSection={profile.section}
        onClose={() => {
          setStudentModalOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
      />

      {/* Student Profile Detail Drawer */}
      <StudentDetailDrawer
        student={inspectedStudent}
        records={records}
        holidays={holidays}
        lowThreshold={profile.lowAttendanceThreshold}
        onClose={() => setInspectedStudentId(null)}
        onEdit={(st) => {
          setInspectedStudentId(null);
          setEditingStudent(st);
          setStudentModalOpen(true);
        }}
        onDelete={handleDeleteStudent}
      />

      {/* Mobile Bottom Quick-Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#ECEEF2] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] no-print"
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          {(
            [
              { id: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
              { id: 'students', label: 'Students', icon: UserRound },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-colors ${
                  active ? 'text-[#111318]' : 'text-[#8A909E] hover:text-[#344054]'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span className={`text-[10.5px] leading-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                setEditingStudent(null);
                setStudentModalOpen(true);
              }}
              aria-label="Add New Student"
              className="w-11 h-11 -mt-3 rounded-full bg-[#111318] hover:bg-[#242834] active:scale-95 text-white flex items-center justify-center shadow-md ring-4 ring-white transition-transform"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          {(
            [
              { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
              { id: 'report', label: 'Report', icon: FileText },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-colors ${
                  active ? 'text-[#111318]' : 'text-[#8A909E] hover:text-[#344054]'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span className={`text-[10.5px] leading-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subtle Toast Confirmation (top-centered on mobile to never overlap floating bulk trays; bottom-right on desktop) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[68px] left-1/2 -translate-x-1/2 lg:top-auto lg:left-auto lg:translate-x-0 lg:bottom-5 lg:right-5 z-50 px-4 py-2.5 rounded-xl bg-[#111318] text-white text-xs font-medium shadow-lg pointer-events-none whitespace-nowrap max-w-[calc(100vw-2rem)] truncate no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

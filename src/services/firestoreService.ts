import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  Announcement,
  AnnouncementCategory,
  AttendanceRecord,
  AttendanceStatus,
  BLUEPRINT_LIMITS,
  Holiday,
  Student,
  StudentInput,
  TeacherProfile,
} from '../types/scholarly';
import { DEFAULT_TEACHER_PROFILE } from '../data/seedData';

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.slice(0, BLUEPRINT_LIMITS.idMaxLength);
}

export function makeAttendanceDocId(ownerId: string, date: string, studentId: string): string {
  const raw = `${ownerId}_${date}_${studentId}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  return raw.slice(0, BLUEPRINT_LIMITS.idMaxLength);
}

export function makeHolidayDocId(ownerId: string, date: string): string {
  const raw = `${ownerId}_${date}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  return raw.slice(0, BLUEPRINT_LIMITS.idMaxLength);
}

export async function loadTeacherWorkspace(uid: string): Promise<{
  profile: TeacherProfile | null;
  students: Student[];
  records: AttendanceRecord[];
  holidays: Holiday[];
  announcements: Announcement[];
}> {
  let profile: TeacherProfile | null = null;

  try {
    const profSnap = await getDoc(doc(db, 'teacherProfiles', uid));
    if (profSnap.exists()) {
      profile = profSnap.data() as TeacherProfile;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `teacherProfiles/${uid}`);
  }

  let students: Student[] = [];
  try {
    const q = query(collection(db, 'students'), where('ownerId', '==', uid), limit(300));
    const snap = await getDocs(q);
    students = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Student, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'students');
  }

  let records: AttendanceRecord[] = [];
  try {
    const q = query(collection(db, 'attendanceRecords'), where('ownerId', '==', uid), limit(2500));
    const snap = await getDocs(q);
    records = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'attendanceRecords');
  }

  let holidays: Holiday[] = [];
  try {
    const q = query(collection(db, 'holidays'), where('ownerId', '==', uid), limit(200));
    const snap = await getDocs(q);
    holidays = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Holiday, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'holidays');
  }

  let announcements: Announcement[] = [];
  try {
    const q = query(collection(db, 'announcements'), where('ownerId', '==', uid), limit(200));
    const snap = await getDocs(q);
    announcements = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Announcement, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'announcements');
  }

  return { profile, students, records, holidays, announcements };
}

export async function saveTeacherProfileCloud(
  uid: string,
  profile: Omit<TeacherProfile, 'ownerId' | 'createdAt' | 'updatedAt'>,
  existsInCloud: boolean,
): Promise<void> {
  const path = `teacherProfiles/${uid}`;
  const ref = doc(db, 'teacherProfiles', uid);
  const clampedThreshold = Math.min(
    BLUEPRINT_LIMITS.thresholdMax,
    Math.max(BLUEPRINT_LIMITS.thresholdMin, Math.round(profile.lowAttendanceThreshold)),
  );
  try {
    if (existsInCloud) {
      await updateDoc(ref, {
        teacherName: profile.teacherName.trim().slice(0, BLUEPRINT_LIMITS.teacherNameMax) || 'Teacher',
        roleTitle: profile.roleTitle.trim().slice(0, BLUEPRINT_LIMITS.roleTitleMax) || 'Class Teacher',
        schoolName: profile.schoolName.trim().slice(0, BLUEPRINT_LIMITS.schoolNameMax),
        className: profile.className.trim().slice(0, BLUEPRINT_LIMITS.classNameMax),
        section: profile.section.trim().slice(0, BLUEPRINT_LIMITS.sectionMax),
        academicYear: profile.academicYear.trim().slice(0, BLUEPRINT_LIMITS.academicYearMax),
        lowAttendanceThreshold: clampedThreshold,
        language: profile.language,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        teacherName: profile.teacherName.trim().slice(0, BLUEPRINT_LIMITS.teacherNameMax) || DEFAULT_TEACHER_PROFILE.teacherName,
        roleTitle: profile.roleTitle.trim().slice(0, BLUEPRINT_LIMITS.roleTitleMax) || DEFAULT_TEACHER_PROFILE.roleTitle,
        schoolName: profile.schoolName.trim().slice(0, BLUEPRINT_LIMITS.schoolNameMax),
        className: profile.className.trim().slice(0, BLUEPRINT_LIMITS.classNameMax),
        section: profile.section.trim().slice(0, BLUEPRINT_LIMITS.sectionMax),
        academicYear: profile.academicYear.trim().slice(0, BLUEPRINT_LIMITS.academicYearMax),
        lowAttendanceThreshold: clampedThreshold,
        language: profile.language,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function createStudentCloud(
  uid: string,
  studentId: string,
  input: StudentInput,
): Promise<void> {
  const path = `students/${studentId}`;
  try {
    await setDoc(doc(db, 'students', studentId), {
      ownerId: uid,
      roll: input.roll,
      name: input.name,
      className: input.className,
      section: input.section,
      gender: input.gender,
      dateOfBirth: input.dateOfBirth,
      bloodGroup: input.bloodGroup,
      phone: input.phone,
      email: input.email,
      guardianName: input.guardianName,
      guardianPhone: input.guardianPhone,
      address: input.address,
      avatarColor: input.avatarColor || 'slate',
      notes: input.notes,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateStudentCloud(
  studentId: string,
  input: StudentInput,
): Promise<void> {
  const path = `students/${studentId}`;
  try {
    await updateDoc(doc(db, 'students', studentId), {
      roll: input.roll,
      name: input.name,
      className: input.className,
      section: input.section,
      gender: input.gender,
      dateOfBirth: input.dateOfBirth,
      bloodGroup: input.bloodGroup,
      phone: input.phone,
      email: input.email,
      guardianName: input.guardianName,
      guardianPhone: input.guardianPhone,
      address: input.address,
      avatarColor: input.avatarColor || 'slate',
      notes: input.notes,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteStudentCloud(
  studentId: string,
  relatedRecordIds: string[],
): Promise<void> {
  const path = `students/${studentId}`;
  try {
    // Delete related attendance records in chunks of 400
    for (let i = 0; i < relatedRecordIds.length; i += 400) {
      const batch = writeBatch(db);
      for (const recId of relatedRecordIds.slice(i, i + 400)) {
        batch.delete(doc(db, 'attendanceRecords', recId));
      }
      await batch.commit();
    }
    await deleteDoc(doc(db, 'students', studentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function upsertAttendanceCloud(
  uid: string,
  studentId: string,
  date: string,
  status: AttendanceStatus,
  reason: string,
  existsInCloud: boolean,
): Promise<string> {
  const recordId = makeAttendanceDocId(uid, date, studentId);
  const path = `attendanceRecords/${recordId}`;
  const cleanReason = reason.trim().slice(0, BLUEPRINT_LIMITS.reasonMax);
  try {
    if (existsInCloud) {
      await updateDoc(doc(db, 'attendanceRecords', recordId), {
        status,
        reason: cleanReason,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'attendanceRecords', recordId), {
        ownerId: uid,
        studentId,
        date,
        status,
        reason: cleanReason,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return recordId;
  } catch (err) {
    handleFirestoreError(err, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteAttendanceCloud(recordId: string): Promise<void> {
  const path = `attendanceRecords/${recordId}`;
  try {
    await deleteDoc(doc(db, 'attendanceRecords', recordId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function upsertHolidayCloud(
  uid: string,
  date: string,
  title: string,
  existsInCloud: boolean,
): Promise<string> {
  const holidayId = makeHolidayDocId(uid, date);
  const path = `holidays/${holidayId}`;
  const cleanTitle = title.trim().slice(0, BLUEPRINT_LIMITS.holidayTitleMax) || 'School Holiday';
  try {
    if (existsInCloud) {
      await updateDoc(doc(db, 'holidays', holidayId), {
        title: cleanTitle,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'holidays', holidayId), {
        ownerId: uid,
        date,
        title: cleanTitle,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return holidayId;
  } catch (err) {
    handleFirestoreError(err, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteHolidayCloud(holidayId: string): Promise<void> {
  const path = `holidays/${holidayId}`;
  try {
    await deleteDoc(doc(db, 'holidays', holidayId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function createAnnouncementCloud(
  uid: string,
  announcementId: string,
  payload: { title: string; message: string; category: AnnouncementCategory; pinned: boolean },
): Promise<void> {
  const path = `announcements/${announcementId}`;
  try {
    await setDoc(doc(db, 'announcements', announcementId), {
      ownerId: uid,
      title: payload.title.trim().slice(0, BLUEPRINT_LIMITS.announcementTitleMax),
      message: payload.message.trim().slice(0, BLUEPRINT_LIMITS.announcementMessageMax),
      category: payload.category,
      pinned: Boolean(payload.pinned),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function toggleAnnouncementPinCloud(
  announcementId: string,
  pinned: boolean,
): Promise<void> {
  const path = `announcements/${announcementId}`;
  try {
    await updateDoc(doc(db, 'announcements', announcementId), {
      pinned: Boolean(pinned),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteAnnouncementCloud(announcementId: string): Promise<void> {
  const path = `announcements/${announcementId}`;
  try {
    await deleteDoc(doc(db, 'announcements', announcementId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * Explicitly triggered by the user ("Sync current roster to Cloud") to upload
 * students first (ensuring referential integrity in security rules), then
 * attendance records, holidays, and announcements.
 */
export async function syncLocalWorkspaceToCloud(
  uid: string,
  profile: TeacherProfile,
  students: Student[],
  records: AttendanceRecord[],
  holidays: Holiday[],
  announcements: Announcement[],
): Promise<void> {
  try {
    // 1. Save teacher profile
    await saveTeacherProfileCloud(uid, profile, false);

    // 2. Write students first so attendanceRecords exists() rule passes
    for (let i = 0; i < students.length; i += 400) {
      const batch = writeBatch(db);
      for (const s of students.slice(i, i + 400)) {
        batch.set(doc(db, 'students', s.id), {
          ownerId: uid,
          roll: s.roll,
          name: s.name,
          className: s.className,
          section: s.section,
          gender: s.gender,
          dateOfBirth: s.dateOfBirth,
          bloodGroup: s.bloodGroup,
          phone: s.phone,
          email: s.email,
          guardianName: s.guardianName,
          guardianPhone: s.guardianPhone,
          address: s.address,
          avatarColor: s.avatarColor,
          notes: s.notes,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    // 3. Write attendance records, holidays, and announcements
    for (let i = 0; i < records.length; i += 400) {
      const batch = writeBatch(db);
      for (const r of records.slice(i, i + 400)) {
        const recId = makeAttendanceDocId(uid, r.date, r.studentId);
        batch.set(doc(db, 'attendanceRecords', recId), {
          ownerId: uid,
          studentId: r.studentId,
          date: r.date,
          status: r.status,
          reason: r.reason,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    if (holidays.length > 0) {
      const batch = writeBatch(db);
      for (const h of holidays) {
        const holId = makeHolidayDocId(uid, h.date);
        batch.set(doc(db, 'holidays', holId), {
          ownerId: uid,
          date: h.date,
          title: h.title,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    if (announcements.length > 0) {
      const batch = writeBatch(db);
      for (const a of announcements) {
        batch.set(doc(db, 'announcements', a.id), {
          ownerId: uid,
          title: a.title,
          message: a.message,
          category: a.category,
          pinned: a.pinned,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'workspace_sync');
  }
}

import {
  AttendanceRecord,
  AttendanceStanding,
  AttendanceStatus,
  AutoNotice,
  BLUEPRINT_LIMITS,
  Holiday,
  Student,
  StudentInput,
  StudentMetrics,
  TeacherProfile,
  WeekDayInfo,
  WeekSummary,
} from '../types/scholarly';

const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const MONTH_NAMES_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAY_LONG = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Parse YYYY-MM-DD safely in UTC to avoid timezone drift. */
export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

/** Format a UTC Date as YYYY-MM-DD. */
export function toIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Return today's local calendar date formatted as YYYY-MM-DD. */
export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Shift an ISO date by N calendar days. */
export function addDaysIso(iso: string, deltaDays: number): string {
  const d = parseIsoDate(iso);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return toIsoDate(d);
}

/** Return the Monday ISO date for the week containing `iso`. */
export function getMondayOfWeek(iso: string): string {
  const d = parseIsoDate(iso);
  const dow = d.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const offsetToMonday = dow === 0 ? -6 : 1 - dow;
  d.setUTCDate(d.getUTCDate() + offsetToMonday);
  return toIsoDate(d);
}

/** Generate 7 days (Monday through Sunday) starting from the Monday of `anchorIso`. */
export function getWeekDays(anchorIso: string): WeekDayInfo[] {
  const mondayIso = getMondayOfWeek(anchorIso);
  const days: WeekDayInfo[] = [];
  for (let i = 0; i < 7; i++) {
    const iso = addDaysIso(mondayIso, i);
    const d = parseIsoDate(iso);
    const dow = d.getUTCDay();
    days.push({
      iso,
      dayNumber: d.getUTCDate(),
      weekdayLong: WEEKDAY_LONG[dow],
      weekdayShort: WEEKDAY_SHORT[dow],
      monthIndex: d.getUTCMonth(),
      year: d.getUTCFullYear(),
    });
  }
  return days;
}

/** Format a 7-day range like "14 Dec - 20 Dec 2026". */
export function formatWeekRangeLabel(days: WeekDayInfo[]): string {
  if (days.length === 0) return '';
  const first = days[0];
  const last = days[days.length - 1];
  const firstPart = `${first.dayNumber} ${MONTH_NAMES_SHORT[first.monthIndex]}`;
  const lastPart = `${last.dayNumber} ${MONTH_NAMES_SHORT[last.monthIndex]} ${last.year}`;
  return `${firstPart} - ${lastPart}`;
}

/** Format a single ISO date as "14 Dec 2026". */
export function formatShortDate(iso: string): string {
  const d = parseIsoDate(iso);
  return `${d.getUTCDate()} ${MONTH_NAMES_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Compute the Monday anchor for the first full or partial week of a given year/month. */
export function getAnchorForMonth(year: number, monthIndex: number): string {
  const firstOfMonth = toIsoDate(new Date(Date.UTC(year, monthIndex, 1)));
  return getMondayOfWeek(firstOfMonth);
}

/** Build fast lookup map `${studentId}::${date}` -> AttendanceRecord. */
export function buildAttendanceLookup(
  records: AttendanceRecord[],
): Map<string, AttendanceRecord> {
  const map = new Map<string, AttendanceRecord>();
  for (const r of records) {
    map.set(`${r.studentId}::${r.date}`, r);
  }
  return map;
}

/** Build fast lookup map `date` -> Holiday. */
export function buildHolidayLookup(holidays: Holiday[]): Map<string, Holiday> {
  const map = new Map<string, Holiday>();
  for (const h of holidays) {
    map.set(h.date, h);
  }
  return map;
}

/** Compute live weekly summary stats matching the reference legend pills. */
export function calculateWeekSummary(
  students: Student[],
  days: WeekDayInfo[],
  records: AttendanceRecord[],
  holidays: Holiday[],
): WeekSummary {
  const holidayMap = buildHolidayLookup(holidays);
  const recordMap = buildAttendanceLookup(records);

  let holidayDays = 0;
  let onTimeCount = 0;
  let lateCount = 0;
  let absentCount = 0;
  let workingDays = 0;

  for (const day of days) {
    if (holidayMap.has(day.iso)) {
      holidayDays += 1;
      continue;
    }
    workingDays += 1;
    for (const student of students) {
      const rec = recordMap.get(`${student.id}::${day.iso}`);
      if (!rec) continue;
      if (rec.status === 'on_time') onTimeCount += 1;
      else if (rec.status === 'late') lateCount += 1;
      else if (rec.status === 'absent') absentCount += 1;
    }
  }

  const totalMarked = onTimeCount + lateCount + absentCount;
  const totalExpected = workingDays * students.length;

  const onTimePct = totalMarked > 0 ? Math.round((onTimeCount / totalMarked) * 100) : 0;
  const latePct = totalMarked > 0 ? Math.round((lateCount / totalMarked) * 100) : 0;
  const absentPct = totalMarked > 0 ? Math.round((absentCount / totalMarked) * 100) : 0;

  return {
    totalExpected,
    totalMarked,
    onTimeCount,
    lateCount,
    absentCount,
    holidayDays,
    onTimePct,
    latePct,
    absentPct,
  };
}

/** Compute comprehensive analytics for a single student across all or filtered dates. */
export function calculateStudentMetrics(
  studentId: string,
  records: AttendanceRecord[],
  holidays: Holiday[],
  lowThreshold: number = 75,
  dateFilter?: (iso: string) => boolean,
): StudentMetrics {
  const holidaySet = new Set(holidays.map((h) => h.date));
  const studentRecords = records
    .filter((r) => r.studentId === studentId && !holidaySet.has(r.date))
    .filter((r) => (dateFilter ? dateFilter(r.date) : true))
    .sort((a, b) => a.date.localeCompare(b.date));

  let onTimeDays = 0;
  let lateDays = 0;
  let absentDays = 0;
  const reasonCounts = new Map<string, number>();

  for (const r of studentRecords) {
    if (r.status === 'on_time') onTimeDays += 1;
    else if (r.status === 'late') lateDays += 1;
    else if (r.status === 'absent') absentDays += 1;

    if (r.reason && r.reason.trim()) {
      const key = r.reason.trim();
      reasonCounts.set(key, (reasonCounts.get(key) || 0) + 1);
    }
  }

  const totalTrackedDays = onTimeDays + lateDays + absentDays;
  const presentDays = onTimeDays + lateDays;
  const attendanceRate =
    totalTrackedDays > 0 ? Math.round((presentDays / totalTrackedDays) * 100) : 100;
  const punctualityRate =
    totalTrackedDays > 0 ? Math.round((onTimeDays / totalTrackedDays) * 100) : 100;

  // Compute trailing streaks from most recent date backward
  let currentStreak = 0;
  let consecutiveAbsences = 0;
  for (let i = studentRecords.length - 1; i >= 0; i--) {
    const status = studentRecords[i].status;
    if (status === 'on_time' || status === 'late') {
      if (consecutiveAbsences === 0) {
        currentStreak += 1;
      } else {
        break;
      }
    } else if (status === 'absent') {
      if (currentStreak === 0) {
        consecutiveAbsences += 1;
      } else {
        break;
      }
    }
  }

  let standing: AttendanceStanding = 'Good';
  if (totalTrackedDays === 0) {
    standing = 'Good';
  } else if (attendanceRate >= 90 && punctualityRate >= 80) {
    standing = 'Excellent';
  } else if (attendanceRate < lowThreshold || consecutiveAbsences >= 2) {
    standing = 'At Risk';
  } else if (attendanceRate < lowThreshold + 10) {
    standing = 'Needs Attention';
  }

  let topReason = '—';
  let topCount = 0;
  for (const [reason, count] of reasonCounts.entries()) {
    if (count > topCount) {
      topReason = reason;
      topCount = count;
    }
  }

  return {
    studentId,
    totalTrackedDays,
    onTimeDays,
    lateDays,
    absentDays,
    presentDays,
    attendanceRate,
    punctualityRate,
    currentStreak,
    consecutiveAbsences,
    standing,
    topReason,
  };
}

export interface DailyTrendPoint {
  iso: string;
  label: string;
  dayNumber: number;
  isHoliday: boolean;
  holidayTitle?: string;
  onTime: number;
  late: number;
  absent: number;
  presentPct: number;
}

/** Build 7-day trend points for the Dashboard chart from a week's days. */
export function calculateDailyTrends(
  students: Student[],
  days: WeekDayInfo[],
  records: AttendanceRecord[],
  holidays: Holiday[],
): DailyTrendPoint[] {
  const holidayMap = buildHolidayLookup(holidays);
  const recordMap = buildAttendanceLookup(records);

  return days.map((day) => {
    const holiday = holidayMap.get(day.iso);
    if (holiday) {
      return {
        iso: day.iso,
        label: day.weekdayShort,
        dayNumber: day.dayNumber,
        isHoliday: true,
        holidayTitle: holiday.title,
        onTime: 0,
        late: 0,
        absent: 0,
        presentPct: 0,
      };
    }

    let onTime = 0;
    let late = 0;
    let absent = 0;
    for (const st of students) {
      const rec = recordMap.get(`${st.id}::${day.iso}`);
      if (!rec) continue;
      if (rec.status === 'on_time') onTime += 1;
      else if (rec.status === 'late') late += 1;
      else if (rec.status === 'absent') absent += 1;
    }
    const total = onTime + late + absent;
    const presentPct = total > 0 ? Math.round(((onTime + late) / total) * 100) : 0;

    return {
      iso: day.iso,
      label: day.weekdayShort,
      dayNumber: day.dayNumber,
      isHoliday: false,
      onTime,
      late,
      absent,
      presentPct,
    };
  });
}

/** Count absence/lateness reasons across all records for Report insights. */
export function calculateReasonBreakdown(
  records: AttendanceRecord[],
): Array<{ reason: string; count: number; status: AttendanceStatus }> {
  const map = new Map<string, { count: number; status: AttendanceStatus }>();
  for (const r of records) {
    if (r.status === 'on_time') continue;
    const reason = r.reason.trim() || (r.status === 'absent' ? 'Unspecified Absence' : 'Unspecified Late');
    const existing = map.get(reason);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(reason, { count: 1, status: r.status });
    }
  }
  return Array.from(map.entries())
    .map(([reason, info]) => ({ reason, count: info.count, status: info.status }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Automatically generate smart class notices and parent alerts strictly from
 * the teacher's entered student list, attendance marks, and marked holidays.
 */
export function generateAutoNotices(
  students: Student[],
  records: AttendanceRecord[],
  holidays: Holiday[],
  profile: TeacherProfile,
  activeWeekDays: WeekDayInfo[],
): AutoNotice[] {
  const notices: AutoNotice[] = [];

  // 1. Consecutive absence & low-attendance student alerts
  for (const student of students) {
    const metrics = calculateStudentMetrics(
      student.id,
      records,
      holidays,
      profile.lowAttendanceThreshold,
    );
    if (metrics.totalTrackedDays === 0) continue;

    if (metrics.consecutiveAbsences >= 2) {
      const guardian = student.guardianName || 'Parent/Guardian';
      notices.push({
        id: `auto-consec-${student.id}`,
        title: `Consecutive Absence Alert: ${student.name} (Roll ${student.roll})`,
        message: `${student.name} has been absent for ${metrics.consecutiveAbsences} consecutive school days (overall attendance ${metrics.attendanceRate}%).`,
        category: 'attendance_alert',
        severity: 'critical',
        dateLabel: 'Auto-detected',
        relatedStudentId: student.id,
        parentDraftMessage: `Dear ${guardian}, this is ${profile.teacherName} from ${profile.schoolName}. We noticed ${student.name} (Roll ${student.roll}, ${student.className}) has been absent for ${metrics.consecutiveAbsences} consecutive days. Please let us know if everything is alright.`,
      });
    } else if (metrics.attendanceRate < profile.lowAttendanceThreshold) {
      const guardian = student.guardianName || 'Parent/Guardian';
      notices.push({
        id: `auto-low-${student.id}`,
        title: `Low Attendance Warning: ${student.name} (${metrics.attendanceRate}%)`,
        message: `${student.name} (Roll ${student.roll}) is currently below the ${profile.lowAttendanceThreshold}% class attendance threshold with ${metrics.absentDays} absent day(s).`,
        category: 'attendance_alert',
        severity: 'warning',
        dateLabel: 'Auto-detected',
        relatedStudentId: student.id,
        parentDraftMessage: `Dear ${guardian}, ${student.name}'s current attendance rate in ${profile.className} is ${metrics.attendanceRate}%, which is below our ${profile.lowAttendanceThreshold}% target. Regular attendance helps maintain steady academic progress.`,
      });
    }
  }

  // 2. Synced holiday notices from marked holidays
  const sortedHolidays = [...holidays].sort((a, b) => b.date.localeCompare(a.date));
  for (const hol of sortedHolidays) {
    notices.push({
      id: `auto-holiday-${hol.id}`,
      title: `Class Holiday: ${hol.title}`,
      message: `Classes for ${profile.className} (${profile.section}) are closed on ${formatShortDate(hol.date)} for ${hol.title}. Attendance is automatically exempted.`,
      category: 'holiday',
      severity: 'info',
      dateLabel: formatShortDate(hol.date),
      parentDraftMessage: `Notice from ${profile.schoolName}: Classes for ${profile.className} (${profile.section}) will remain closed on ${formatShortDate(hol.date)} due to ${hol.title}.`,
    });
  }

  // 3. Weekly attendance digest
  const weekSummary = calculateWeekSummary(students, activeWeekDays, records, holidays);
  if (weekSummary.totalMarked > 0) {
    notices.push({
      id: `auto-digest-${activeWeekDays[0]?.iso || 'week'}`,
      title: `Weekly Summary (${formatWeekRangeLabel(activeWeekDays)})`,
      message: `Recorded ${weekSummary.totalMarked} marks across ${students.length} students: ${weekSummary.onTimePct}% On time, ${weekSummary.latePct}% Late, and ${weekSummary.absentPct}% Absent.`,
      category: 'general',
      severity: 'info',
      dateLabel: 'Live Digest',
    });
  }

  return notices;
}

/** Validate & sanitize a student form input matching firebase-blueprint.json limits. */
export function validateStudentInput(
  input: StudentInput,
  existingStudents: Student[],
  editingStudentId?: string,
): { valid: boolean; errors: Partial<Record<keyof StudentInput, string>> } {
  const errors: Partial<Record<keyof StudentInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedRoll = input.roll.trim();

  if (!trimmedName) {
    errors.name = 'Student name is required.';
  } else if (trimmedName.length > BLUEPRINT_LIMITS.studentNameMax) {
    errors.name = `Name must be at most ${BLUEPRINT_LIMITS.studentNameMax} characters.`;
  }

  if (!trimmedRoll) {
    errors.roll = 'Roll number is required.';
  } else if (trimmedRoll.length > BLUEPRINT_LIMITS.rollMax) {
    errors.roll = `Roll must be at most ${BLUEPRINT_LIMITS.rollMax} characters.`;
  } else {
    const duplicate = existingStudents.find(
      (s) =>
        s.id !== editingStudentId &&
        s.roll.trim().toLowerCase() === trimmedRoll.toLowerCase(),
    );
    if (duplicate) {
      errors.roll = `Roll "${trimmedRoll}" is already assigned to ${duplicate.name}.`;
    }
  }

  if (input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.guardianPhone.trim().length > BLUEPRINT_LIMITS.guardianPhoneMax) {
    errors.guardianPhone = 'Phone number is too long.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/** Sanitize student input strings to guarantee blueprint volumetric bounds. */
export function sanitizeStudentInput(input: StudentInput, fallbackColor: string): StudentInput {
  return {
    roll: input.roll.trim().slice(0, BLUEPRINT_LIMITS.rollMax),
    name: input.name.trim().slice(0, BLUEPRINT_LIMITS.studentNameMax),
    className: input.className.trim().slice(0, BLUEPRINT_LIMITS.classNameMax),
    section: input.section.trim().slice(0, BLUEPRINT_LIMITS.sectionMax),
    gender: input.gender,
    dateOfBirth: input.dateOfBirth.trim().slice(0, BLUEPRINT_LIMITS.dobMax),
    bloodGroup: input.bloodGroup.trim().slice(0, BLUEPRINT_LIMITS.bloodGroupMax),
    phone: input.phone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax),
    email: input.email.trim().slice(0, BLUEPRINT_LIMITS.emailMax),
    guardianName: input.guardianName.trim().slice(0, BLUEPRINT_LIMITS.guardianNameMax),
    guardianPhone: input.guardianPhone.trim().slice(0, BLUEPRINT_LIMITS.guardianPhoneMax),
    address: input.address.trim().slice(0, BLUEPRINT_LIMITS.addressMax),
    avatarColor: (input.avatarColor || fallbackColor).slice(0, BLUEPRINT_LIMITS.avatarColorMax),
    notes: input.notes.trim().slice(0, BLUEPRINT_LIMITS.notesMax),
  };
}

/** Escape a value for RFC-4180 CSV export. */
function csvEscape(val: string | number): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Generate a complete auto-calculated CSV attendance report string. */
export function generateAttendanceCsv(
  students: Student[],
  records: AttendanceRecord[],
  holidays: Holiday[],
  lowThreshold: number,
  dateFilter?: (iso: string) => boolean,
): string {
  const headers = [
    'Roll',
    'Student Name',
    'Class',
    'Section',
    'Guardian Name',
    'Guardian Phone',
    'Tracked Days',
    'On Time',
    'Late',
    'Absent',
    'Attendance %',
    'Punctuality %',
    'Standing',
    'Top Reason',
  ];

  const rows = students.map((student) => {
    const m = calculateStudentMetrics(student.id, records, holidays, lowThreshold, dateFilter);
    return [
      student.roll,
      student.name,
      student.className,
      student.section,
      student.guardianName,
      student.guardianPhone,
      m.totalTrackedDays,
      m.onTimeDays,
      m.lateDays,
      m.absentDays,
      `${m.attendanceRate}%`,
      `${m.punctualityRate}%`,
      m.standing,
      m.topReason,
    ]
      .map(csvEscape)
      .join(',');
  });

  return [headers.map(csvEscape).join(','), ...rows].join('\n');
}

/** Derive clean 2-letter initials from a full name. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Sort students cleanly by numeric roll when possible, else lexicographically. */
export function sortStudents(
  students: Student[],
  sortBy: 'roll' | 'name',
  direction: 'asc' | 'desc',
): Student[] {
  const copy = [...students];
  copy.sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'roll') {
      const na = Number(a.roll);
      const nb = Number(b.roll);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) {
        cmp = na - nb;
      } else {
        cmp = a.roll.localeCompare(b.roll, undefined, { numeric: true });
      }
    } else {
      cmp = a.name.localeCompare(b.name);
    }
    return direction === 'asc' ? cmp : -cmp;
  });
  return copy;
}

export interface BulkAttendanceMutationResult {
  nextRecords: AttendanceRecord[];
  affectedDates: string[];
  updatedCount: number;
  upsertItems: Array<{
    studentId: string;
    date: string;
    existed: boolean;
  }>;
}

/**
 * Pure helper to apply an attendance status to multiple selected students across
 * one or more dates, automatically skipping holiday dates.
 */
export function applyBulkAttendanceRecords(
  records: AttendanceRecord[],
  studentIds: string[],
  dates: string[],
  holidays: Holiday[],
  status: AttendanceStatus,
  reason: string,
  ownerId: string,
  makeDocId: (ownerId: string, date: string, studentId: string) => string,
): BulkAttendanceMutationResult {
  const holidaySet = new Set(holidays.map((h) => h.date));
  const uniqueStudentIds = Array.from(new Set(studentIds));
  const workingDates = Array.from(new Set(dates)).filter((d) => !holidaySet.has(d));

  if (uniqueStudentIds.length === 0 || workingDates.length === 0) {
    return { nextRecords: records, affectedDates: workingDates, updatedCount: 0, upsertItems: [] };
  }

  const studentSet = new Set(uniqueStudentIds);
  const dateSet = new Set(workingDates);
  const existingMap = new Map<string, AttendanceRecord>();
  for (const r of records) {
    if (studentSet.has(r.studentId) && dateSet.has(r.date)) {
      existingMap.set(`${r.studentId}::${r.date}`, r);
    }
  }

  const cleanReason = status === 'on_time' ? '' : reason.trim();
  const upsertItems: Array<{ studentId: string; date: string; existed: boolean }> = [];
  const generated: AttendanceRecord[] = [];

  for (const studentId of uniqueStudentIds) {
    for (const date of workingDates) {
      const existing = existingMap.get(`${studentId}::${date}`);
      upsertItems.push({ studentId, date, existed: Boolean(existing) });
      generated.push({
        id: existing?.id || makeDocId(ownerId, date, studentId),
        ownerId,
        studentId,
        date,
        status,
        reason: cleanReason,
      });
    }
  }

  const preserved = records.filter(
    (r) => !(studentSet.has(r.studentId) && dateSet.has(r.date)),
  );

  return {
    nextRecords: [...preserved, ...generated],
    affectedDates: workingDates,
    updatedCount: generated.length,
    upsertItems,
  };
}

/**
 * Compute a compact weekly attendance ratio for a single student (excluding holidays)
 * for display on mobile grid cards.
 */
export function calculateStudentWeekRatio(
  studentId: string,
  weekDays: WeekDayInfo[],
  recordMap: Map<string, AttendanceRecord>,
  holidayMap: Map<string, Holiday>,
): { presentCount: number; markedCount: number; workingDays: number; pct: number } {
  let presentCount = 0;
  let markedCount = 0;
  let workingDays = 0;

  for (const day of weekDays) {
    if (holidayMap.has(day.iso)) continue;
    workingDays += 1;
    const rec = recordMap.get(`${studentId}::${day.iso}`);
    if (!rec) continue;
    markedCount += 1;
    if (rec.status === 'on_time' || rec.status === 'late') {
      presentCount += 1;
    }
  }

  const pct = markedCount > 0 ? Math.round((presentCount / markedCount) * 100) : 0;
  return { presentCount, markedCount, workingDays, pct };
}


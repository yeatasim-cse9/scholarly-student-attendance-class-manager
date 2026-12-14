export type NavTab =
  | 'dashboard'
  | 'students'
  | 'attendance'
  | 'report'
  | 'announcements'
  | 'help'
  | 'settings';

export type AttendanceStatus = 'on_time' | 'late' | 'absent';
export type GenderOption = 'Male' | 'Female' | 'Other';
export type AnnouncementCategory = 'general' | 'holiday' | 'attendance_alert' | 'exam';
export type LanguageCode = 'en' | 'bn';

export interface TeacherProfile {
  ownerId: string;
  teacherName: string;
  roleTitle: string;
  schoolName: string;
  className: string;
  section: string;
  academicYear: string;
  lowAttendanceThreshold: number;
  language: LanguageCode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Student {
  id: string;
  ownerId: string;
  roll: string;
  name: string;
  className: string;
  section: string;
  gender: GenderOption;
  dateOfBirth: string;
  bloodGroup: string;
  phone: string;
  email: string;
  guardianName: string;
  guardianPhone: string;
  address: string;
  avatarColor: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentInput {
  roll: string;
  name: string;
  className: string;
  section: string;
  gender: GenderOption;
  dateOfBirth: string;
  bloodGroup: string;
  phone: string;
  email: string;
  guardianName: string;
  guardianPhone: string;
  address: string;
  avatarColor?: string;
  notes: string;
}

export interface AttendanceRecord {
  id: string;
  ownerId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  reason: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Holiday {
  id: string;
  ownerId: string;
  date: string; // YYYY-MM-DD
  title: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Announcement {
  id: string;
  ownerId: string;
  title: string;
  message: string;
  category: AnnouncementCategory;
  pinned: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdDateLabel?: string;
}

export interface AutoNotice {
  id: string;
  title: string;
  message: string;
  category: AnnouncementCategory;
  severity: 'info' | 'warning' | 'critical';
  dateLabel: string;
  relatedStudentId?: string;
  parentDraftMessage?: string;
}

export interface WeekDayInfo {
  iso: string;
  dayNumber: number;
  weekdayLong: string;
  weekdayShort: string;
  monthIndex: number;
  year: number;
}

export interface WeekSummary {
  totalExpected: number;
  totalMarked: number;
  onTimeCount: number;
  lateCount: number;
  absentCount: number;
  holidayDays: number;
  onTimePct: number;
  latePct: number;
  absentPct: number;
}

export type AttendanceStanding = 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk';

export interface StudentMetrics {
  studentId: string;
  totalTrackedDays: number;
  onTimeDays: number;
  lateDays: number;
  absentDays: number;
  presentDays: number;
  attendanceRate: number;
  punctualityRate: number;
  currentStreak: number;
  consecutiveAbsences: number;
  standing: AttendanceStanding;
  topReason: string;
}

// Validation boundaries synced verbatim with firebase-blueprint.json
export const BLUEPRINT_LIMITS = {
  idMaxLength: 128,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  isoDatePattern: /^\d{4}-\d{2}-\d{2}$/,
  teacherNameMax: 100,
  roleTitleMax: 60,
  schoolNameMax: 120,
  classNameMax: 60,
  sectionMax: 40,
  academicYearMax: 20,
  rollMax: 32,
  studentNameMax: 100,
  dobMax: 20,
  bloodGroupMax: 10,
  phoneMax: 30,
  emailMax: 120,
  guardianNameMax: 100,
  guardianPhoneMax: 30,
  addressMax: 250,
  avatarColorMax: 30,
  notesMax: 500,
  reasonMax: 120,
  holidayTitleMax: 100,
  announcementTitleMax: 140,
  announcementMessageMax: 1000,
  thresholdMin: 50,
  thresholdMax: 95,
} as const;

export const COMMON_REASONS: Record<AttendanceStatus, string[]> = {
  on_time: [],
  late: ['Traffic Jam', 'Family Problem', 'Bus Delay', 'Weather', 'Medical Appointment'],
  absent: ['Health Problem', 'Family Emergency', 'Personal Leave', 'Approved Leave', 'Unexcused'],
};

export const AVATAR_PALETTES = [
  'rose',
  'amber',
  'sky',
  'emerald',
  'violet',
  'slate',
  'indigo',
  'teal',
] as const;

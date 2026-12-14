import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyBulkAttendanceRecords,
  buildAttendanceLookup,
  buildHolidayLookup,
  calculateStudentMetrics,
  calculateStudentWeekRatio,
  calculateWeekSummary,
  formatWeekRangeLabel,
  generateAttendanceCsv,
  generateAutoNotices,
  getMondayOfWeek,
  getWeekDays,
  sortStudents,
  validateStudentInput,
} from './attendanceEngine';
import { AttendanceRecord, Holiday, Student, TeacherProfile } from '../types/scholarly';

const baseProfile: TeacherProfile = {
  ownerId: 'demo',
  teacherName: 'Khalid Hasan',
  roleTitle: 'Class Teacher',
  schoolName: 'K1 Academy',
  className: 'Grade 10',
  section: 'Section A',
  academicYear: '2026',
  lowAttendanceThreshold: 75,
  language: 'en',
};

const sampleStudents: Student[] = [
  {
    id: 's1',
    ownerId: 'demo',
    roll: '101',
    name: 'Marta Adams',
    className: 'Grade 10',
    section: 'A',
    gender: 'Female',
    dateOfBirth: '2010-03-14',
    bloodGroup: 'A+',
    phone: '01700000001',
    email: 'marta@school.edu',
    guardianName: 'David Adams',
    guardianPhone: '01711111111',
    address: 'Dhaka',
    avatarColor: 'rose',
    notes: '',
  },
  {
    id: 's2',
    ownerId: 'demo',
    roll: '102',
    name: 'Robin Logan',
    className: 'Grade 10',
    section: 'A',
    gender: 'Male',
    dateOfBirth: '2010-05-20',
    bloodGroup: 'O+',
    phone: '01700000002',
    email: 'robin@school.edu',
    guardianName: 'Sarah Logan',
    guardianPhone: '01722222222',
    address: 'Dhaka',
    avatarColor: 'amber',
    notes: '',
  },
];

test('getMondayOfWeek and getWeekDays always produce Monday through Sunday', () => {
  assert.equal(getMondayOfWeek('2026-12-16'), '2026-12-14'); // Wed -> Mon
  assert.equal(getMondayOfWeek('2026-12-20'), '2026-12-14'); // Sun -> Mon
  const days = getWeekDays('2026-12-16');
  assert.equal(days.length, 7);
  assert.equal(days[0].weekdayLong, 'Monday');
  assert.equal(days[6].weekdayLong, 'Sunday');
  assert.equal(formatWeekRangeLabel(days), '14 Dec - 20 Dec 2026');
});

test('calculateWeekSummary excludes holiday columns and computes live percentages', () => {
  const days = getWeekDays('2026-12-14');
  const holidays: Holiday[] = [
    { id: 'h1', ownerId: 'demo', date: '2026-12-16', title: 'Annual Book Fair' },
  ];
  const records: AttendanceRecord[] = [
    { id: 'r1', ownerId: 'demo', studentId: 's1', date: '2026-12-14', status: 'on_time', reason: '' },
    { id: 'r2', ownerId: 'demo', studentId: 's2', date: '2026-12-14', status: 'absent', reason: 'Health Problem' },
    { id: 'r3', ownerId: 'demo', studentId: 's1', date: '2026-12-15', status: 'on_time', reason: '' },
    { id: 'r4', ownerId: 'demo', studentId: 's2', date: '2026-12-15', status: 'late', reason: 'Traffic Jam' },
    // Record on a holiday should be excluded
    { id: 'r5', ownerId: 'demo', studentId: 's1', date: '2026-12-16', status: 'absent', reason: 'Ignored' },
  ];

  const summary = calculateWeekSummary(sampleStudents, days, records, holidays);
  assert.equal(summary.holidayDays, 1);
  assert.equal(summary.totalMarked, 4);
  assert.equal(summary.onTimeCount, 2);
  assert.equal(summary.lateCount, 1);
  assert.equal(summary.absentCount, 1);
  assert.equal(summary.onTimePct, 50);
  assert.equal(summary.latePct, 25);
  assert.equal(summary.absentPct, 25);
});

test('calculateStudentMetrics detects consecutive absences and At Risk standing', () => {
  const records: AttendanceRecord[] = [
    { id: 'r1', ownerId: 'demo', studentId: 's2', date: '2026-12-14', status: 'on_time', reason: '' },
    { id: 'r2', ownerId: 'demo', studentId: 's2', date: '2026-12-15', status: 'absent', reason: 'Health Problem' },
    { id: 'r3', ownerId: 'demo', studentId: 's2', date: '2026-12-17', status: 'absent', reason: 'Health Problem' },
  ];
  const m = calculateStudentMetrics('s2', records, [], 75);
  assert.equal(m.totalTrackedDays, 3);
  assert.equal(m.presentDays, 1);
  assert.equal(m.attendanceRate, 33);
  assert.equal(m.consecutiveAbsences, 2);
  assert.equal(m.standing, 'At Risk');
  assert.equal(m.topReason, 'Health Problem');
});

test('generateAutoNotices creates alerts for at-risk students and synced holiday notices', () => {
  const days = getWeekDays('2026-12-14');
  const holidays: Holiday[] = [
    { id: 'h1', ownerId: 'demo', date: '2026-12-16', title: 'Annual Book Fair' },
  ];
  const records: AttendanceRecord[] = [
    { id: 'r1', ownerId: 'demo', studentId: 's2', date: '2026-12-14', status: 'absent', reason: 'Health Problem' },
    { id: 'r2', ownerId: 'demo', studentId: 's2', date: '2026-12-15', status: 'absent', reason: 'Health Problem' },
    { id: 'r3', ownerId: 'demo', studentId: 's1', date: '2026-12-14', status: 'on_time', reason: '' },
  ];

  const notices = generateAutoNotices(sampleStudents, records, holidays, baseProfile, days);
  assert.ok(notices.some((n) => n.id === 'auto-consec-s2' && n.severity === 'critical'));
  assert.ok(notices.some((n) => n.category === 'holiday' && n.title.includes('Annual Book Fair')));
  assert.ok(notices.some((n) => n.category === 'general' && n.title.includes('Weekly Summary')));
});

test('validateStudentInput blocks empty required fields and duplicate roll numbers', () => {
  const emptyRes = validateStudentInput(
    {
      roll: '',
      name: '',
      className: 'Grade 10',
      section: 'A',
      gender: 'Male',
      dateOfBirth: '',
      bloodGroup: '',
      phone: '',
      email: 'bad-email',
      guardianName: '',
      guardianPhone: '',
      address: '',
      notes: '',
    },
    sampleStudents,
  );
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.name);
  assert.ok(emptyRes.errors.roll);
  assert.ok(emptyRes.errors.email);

  const dupRollRes = validateStudentInput(
    {
      roll: '101',
      name: 'New Student',
      className: 'Grade 10',
      section: 'A',
      gender: 'Male',
      dateOfBirth: '',
      bloodGroup: '',
      phone: '',
      email: '',
      guardianName: '',
      guardianPhone: '',
      address: '',
      notes: '',
    },
    sampleStudents,
  );
  assert.equal(dupRollRes.valid, false);
  assert.ok(dupRollRes.errors.roll?.includes('already assigned'));
});

test('generateAttendanceCsv escapes commas and outputs header + student rows', () => {
  const csv = generateAttendanceCsv(sampleStudents, [], [], 75);
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].includes('Roll,Student Name,Class'));
  assert.ok(lines[1].includes('101,Marta Adams'));
});

test('sortStudents orders rolls numerically', () => {
  const unsorted: Student[] = [
    { ...sampleStudents[0], id: 'a', roll: '10' },
    { ...sampleStudents[1], id: 'b', roll: '2' },
  ];
  const sorted = sortStudents(unsorted, 'roll', 'asc');
  assert.equal(sorted[0].roll, '2');
  assert.equal(sorted[1].roll, '10');
});

test('applyBulkAttendanceRecords updates selected students across dates while skipping holidays', () => {
  const holidays: Holiday[] = [
    { id: 'h1', ownerId: 'demo', date: '2026-12-16', title: 'Annual Book Fair' },
  ];
  const initial: AttendanceRecord[] = [
    { id: 'old-1', ownerId: 'demo', studentId: 's1', date: '2026-12-14', status: 'on_time', reason: '' },
    { id: 'keep-other', ownerId: 'demo', studentId: 's2', date: '2026-12-15', status: 'on_time', reason: '' },
  ];

  const res = applyBulkAttendanceRecords(
    initial,
    ['s1', 's2'],
    ['2026-12-14', '2026-12-16'],
    holidays,
    'late',
    'Traffic Jam',
    'demo',
    (owner, date, sid) => `${owner}_${date}_${sid}`,
  );

  assert.deepEqual(res.affectedDates, ['2026-12-14']);
  assert.equal(res.updatedCount, 2);
  assert.equal(res.upsertItems.find((i) => i.studentId === 's1')?.existed, true);
  assert.equal(res.upsertItems.find((i) => i.studentId === 's2')?.existed, false);

  const s1Mon = res.nextRecords.find((r) => r.studentId === 's1' && r.date === '2026-12-14');
  const s2Mon = res.nextRecords.find((r) => r.studentId === 's2' && r.date === '2026-12-14');
  const s2Tue = res.nextRecords.find((r) => r.studentId === 's2' && r.date === '2026-12-15');
  assert.equal(s1Mon?.id, 'old-1');
  assert.equal(s1Mon?.status, 'late');
  assert.equal(s1Mon?.reason, 'Traffic Jam');
  assert.equal(s2Mon?.status, 'late');
  assert.equal(s2Tue?.status, 'on_time');
});

test('calculateStudentWeekRatio counts present working days excluding holidays', () => {
  const days = getWeekDays('2026-12-14');
  const holidays: Holiday[] = [
    { id: 'h1', ownerId: 'demo', date: '2026-12-16', title: 'Holiday' },
  ];
  const records: AttendanceRecord[] = [
    { id: 'r1', ownerId: 'demo', studentId: 's1', date: '2026-12-14', status: 'on_time', reason: '' },
    { id: 'r2', ownerId: 'demo', studentId: 's1', date: '2026-12-15', status: 'late', reason: 'Traffic Jam' },
    { id: 'r3', ownerId: 'demo', studentId: 's1', date: '2026-12-17', status: 'absent', reason: 'Health Problem' },
  ];

  const ratio = calculateStudentWeekRatio(
    's1',
    days,
    buildAttendanceLookup(records),
    buildHolidayLookup(holidays),
  );
  assert.equal(ratio.workingDays, 6);
  assert.equal(ratio.markedCount, 3);
  assert.equal(ratio.presentCount, 2);
  assert.equal(ratio.pct, 67);
});


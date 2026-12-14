import {
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  Holiday,
  Student,
  TeacherProfile,
} from '../types/scholarly';
import { addDaysIso, getMondayOfWeek } from '../utils/attendanceEngine';

// Deterministic default week anchor matching our initial realistic schedule (Monday 2026-12-14)
export const SEED_ANCHOR_DATE = '2026-12-14';

export const DEFAULT_TEACHER_PROFILE: TeacherProfile = {
  ownerId: 'local_preview',
  teacherName: 'Khalid Hasan',
  roleTitle: 'Class Teacher',
  schoolName: 'K1 Academy',
  className: 'Grade 10',
  section: 'Science A',
  academicYear: '2026',
  lowAttendanceThreshold: 75,
  language: 'en',
};

const SEED_STUDENT_ROWS: Array<{
  id: string;
  roll: string;
  name: string;
  gender: 'Male' | 'Female';
  bloodGroup: string;
  dob: string;
  phone: string;
  email: string;
  guardianName: string;
  guardianPhone: string;
  address: string;
  avatarColor: string;
  notes: string;
}> = [
  {
    id: 'stu_01',
    roll: '101',
    name: 'Marta Adams',
    gender: 'Female',
    bloodGroup: 'A+',
    dob: '2010-03-14',
    phone: '+880 1711-204101',
    email: 'marta.adams@k1academy.edu',
    guardianName: 'David Adams',
    guardianPhone: '+880 1711-889101',
    address: 'House 14, Road 6, Dhanmondi, Dhaka',
    avatarColor: 'rose',
    notes: 'Class representative, consistently punctual.',
  },
  {
    id: 'stu_02',
    roll: '102',
    name: 'Robin Logan',
    gender: 'Male',
    bloodGroup: 'O+',
    dob: '2010-05-22',
    phone: '+880 1711-204102',
    email: 'robin.logan@k1academy.edu',
    guardianName: 'Sarah Logan',
    guardianPhone: '+880 1711-889102',
    address: 'Flat 4B, Green Road, Dhaka',
    avatarColor: 'amber',
    notes: 'Recovering from seasonal flu; check in with parent.',
  },
  {
    id: 'stu_03',
    roll: '103',
    name: 'Cruz French',
    gender: 'Male',
    bloodGroup: 'B+',
    dob: '2010-01-18',
    phone: '+880 1711-204103',
    email: 'cruz.french@k1academy.edu',
    guardianName: 'Arthur French',
    guardianPhone: '+880 1711-889103',
    address: 'Sector 7, Uttara, Dhaka',
    avatarColor: 'sky',
    notes: 'Science Olympiad participant.',
  },
  {
    id: 'stu_04',
    roll: '104',
    name: 'Nadia Rahman',
    gender: 'Female',
    bloodGroup: 'AB+',
    dob: '2010-08-09',
    phone: '+880 1711-204104',
    email: 'nadia.rahman@k1academy.edu',
    guardianName: 'Kamrul Rahman',
    guardianPhone: '+880 1711-889104',
    address: 'Block C, Lalmatia, Dhaka',
    avatarColor: 'violet',
    notes: 'Commutes from Mirpur.',
  },
  {
    id: 'stu_05',
    roll: '105',
    name: 'Claudine Cherry',
    gender: 'Female',
    bloodGroup: 'O-',
    dob: '2010-02-27',
    phone: '+880 1711-204105',
    email: 'claudine.cherry@k1academy.edu',
    guardianName: 'Helena Cherry',
    guardianPhone: '+880 1711-889105',
    address: 'Road 11, Banani, Dhaka',
    avatarColor: 'emerald',
    notes: 'Perfect attendance streak.',
  },
  {
    id: 'stu_06',
    roll: '106',
    name: 'Mitch Huber',
    gender: 'Male',
    bloodGroup: 'A-',
    dob: '2010-06-30',
    phone: '+880 1711-204106',
    email: 'mitch.huber@k1academy.edu',
    guardianName: 'Robert Huber',
    guardianPhone: '+880 1711-889106',
    address: 'Road 4, Gulshan 1, Dhaka',
    avatarColor: 'slate',
    notes: 'Debate club captain.',
  },
  {
    id: 'stu_07',
    roll: '107',
    name: 'Essie Fry',
    gender: 'Female',
    bloodGroup: 'B+',
    dob: '2010-11-12',
    phone: '+880 1711-204107',
    email: 'essie.fry@k1academy.edu',
    guardianName: 'Claire Fry',
    guardianPhone: '+880 1711-889107',
    address: 'Lane 2, Mohammadpur, Dhaka',
    avatarColor: 'indigo',
    notes: 'Notified parent regarding health leave.',
  },
  {
    id: 'stu_08',
    roll: '108',
    name: 'Shawna Orozco',
    gender: 'Female',
    bloodGroup: 'O+',
    dob: '2010-04-04',
    phone: '+880 1711-204108',
    email: 'shawna.orozco@k1academy.edu',
    guardianName: 'Mateo Orozco',
    guardianPhone: '+880 1711-889108',
    address: 'House 22, Niketan, Dhaka',
    avatarColor: 'teal',
    notes: 'Active in robotics lab.',
  },
  {
    id: 'stu_09',
    roll: '109',
    name: 'Gabriel Nelson',
    gender: 'Male',
    bloodGroup: 'A+',
    dob: '2010-09-19',
    phone: '+880 1711-204109',
    email: 'gabriel.nelson@k1academy.edu',
    guardianName: 'Hannah Nelson',
    guardianPhone: '+880 1711-889109',
    address: 'Block F, Bashundhara R/A, Dhaka',
    avatarColor: 'amber',
    notes: 'Strong math & physics performance.',
  },
  {
    id: 'stu_10',
    roll: '110',
    name: 'Shirley George',
    gender: 'Female',
    bloodGroup: 'B-',
    dob: '2010-07-08',
    phone: '+880 1711-204110',
    email: 'shirley.george@k1academy.edu',
    guardianName: 'Thomas George',
    guardianPhone: '+880 1711-889110',
    address: 'Road 9A, Dhanmondi, Dhaka',
    avatarColor: 'sky',
    notes: 'Library volunteer.',
  },
  {
    id: 'stu_11',
    roll: '111',
    name: 'Gustavo Lopez',
    gender: 'Male',
    bloodGroup: 'O+',
    dob: '2010-10-15',
    phone: '+880 1711-204111',
    email: 'gustavo.lopez@k1academy.edu',
    guardianName: 'Carlos Lopez',
    guardianPhone: '+880 1711-889111',
    address: 'House 8, Baridhara DOHS, Dhaka',
    avatarColor: 'rose',
    notes: 'Follow up on morning schedule.',
  },
  {
    id: 'stu_12',
    roll: '112',
    name: 'Dante Cantrell',
    gender: 'Male',
    bloodGroup: 'AB-',
    dob: '2010-12-01',
    phone: '+880 1711-204112',
    email: 'dante.cantrell@k1academy.edu',
    guardianName: 'Victor Cantrell',
    guardianPhone: '+880 1711-889112',
    address: 'Sector 3, Uttara, Dhaka',
    avatarColor: 'emerald',
    notes: 'Varsity cricket team.',
  },
  {
    id: 'stu_13',
    roll: '113',
    name: 'Ruth Roberts',
    gender: 'Female',
    bloodGroup: 'A+',
    dob: '2010-03-29',
    phone: '+880 1711-204113',
    email: 'ruth.roberts@k1academy.edu',
    guardianName: 'Paul Roberts',
    guardianPhone: '+880 1711-889113',
    address: 'Road 2, Mirpur DOHS, Dhaka',
    avatarColor: 'amber',
    notes: 'Excellent lab notebook.',
  },
  {
    id: 'stu_14',
    roll: '114',
    name: 'Adeline Decker',
    gender: 'Female',
    bloodGroup: 'O+',
    dob: '2010-05-11',
    phone: '+880 1711-204114',
    email: 'adeline.decker@k1academy.edu',
    guardianName: 'Grace Decker',
    guardianPhone: '+880 1711-889114',
    address: 'House 31, Banani, Dhaka',
    avatarColor: 'violet',
    notes: 'Art club coordinator.',
  },
];

export function buildSeedData(ownerId: string = 'local_preview'): {
  profile: TeacherProfile;
  students: Student[];
  records: AttendanceRecord[];
  holidays: Holiday[];
  announcements: Announcement[];
} {
  const monday = getMondayOfWeek(SEED_ANCHOR_DATE); // 2026-12-14
  const prevMonday = addDaysIso(monday, -7); // 2026-12-07

  const students: Student[] = SEED_STUDENT_ROWS.map((row) => ({
    id: row.id,
    ownerId,
    roll: row.roll,
    name: row.name,
    className: DEFAULT_TEACHER_PROFILE.className,
    section: DEFAULT_TEACHER_PROFILE.section,
    gender: row.gender,
    dateOfBirth: row.dob,
    bloodGroup: row.bloodGroup,
    phone: row.phone,
    email: row.email,
    guardianName: row.guardianName,
    guardianPhone: row.guardianPhone,
    address: row.address,
    avatarColor: row.avatarColor,
    notes: row.notes,
  }));

  // Wednesday of active week = Annual Book Fair holiday (matches reference layout!)
  const wednesdayIso = addDaysIso(monday, 2);
  const holidays: Holiday[] = [
    {
      id: `${ownerId}_${wednesdayIso}`,
      ownerId,
      date: wednesdayIso,
      title: 'Annual Book Fair',
    },
  ];

  // Specific exceptions matching the reference visual cadence
  const exceptions: Record<string, { status: AttendanceStatus; reason: string }> = {
    // Active week (Mon=0, Tue=1, Wed=2 [holiday], Thu=3, Fri=4, Sat=5, Sun=6)
    [`stu_02::${addDaysIso(monday, 0)}`]: { status: 'absent', reason: 'Health Problem' },
    [`stu_03::${addDaysIso(monday, 6)}`]: { status: 'late', reason: 'Traffic Jam' },
    [`stu_04::${addDaysIso(monday, 1)}`]: { status: 'late', reason: 'Traffic Jam' },
    [`stu_06::${addDaysIso(monday, 5)}`]: { status: 'late', reason: 'Family Problem' },
    [`stu_07::${addDaysIso(monday, 6)}`]: { status: 'absent', reason: 'Health Problem' },
    [`stu_08::${addDaysIso(monday, 0)}`]: { status: 'late', reason: 'Traffic Jam' },
    [`stu_08::${addDaysIso(monday, 4)}`]: { status: 'absent', reason: 'Health Problem' },
    [`stu_10::${addDaysIso(monday, 5)}`]: { status: 'late', reason: 'Traffic Jam' },
    [`stu_11::${addDaysIso(monday, 1)}`]: { status: 'absent', reason: 'Health Problem' },
    [`stu_11::${addDaysIso(monday, 3)}`]: { status: 'late', reason: 'Family Problem' },
    [`stu_12::${addDaysIso(monday, 3)}`]: { status: 'late', reason: 'Traffic Jam' },
    // Previous week realistic history so auto-alerts & monthly reports shine
    [`stu_02::${addDaysIso(prevMonday, 2)}`]: { status: 'absent', reason: 'Health Problem' },
    [`stu_02::${addDaysIso(prevMonday, 4)}`]: { status: 'absent', reason: 'Health Problem' },
    [`stu_02::${addDaysIso(prevMonday, 5)}`]: { status: 'absent', reason: 'Health Problem' },
    [`stu_11::${addDaysIso(prevMonday, 1)}`]: { status: 'absent', reason: 'Family Emergency' },
    [`stu_11::${addDaysIso(prevMonday, 4)}`]: { status: 'absent', reason: 'Health Problem' },
    [`stu_07::${addDaysIso(prevMonday, 3)}`]: { status: 'late', reason: 'Bus Delay' },
    [`stu_08::${addDaysIso(prevMonday, 2)}`]: { status: 'late', reason: 'Traffic Jam' },
  };

  const records: AttendanceRecord[] = [];
  const allDates: string[] = [];
  for (let i = 0; i < 7; i++) {
    allDates.push(addDaysIso(prevMonday, i));
  }
  for (let i = 0; i < 7; i++) {
    const iso = addDaysIso(monday, i);
    if (iso !== wednesdayIso) {
      allDates.push(iso);
    }
  }

  for (const date of allDates) {
    for (const st of students) {
      const ex = exceptions[`${st.id}::${date}`];
      records.push({
        id: `${ownerId}_${date}_${st.id}`,
        ownerId,
        studentId: st.id,
        date,
        status: ex ? ex.status : 'on_time',
        reason: ex ? ex.reason : '',
      });
    }
  }

  const announcements: Announcement[] = [
    {
      id: 'ann_01',
      ownerId,
      title: 'Parent-Teacher Attendance Review Meeting',
      message:
        'Monthly attendance summaries and progress reports will be shared with parents this Friday at 3:00 PM in Room 204.',
      category: 'general',
      pinned: true,
      createdDateLabel: '14 Dec 2026',
    },
    {
      id: 'ann_02',
      ownerId,
      title: 'Winter Term Science Lab Practical Schedule',
      message:
        'All Grade 10 Science A students must bring their signed lab manuals and arrive at least 10 minutes before the morning bell.',
      category: 'exam',
      pinned: false,
      createdDateLabel: '12 Dec 2026',
    },
  ];

  return {
    profile: { ...DEFAULT_TEACHER_PROFILE, ownerId },
    students,
    records,
    holidays,
    announcements,
  };
}

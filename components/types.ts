export type Role = "admin" | "teacher";
export interface Me { email: string; role: Role; name: string }
export interface Student { _id: string; name: string; roll: string; className?: string; guardianPhone?: string; createdAt?: string }
export interface Attendance { _id: string; studentId: string; date: string; status: "present" | "late" | "absent"; reason?: string; markedBy?: string }
export interface Announcement { _id: string; title: string; body?: string; pinned?: boolean; category?: string; createdAt: string; by?: string }
export interface Settings {
  schoolName: string; holidays?: string[]; academicYear?: string; lateThreshold?: number;
  notifySms?: boolean; autoReminder?: boolean; absenceFlag?: boolean;
}
export interface AppUser { _id: string; email: string; name: string; role: Role; active?: boolean; createdAt?: string }
export interface AuditEntry { _id: string; actor: string; action: string; detail?: string; createdAt: string }
export interface ErrorEntry { _id: string; where: string; message: string; createdAt: string }
export interface AppData {
  me: Me; students: Student[]; attendance: Attendance[]; announcements: Announcement[];
  settings: Settings; users: AppUser[]; audit: AuditEntry[]; errors: ErrorEntry[];
}
export interface Health {
  status: string; version?: string; db?: string;
  counts?: { students: number; attendance: number; users: number };
  uptimeSec?: number; responseMs?: number; time?: string; error?: string;
}
export type Lang = "en" | "bn";

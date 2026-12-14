import React, { useMemo } from 'react';
import {
  Edit3,
  Mail,
  MapPin,
  Phone,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { AttendanceRecord, Holiday, Student } from '../types/scholarly';
import {
  calculateStudentMetrics,
  formatShortDate,
} from '../utils/attendanceEngine';
import { Avatar } from './Avatar';

interface StudentDetailDrawerProps {
  student: Student | null;
  records: AttendanceRecord[];
  holidays: Holiday[];
  lowThreshold: number;
  onClose: () => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
}

export const StudentDetailDrawer: React.FC<StudentDetailDrawerProps> = ({
  student,
  records,
  holidays,
  lowThreshold,
  onClose,
  onEdit,
  onDelete,
}) => {
  const metrics = useMemo(() => {
    if (!student) return null;
    return calculateStudentMetrics(student.id, records, holidays, lowThreshold);
  }, [student, records, holidays, lowThreshold]);

  const recentHistory = useMemo(() => {
    if (!student) return [];
    return records
      .filter((r) => r.studentId === student.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 14);
  }, [student, records]);

  if (!student || !metrics) return null;

  const standingTone =
    metrics.standing === 'Excellent'
      ? 'text-[#067647]'
      : metrics.standing === 'At Risk'
        ? 'text-[#B42318]'
        : metrics.standing === 'Needs Attention'
          ? 'text-[#A15C07]'
          : 'text-[#344054]';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${student.name} profile details`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-[#ECEEF2] flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#F0F1F5] flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <Avatar name={student.name} color={student.avatarColor} size="lg" />
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg text-[#111318] truncate">
                {student.name}
              </h2>
              <p className="text-xs text-[#667085] mt-0.5 tabular-nums">
                Roll {student.roll} · {student.className} {student.section}
              </p>
              <p className={`text-xs font-semibold mt-1 ${standingTone}`}>
                {metrics.standing} · {metrics.attendanceRate}% Attendance
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student profile"
            className="p-2 rounded-xl text-[#667085] hover:bg-[#F5F6F8] hover:text-[#111318]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Auto-Generated Attendance Summary */}
          <div>
            <h3 className="text-xs font-semibold text-[#667085] mb-3">
              Auto-Generated Attendance Overview
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="bg-[#F8F9FB] rounded-xl p-3">
                <div className="font-display font-bold text-lg text-[#111318] tabular-nums">
                  {metrics.onTimeDays}
                </div>
                <div className="text-[11px] text-[#667085] mt-0.5">On time</div>
              </div>
              <div className="bg-[#FEFCE8] rounded-xl p-3">
                <div className="font-display font-bold text-lg text-[#6B580A] tabular-nums">
                  {metrics.lateDays}
                </div>
                <div className="text-[11px] text-[#85721C] mt-0.5">Late</div>
              </div>
              <div className="bg-[#FCEBEC] rounded-xl p-3">
                <div className="font-display font-bold text-lg text-[#912018] tabular-nums">
                  {metrics.absentDays}
                </div>
                <div className="text-[11px] text-[#B42318] mt-0.5">Absent</div>
              </div>
              <div className="bg-[#F8F9FB] rounded-xl p-3">
                <div className="font-display font-bold text-lg text-[#111318] tabular-nums">
                  {metrics.currentStreak}d
                </div>
                <div className="text-[11px] text-[#667085] mt-0.5">Streak</div>
              </div>
            </div>
          </div>

          {/* Student Information */}
          <div className="space-y-3 pt-4 border-t border-[#F0F1F5]">
            <h3 className="text-xs font-semibold text-[#667085]">Student Information</h3>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-[11.5px] text-[#8A909E]">Gender</dt>
                <dd className="text-[#111318] font-medium mt-0.5">{student.gender || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-[#8A909E]">Blood Group</dt>
                <dd className="text-[#111318] font-medium mt-0.5">{student.bloodGroup || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-[#8A909E]">Date of Birth</dt>
                <dd className="text-[#111318] font-medium mt-0.5 tabular-nums">
                  {student.dateOfBirth ? formatShortDate(student.dateOfBirth) : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-[#8A909E]">Punctuality</dt>
                <dd className="text-[#111318] font-medium mt-0.5 tabular-nums">
                  {metrics.punctualityRate}%
                </dd>
              </div>
            </dl>

            <div className="space-y-2 pt-2 text-[13px] text-[#344054]">
              {student.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#8A909E] shrink-0" />
                  <span className="tabular-nums">{student.phone}</span>
                </div>
              )}
              {student.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#8A909E] shrink-0" />
                  <span className="truncate">{student.email}</span>
                </div>
              )}
              {student.address && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#8A909E] shrink-0 mt-0.5" />
                  <span>{student.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Guardian Contact */}
          <div className="space-y-2 pt-4 border-t border-[#F0F1F5]">
            <h3 className="text-xs font-semibold text-[#667085]">Parent / Guardian</h3>
            <div className="bg-[#F8F9FB] rounded-xl p-3.5 space-y-1.5 text-[13px]">
              <div className="flex items-center gap-2 text-[#111318] font-medium">
                <User className="w-4 h-4 text-[#8A909E]" />
                <span>{student.guardianName || 'Not provided'}</span>
              </div>
              <div className="flex items-center gap-2 text-[#475467] tabular-nums">
                <Phone className="w-4 h-4 text-[#8A909E]" />
                <span>{student.guardianPhone || 'Not provided'}</span>
              </div>
            </div>
            {student.notes && (
              <p className="text-xs text-[#667085] pt-1 leading-relaxed">{student.notes}</p>
            )}
          </div>

          {/* Recent Attendance Log */}
          <div className="space-y-2.5 pt-4 border-t border-[#F0F1F5]">
            <h3 className="text-xs font-semibold text-[#667085]">Recent Attendance Log</h3>
            {recentHistory.length === 0 ? (
              <p className="text-xs text-[#8A909E]">No attendance recorded yet.</p>
            ) : (
              <div className="divide-y divide-[#F2F4F7] border border-[#ECEEF2] rounded-xl overflow-hidden">
                {recentHistory.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs bg-white"
                  >
                    <span className="font-mono text-[#475467] tabular-nums">
                      {formatShortDate(rec.date)}
                    </span>
                    <span
                      className={`font-medium ${
                        rec.status === 'on_time'
                          ? 'text-[#067647]'
                          : rec.status === 'late'
                            ? 'text-[#A15C07]'
                            : 'text-[#B42318]'
                      }`}
                    >
                      {rec.status === 'on_time'
                        ? 'On time'
                        : rec.status === 'late'
                          ? 'Late'
                          : 'Absent'}
                      {rec.reason ? ` · ${rec.reason}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Drawer Actions */}
        <div className="px-6 py-4 border-t border-[#F0F1F5] flex items-center justify-between gap-3 bg-white">
          <button
            type="button"
            onClick={() => onDelete(student)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#B42318] hover:bg-[#FCEBEC] transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove Student</span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(student)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111318] hover:bg-[#242834] text-white text-xs font-medium transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
};

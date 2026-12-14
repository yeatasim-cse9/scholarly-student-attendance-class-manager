import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  AttendanceRecord,
  Holiday,
  Student,
  TeacherProfile,
  WeekDayInfo,
} from '../types/scholarly';
import {
  calculateReasonBreakdown,
  calculateStudentMetrics,
  formatWeekRangeLabel,
  generateAttendanceCsv,
  MONTH_NAMES_LONG,
  sortStudents,
} from '../utils/attendanceEngine';
import { Avatar } from './Avatar';

interface ReportViewProps {
  students: Student[];
  records: AttendanceRecord[];
  holidays: Holiday[];
  weekDays: WeekDayInfo[];
  profile: TeacherProfile;
  onInspectStudent: (student: Student) => void;
}

type ReportScope = 'week' | 'month' | 'all';

export const ReportView: React.FC<ReportViewProps> = ({
  students,
  records,
  holidays,
  weekDays,
  profile,
  onInspectStudent,
}) => {
  const [scope, setScope] = useState<ReportScope>('all');

  const weekSet = useMemo(() => new Set(weekDays.map((d) => d.iso)), [weekDays]);
  const activeMonthPrefix = weekDays[0]?.iso.slice(0, 7) || '';
  const activeMonthLabel =
    weekDays[0] ? `${MONTH_NAMES_LONG[weekDays[0].monthIndex]} ${weekDays[0].year}` : '';

  const dateFilter = useMemo(() => {
    if (scope === 'week') return (iso: string) => weekSet.has(iso);
    if (scope === 'month') return (iso: string) => iso.startsWith(activeMonthPrefix);
    return undefined;
  }, [scope, weekSet, activeMonthPrefix]);

  const scopeLabel =
    scope === 'week'
      ? formatWeekRangeLabel(weekDays)
      : scope === 'month'
        ? activeMonthLabel
        : 'All Recorded Dates';

  const reportRows = useMemo(() => {
    const sorted = sortStudents(students, 'roll', 'asc');
    return sorted.map((student) => ({
      student,
      metrics: calculateStudentMetrics(
        student.id,
        records,
        holidays,
        profile.lowAttendanceThreshold,
        dateFilter,
      ),
    }));
  }, [students, records, holidays, profile.lowAttendanceThreshold, dateFilter]);

  const totals = useMemo(() => {
    let onTime = 0;
    let late = 0;
    let absent = 0;
    for (const r of reportRows) {
      onTime += r.metrics.onTimeDays;
      late += r.metrics.lateDays;
      absent += r.metrics.absentDays;
    }
    const all = onTime + late + absent;
    return {
      all,
      onTime,
      late,
      absent,
      presentPct: all > 0 ? Math.round(((onTime + late) / all) * 100) : 0,
      onTimePct: all > 0 ? Math.round((onTime / all) * 100) : 0,
      latePct: all > 0 ? Math.round((late / all) * 100) : 0,
      absentPct: all > 0 ? Math.round((absent / all) * 100) : 0,
    };
  }, [reportRows]);

  const scopedReasons = useMemo(() => {
    const filteredRecords = dateFilter ? records.filter((r) => dateFilter(r.date)) : records;
    return calculateReasonBreakdown(filteredRecords);
  }, [records, dateFilter]);

  const handleExportCsv = () => {
    const csv = generateAttendanceCsv(
      sortStudents(students, 'roll', 'asc'),
      records,
      holidays,
      profile.lowAttendanceThreshold,
      dateFilter,
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `k1-academy-attendance-${scope}-${activeMonthPrefix || 'report'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Scope Switcher & Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F6F7F9] rounded-xl max-w-full overflow-x-auto">
          {(
            [
              { id: 'week', label: 'Selected Week' },
              { id: 'month', label: activeMonthLabel || 'This Month' },
              { id: 'all', label: 'All Recorded' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScope(item.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                scope === item.id
                  ? 'bg-white text-[#111318] shadow-xs'
                  : 'text-[#667085] hover:text-[#111318]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E4E7EC] hover:bg-[#F8F9FB] text-xs font-medium text-[#344054] transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={students.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] hover:bg-[#242834] disabled:opacity-40 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Print-Friendly Report Header & Summary Strip */}
      <div className="bg-white border border-[#ECEEF2] rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#F0F1F5]">
          <div>
            <h2 className="font-display font-bold text-lg text-[#111318]">
              {profile.schoolName} — Attendance Report
            </h2>
            <p className="text-xs text-[#667085] mt-1">
              {profile.className} {profile.section} · Teacher: {profile.teacherName} · Period:{' '}
              <span className="font-medium text-[#111318]">{scopeLabel}</span>
            </p>
          </div>
          <div className="text-right text-xs text-[#667085] tabular-nums">
            <div>Academic Year {profile.academicYear}</div>
            <div>Minimum Target: {profile.lowAttendanceThreshold}%</div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 tabular-nums">
          <div>
            <div className="text-xs text-[#8A909E]">Overall Present</div>
            <div className="font-display font-bold text-2xl text-[#111318] mt-1">
              {totals.presentPct}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[#8A909E]">On Time</div>
            <div className="font-display font-bold text-2xl text-[#111318] mt-1">
              {totals.onTimePct}%{' '}
              <span className="text-xs font-normal text-[#8A909E]">({totals.onTime})</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-[#8A909E]">Late</div>
            <div className="font-display font-bold text-2xl text-[#A15C07] mt-1">
              {totals.latePct}%{' '}
              <span className="text-xs font-normal text-[#8A909E]">({totals.late})</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-[#8A909E]">Absent</div>
            <div className="font-display font-bold text-2xl text-[#B42318] mt-1">
              {totals.absentPct}%{' '}
              <span className="text-xs font-normal text-[#8A909E]">({totals.absent})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Auto-Generated Student Report Cards (< md) */}
      <div className="md:hidden space-y-2.5 no-print">
        {reportRows.length === 0 ? (
          <div className="bg-white border border-[#ECEEF2] rounded-2xl p-8 text-center text-sm text-[#667085]">
            No students found to generate report.
          </div>
        ) : (
          reportRows.map(({ student, metrics }) => {
            const standingClass =
              metrics.standing === 'Excellent'
                ? 'text-[#067647]'
                : metrics.standing === 'At Risk'
                  ? 'text-[#B42318]'
                  : metrics.standing === 'Needs Attention'
                    ? 'text-[#A15C07]'
                    : 'text-[#475467]';

            return (
              <button
                key={student.id}
                type="button"
                onClick={() => onInspectStudent(student)}
                className="w-full text-left bg-white border border-[#ECEEF2] rounded-2xl p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={student.name} color={student.avatarColor} size="sm" />
                    <div className="min-w-0 leading-tight">
                      <div className="font-semibold text-[13.5px] text-[#111318] truncate">
                        {student.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#8A909E] tabular-nums">
                        Roll {student.roll} · <span className={standingClass}>{metrics.standing}</span>
                      </div>
                    </div>
                  </div>
                  <div className="font-mono font-bold text-[15px] text-[#111318] tabular-nums shrink-0">
                    {metrics.attendanceRate}%
                  </div>
                </div>

                <div className="w-full h-1.5 rounded-full bg-[#F0F1F5] overflow-hidden">
                  <div
                    style={{ width: `${metrics.attendanceRate}%` }}
                    className={`h-full rounded-full ${
                      metrics.attendanceRate < profile.lowAttendanceThreshold
                        ? 'bg-[#D92D20]'
                        : 'bg-[#111318]'
                    }`}
                  />
                </div>

                <div className="flex items-center justify-between text-[11.5px] font-mono tabular-nums text-[#667085]">
                  <span>
                    <strong className="text-[#067647]">{metrics.onTimeDays}</strong> On time ·{' '}
                    <strong className="text-[#A15C07]">{metrics.lateDays}</strong> Late ·{' '}
                    <strong className="text-[#B42318]">{metrics.absentDays}</strong> Absent
                  </span>
                  <span className="font-sans text-[11px] truncate max-w-[110px]">
                    {metrics.topReason}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Auto-Generated Student Attendance Register Table (md+ and print) */}
      <div className="hidden md:block print:block bg-white border border-[#ECEEF2] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[#ECEEF2] text-left text-[12px] font-semibold text-[#667085]">
                <th scope="col" className="px-5 py-3.5">
                  Roll
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Student
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Tracked
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  On Time
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Late
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Absent
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Attendance %
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Standing
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Top Reason
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F1F5] text-sm tabular-nums">
              {reportRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-[#667085]">
                    No students found to generate report.
                  </td>
                </tr>
              ) : (
                reportRows.map(({ student, metrics }) => {
                  const standingClass =
                    metrics.standing === 'Excellent'
                      ? 'text-[#067647]'
                      : metrics.standing === 'At Risk'
                        ? 'text-[#B42318]'
                        : metrics.standing === 'Needs Attention'
                          ? 'text-[#A15C07]'
                          : 'text-[#475467]';

                  return (
                    <tr key={student.id} className="hover:bg-[#FAFAFC] transition-colors">
                      <td className="px-5 py-3 font-mono text-[13px] text-[#344054]">
                        {student.roll}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onInspectStudent(student)}
                          className="flex items-center gap-2.5 text-left hover:opacity-80"
                        >
                          <Avatar name={student.name} color={student.avatarColor} size="xs" />
                          <span className="font-medium text-[#111318] text-[13px]">
                            {student.name}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[13px] text-[#475467]">
                        {metrics.totalTrackedDays}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[13px] text-[#067647]">
                        {metrics.onTimeDays}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[13px] text-[#A15C07]">
                        {metrics.lateDays}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[13px] text-[#B42318]">
                        {metrics.absentDays}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2 justify-end">
                          <div className="w-16 h-1.5 rounded-full bg-[#F0F1F5] overflow-hidden hidden sm:block">
                            <div
                              style={{ width: `${metrics.attendanceRate}%` }}
                              className={`h-full rounded-full ${
                                metrics.attendanceRate < profile.lowAttendanceThreshold
                                  ? 'bg-[#D92D20]'
                                  : 'bg-[#111318]'
                              }`}
                            />
                          </div>
                          <span className="font-mono font-semibold text-[13px] text-[#111318]">
                            {metrics.attendanceRate}%
                          </span>
                        </div>
                      </td>
                      <td className={`px-4 py-3 text-[12.5px] font-medium ${standingClass}`}>
                        {metrics.standing}
                      </td>
                      <td className="px-5 py-3 text-[12.5px] text-[#667085]">
                        {metrics.topReason}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reason Breakdown Footer */}
      {scopedReasons.length > 0 && (
        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-6">
          <h3 className="font-display font-semibold text-sm text-[#111318] mb-3">
            Recorded Reasons Summary ({scopeLabel})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {scopedReasons.map((item) => (
              <div
                key={item.reason}
                className="px-4 py-3 rounded-xl bg-[#F8F9FB] flex items-center justify-between text-xs"
              >
                <span className="font-medium text-[#344054] truncate pr-2">{item.reason}</span>
                <span className="font-mono font-semibold text-[#111318] tabular-nums">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

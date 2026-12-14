import React, { useMemo } from 'react';
import { ArrowRight, CalendarCheck2, Plus } from 'lucide-react';
import {
  AttendanceRecord,
  Holiday,
  NavTab,
  Student,
  TeacherProfile,
  WeekDayInfo,
} from '../types/scholarly';
import {
  calculateDailyTrends,
  calculateReasonBreakdown,
  calculateStudentMetrics,
  calculateWeekSummary,
  formatWeekRangeLabel,
} from '../utils/attendanceEngine';
import { Avatar } from './Avatar';

interface DashboardViewProps {
  students: Student[];
  records: AttendanceRecord[];
  holidays: Holiday[];
  weekDays: WeekDayInfo[];
  profile: TeacherProfile;
  onNavigate: (tab: NavTab) => void;
  onOpenAddStudent: () => void;
  onInspectStudent: (student: Student) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  records,
  holidays,
  weekDays,
  profile,
  onNavigate,
  onOpenAddStudent,
  onInspectStudent,
}) => {
  const weekSummary = useMemo(
    () => calculateWeekSummary(students, weekDays, records, holidays),
    [students, weekDays, records, holidays],
  );

  const dailyTrends = useMemo(
    () => calculateDailyTrends(students, weekDays, records, holidays),
    [students, weekDays, records, holidays],
  );

  const studentStats = useMemo(
    () =>
      students.map((student) => ({
        student,
        metrics: calculateStudentMetrics(
          student.id,
          records,
          holidays,
          profile.lowAttendanceThreshold,
        ),
      })),
    [students, records, holidays, profile.lowAttendanceThreshold],
  );

  const attentionList = useMemo(
    () =>
      studentStats
        .filter(
          (item) =>
            item.metrics.standing === 'At Risk' ||
            item.metrics.standing === 'Needs Attention',
        )
        .sort((a, b) => a.metrics.attendanceRate - b.metrics.attendanceRate),
    [studentStats],
  );

  const topPunctual = useMemo(
    () =>
      [...studentStats]
        .sort(
          (a, b) =>
            b.metrics.punctualityRate - a.metrics.punctualityRate ||
            b.metrics.currentStreak - a.metrics.currentStreak,
        )
        .slice(0, 5),
    [studentStats],
  );

  const reasons = useMemo(() => calculateReasonBreakdown(records).slice(0, 4), [records]);

  const weeklyAttendanceRate =
    weekSummary.totalMarked > 0
      ? Math.round(
          ((weekSummary.onTimeCount + weekSummary.lateCount) / weekSummary.totalMarked) *
            100,
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Top Quick Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-[#667085]">
          <span className="font-semibold text-[#111318]">{profile.schoolName}</span>
          <span className="mx-2 text-[#D0D5DD]" aria-hidden="true">
            ·
          </span>
          <span>
            {profile.className} {profile.section}
          </span>
          <span className="mx-2 text-[#D0D5DD]" aria-hidden="true">
            ·
          </span>
          <span className="tabular-nums">{formatWeekRangeLabel(weekDays)}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenAddStudent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E4E7EC] hover:bg-[#F8F9FB] text-xs font-medium text-[#111318] transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] hover:bg-[#242834] text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <CalendarCheck2 className="w-3.5 h-3.5" />
            <span>Take Attendance</span>
          </button>
        </div>
      </div>

      {/* 4 Auto-Generated KPI Blocks (Flat, hairline-bordered, tabular numerals) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-5">
          <div className="text-xs font-medium text-[#667085]">Enrolled Students</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display font-bold text-3xl text-[#111318] tabular-nums">
              {students.length}
            </span>
            <span className="text-xs text-[#8A909E]">{profile.section}</span>
          </div>
        </div>

        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-5">
          <div className="text-xs font-medium text-[#667085]">Weekly Attendance</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display font-bold text-3xl text-[#111318] tabular-nums">
              {weeklyAttendanceRate}%
            </span>
            <span className="text-xs text-[#667085] tabular-nums">
              {weekSummary.onTimeCount + weekSummary.lateCount}/{weekSummary.totalMarked} present
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-5">
          <div className="text-xs font-medium text-[#667085]">On-Time Punctuality</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display font-bold text-3xl text-[#111318] tabular-nums">
              {weekSummary.onTimePct}%
            </span>
            <span className="text-xs text-[#667085] tabular-nums">
              {weekSummary.lateCount} late · {weekSummary.absentCount} absent
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-5">
          <div className="text-xs font-medium text-[#667085]">Needs Attention</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span
              className={`font-display font-bold text-3xl tabular-nums ${
                attentionList.length > 0 ? 'text-[#B42318]' : 'text-[#067647]'
              }`}
            >
              {attentionList.length}
            </span>
            <span className="text-xs text-[#8A909E] tabular-nums">
              Below {profile.lowAttendanceThreshold}% target
            </span>
          </div>
        </div>
      </div>

      {/* Main Chart + Absence Reasons Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 7-Day Auto-Generated Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-[#ECEEF2] rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="font-display font-semibold text-base text-[#111318]">
                Daily Attendance Breakdown
              </h2>
              <p className="text-xs text-[#8A909E] mt-0.5">
                Automatically calculated from your attendance marks ({formatWeekRangeLabel(weekDays)})
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#667085]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#111318]" aria-hidden="true" />
                On time
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#E5D34B]" aria-hidden="true" />
                Late
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#D92D20]" aria-hidden="true" />
                Absent
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-48 pt-4">
            {dailyTrends.map((pt) => {
              const total = Math.max(students.length, pt.onTime + pt.late + pt.absent, 1);
              const onTimeH = Math.round((pt.onTime / total) * 100);
              const lateH = Math.round((pt.late / total) * 100);
              const absentH = Math.round((pt.absent / total) * 100);

              return (
                <div key={pt.iso} className="flex flex-col items-center h-full justify-end">
                  {pt.isHoliday ? (
                    <>
                      <span className="text-[11px] font-mono text-[#8A909E] mb-1.5">
                        Off
                      </span>
                      <div className="w-full max-w-[44px] h-32 rounded-xl bg-[#F4F5F7] border border-dashed border-[#D0D5DD] flex items-center justify-center px-1 text-center">
                        <span className="text-[10px] font-medium text-[#667085] leading-tight">
                          Holiday
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] font-mono text-[#667085] tabular-nums mb-1.5">
                        {pt.presentPct}%
                      </span>
                      <div className="w-full max-w-[44px] h-32 bg-[#F6F7F9] rounded-xl overflow-hidden flex flex-col-reverse">
                        {onTimeH > 0 && (
                          <div
                            style={{ height: `${onTimeH}%` }}
                            className="bg-[#111318] transition-all"
                            title={`On time: ${pt.onTime}`}
                          />
                        )}
                        {lateH > 0 && (
                          <div
                            style={{ height: `${lateH}%` }}
                            className="bg-[#E5D34B] transition-all"
                            title={`Late: ${pt.late}`}
                          />
                        )}
                        {absentH > 0 && (
                          <div
                            style={{ height: `${absentH}%` }}
                            className="bg-[#D92D20] transition-all"
                            title={`Absent: ${pt.absent}`}
                          />
                        )}
                      </div>
                    </>
                  )}
                  <div className="mt-2 text-center leading-tight">
                    <div className="text-xs font-semibold text-[#111318]">{pt.label}</div>
                    <div className="text-[11px] font-mono text-[#8A909E] tabular-nums">
                      {pt.dayNumber}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Auto-Tallied Reason Summary */}
        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display font-semibold text-base text-[#111318]">
              Top Absence & Late Reasons
            </h2>
            <p className="text-xs text-[#8A909E] mt-0.5">
              Aggregated across all recorded days
            </p>

            <div className="mt-5 space-y-3.5">
              {reasons.length === 0 ? (
                <p className="text-xs text-[#8A909E] py-6">
                  No late or absent reasons recorded yet.
                </p>
              ) : (
                reasons.map((item) => {
                  const maxCount = reasons[0].count || 1;
                  const pctWidth = Math.round((item.count / maxCount) * 100);
                  return (
                    <div key={item.reason}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-[#344054] truncate pr-2">
                          {item.reason}
                        </span>
                        <span className="font-mono text-[#667085] tabular-nums shrink-0">
                          {item.count} {item.count === 1 ? 'case' : 'cases'}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F4F5F7] overflow-hidden">
                        <div
                          style={{ width: `${pctWidth}%` }}
                          className={`h-full rounded-full ${
                            item.status === 'absent' ? 'bg-[#D92D20]' : 'bg-[#E5D34B]'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111318] hover:underline underline-offset-4"
          >
            <span>Open full attendance report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Split: Needs Follow-Up vs Punctuality Leaders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Students Needing Attention */}
        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-base text-[#111318]">
                Students Needing Follow-Up
              </h2>
              <p className="text-xs text-[#8A909E] mt-0.5">
                Auto-flagged below {profile.lowAttendanceThreshold}% or consecutive absences
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('announcements')}
              className="text-xs font-medium text-[#344054] hover:text-[#111318] underline underline-offset-2"
            >
              Parent notices
            </button>
          </div>

          {attentionList.length === 0 ? (
            <p className="text-sm text-[#667085] py-6">
              Every student is currently meeting the {profile.lowAttendanceThreshold}% attendance goal.
            </p>
          ) : (
            <div className="divide-y divide-[#F0F1F5]">
              {attentionList.slice(0, 5).map(({ student, metrics }) => (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => onInspectStudent(student)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAFC] rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={student.name} color={student.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#111318] truncate">
                        {student.name}
                      </div>
                      <div className="text-xs text-[#8A909E] tabular-nums">
                        Roll {student.roll} · {metrics.absentDays} absent · {metrics.topReason}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="font-mono text-sm font-semibold text-[#B42318]">
                      {metrics.attendanceRate}%
                    </div>
                    <div className="text-[11px] text-[#B42318]">{metrics.standing}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Top Punctuality Leaders */}
        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-base text-[#111318]">
                Punctuality Leaders
              </h2>
              <p className="text-xs text-[#8A909E] mt-0.5">
                Highest on-time attendance consistency
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('students')}
              className="text-xs font-medium text-[#344054] hover:text-[#111318] underline underline-offset-2"
            >
              All students
            </button>
          </div>

          {topPunctual.length === 0 ? (
            <p className="text-sm text-[#667085] py-6">
              Add students and take attendance to populate punctuality rankings.
            </p>
          ) : (
            <div className="divide-y divide-[#F0F1F5]">
              {topPunctual.map(({ student, metrics }) => (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => onInspectStudent(student)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAFC] rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={student.name} color={student.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#111318] truncate">
                        {student.name}
                      </div>
                      <div className="text-xs text-[#8A909E] tabular-nums">
                        Roll {student.roll} · {metrics.currentStreak} day streak
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="font-mono text-sm font-semibold text-[#067647]">
                      {metrics.punctualityRate}%
                    </div>
                    <div className="text-[11px] text-[#667085]">On time</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

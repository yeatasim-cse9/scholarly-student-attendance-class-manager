import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CalendarOff,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  AttendanceRecord,
  AttendanceStatus,
  COMMON_REASONS,
  Holiday,
  LanguageCode,
  Student,
  WeekDayInfo,
} from '../types/scholarly';
import {
  buildAttendanceLookup,
  buildHolidayLookup,
  calculateStudentWeekRatio,
  calculateWeekSummary,
  formatShortDate,
  formatWeekRangeLabel,
  MONTH_NAMES_LONG,
  sortStudents,
} from '../utils/attendanceEngine';
import { t } from '../utils/i18n';
import { Avatar } from './Avatar';

interface AttendanceViewProps {
  students: Student[];
  records: AttendanceRecord[];
  holidays: Holiday[];
  weekDays: WeekDayInfo[];
  language: LanguageCode;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onSelectMonth: (monthIndex: number) => void;
  onJumpToday: () => void;
  onSetAttendance: (
    studentId: string,
    date: string,
    status: AttendanceStatus,
    reason: string,
  ) => void;
  onClearAttendance: (studentId: string, date: string) => void;
  onBulkMarkDay: (date: string, status: AttendanceStatus) => void;
  onBulkSetSelectedAttendance: (
    studentIds: string[],
    dates: string[],
    status: AttendanceStatus,
    reason: string,
  ) => void;
  onClearDay: (date: string) => void;
  onClearSelectedStudentsWeek: (studentIds: string[], dates: string[]) => void;
  onSetHoliday: (date: string, title: string) => void;
  onRemoveHoliday: (date: string) => void;
  onSelectStudentProfile: (student: Student) => void;
  onOpenAddStudent: () => void;
}

interface EditingCellState {
  student: Student;
  day: WeekDayInfo;
  status: AttendanceStatus;
  reason: string;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  students,
  records,
  holidays,
  weekDays,
  language,
  onPrevWeek,
  onNextWeek,
  onSelectMonth,
  onJumpToday,
  onSetAttendance,
  onClearAttendance,
  onBulkMarkDay,
  onBulkSetSelectedAttendance,
  onClearDay,
  onClearSelectedStudentsWeek,
  onSetHoliday,
  onRemoveHoliday,
  onSelectStudentProfile,
  onOpenAddStudent,
}) => {
  const [sortBy, setSortBy] = useState<'roll' | 'name'>('roll');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [quickCycleMode, setQuickCycleMode] = useState(false);
  const [editingCell, setEditingCell] = useState<EditingCellState | null>(null);
  const [activeDayMenu, setActiveDayMenu] = useState<WeekDayInfo | null>(null);
  const [holidayTitleDraft, setHolidayTitleDraft] = useState('');
  const [confirmClearSelected, setConfirmClearSelected] = useState(false);
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | 'all'>('all');
  const [mobileViewMode, setMobileViewMode] = useState<'daily' | 'grid'>('daily');
  const [mobileDayIso, setMobileDayIso] = useState<string>(weekDays[0]?.iso || '');
  const [bulkScope, setBulkScope] = useState<string>(weekDays[0]?.iso || 'full_week');

  const dayMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!weekDays.some((d) => d.iso === mobileDayIso)) {
      setMobileDayIso(weekDays[0]?.iso || '');
    }
    if (bulkScope !== 'full_week' && !weekDays.some((d) => d.iso === bulkScope)) {
      setBulkScope(weekDays[0]?.iso || 'full_week');
    }
  }, [weekDays, mobileDayIso, bulkScope]);

  const activeMobileDay = useMemo(
    () => weekDays.find((d) => d.iso === mobileDayIso) || weekDays[0],
    [weekDays, mobileDayIso],
  );

  // Sync default bulk scope when switching mobile day in Daily mode
  const handleSelectMobileDay = (iso: string) => {
    setMobileDayIso(iso);
    setBulkScope(iso);
  };

  const sortedStudents = useMemo(
    () => sortStudents(students, sortBy, sortDir),
    [students, sortBy, sortDir],
  );

  const recordMap = useMemo(() => buildAttendanceLookup(records), [records]);
  const holidayMap = useMemo(() => buildHolidayLookup(holidays), [holidays]);

  const summary = useMemo(
    () => calculateWeekSummary(students, weekDays, records, holidays),
    [students, weekDays, records, holidays],
  );

  const visibleStudents = useMemo(() => {
    if (statusFilter === 'all') return sortedStudents;
    return sortedStudents.filter((st) =>
      weekDays.some((day) => {
        if (holidayMap.has(day.iso)) return false;
        const rec = recordMap.get(`${st.id}::${day.iso}`);
        return rec?.status === statusFilter;
      }),
    );
  }, [sortedStudents, statusFilter, weekDays, holidayMap, recordMap]);

  const activeMonthIndex = weekDays[0]?.monthIndex ?? new Date().getMonth();
  const weekRangeLabel = formatWeekRangeLabel(weekDays);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (dayMenuRef.current && !dayMenuRef.current.contains(e.target as Node)) {
        setActiveDayMenu(null);
      }
    };
    if (activeDayMenu) {
      document.addEventListener('mousedown', onOutsideClick);
    }
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, [activeDayMenu]);

  const toggleSort = () => {
    if (sortBy === 'roll' && sortDir === 'asc') {
      setSortBy('name');
      setSortDir('asc');
    } else if (sortBy === 'name' && sortDir === 'asc') {
      setSortBy('name');
      setSortDir('desc');
    } else {
      setSortBy('roll');
      setSortDir('asc');
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === visibleStudents.length && visibleStudents.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleStudents.map((s) => s.id)));
    }
    setConfirmClearSelected(false);
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setConfirmClearSelected(false);
  };

  const handleCellClick = (student: Student, day: WeekDayInfo) => {
    const existing = recordMap.get(`${student.id}::${day.iso}`);
    if (quickCycleMode) {
      const order: AttendanceStatus[] = ['on_time', 'late', 'absent'];
      const currentIdx = existing ? order.indexOf(existing.status) : -1;
      const nextStatus = order[(currentIdx + 1) % order.length];
      const defaultReason =
        nextStatus === 'late'
          ? 'Traffic Jam'
          : nextStatus === 'absent'
            ? 'Health Problem'
            : '';
      onSetAttendance(student.id, day.iso, nextStatus, defaultReason);
      return;
    }

    setEditingCell({
      student,
      day,
      status: existing?.status || 'on_time',
      reason: existing?.reason || '',
    });
  };

  const openDayActions = (day: WeekDayInfo) => {
    const existingHoliday = holidayMap.get(day.iso);
    setHolidayTitleDraft(existingHoliday?.title || '');
    setActiveDayMenu(day);
  };

  const handleSaveCellEdit = () => {
    if (!editingCell) return;
    const cleanReason =
      editingCell.status === 'on_time' ? '' : editingCell.reason.trim();
    onSetAttendance(
      editingCell.student.id,
      editingCell.day.iso,
      editingCell.status,
      cleanReason,
    );
    setEditingCell(null);
  };

  const handleQuickPickStatus = (status: AttendanceStatus) => {
    if (!editingCell) return;
    if (status === 'on_time') {
      onSetAttendance(editingCell.student.id, editingCell.day.iso, 'on_time', '');
      setEditingCell(null);
    } else {
      setEditingCell((prev) => (prev ? { ...prev, status } : null));
    }
  };

  const resolveBulkDates = (): string[] => {
    if (bulkScope === 'full_week') {
      return weekDays.map((d) => d.iso);
    }
    return [bulkScope || activeMobileDay?.iso || weekDays[0]?.iso].filter(Boolean);
  };

  const handleApplyBulkStatus = (status: AttendanceStatus) => {
    if (selectedIds.size === 0) return;
    const dates = resolveBulkDates();
    const defaultReason =
      status === 'late' ? 'Traffic Jam' : status === 'absent' ? 'Health Problem' : '';
    onBulkSetSelectedAttendance(Array.from(selectedIds), dates, status, defaultReason);
    setSelectedIds(new Set());
    setConfirmClearSelected(false);
  };

  const handleConfirmBulkClear = () => {
    if (selectedIds.size === 0) return;
    const dates = resolveBulkDates();
    onClearSelectedStudentsWeek(Array.from(selectedIds), dates);
    setSelectedIds(new Set());
    setConfirmClearSelected(false);
  };

  const allVisibleSelected =
    visibleStudents.length > 0 &&
    visibleStudents.every((st) => selectedIds.has(st.id));

  return (
    <div className={`space-y-3.5 md:space-y-4 ${selectedIds.size > 0 ? 'pb-36 md:pb-0' : ''}`}>
      {/* Mobile-First Controls Header (< md) */}
      <div className="md:hidden space-y-3">
        {/* Row 1: Compact Week Switcher + Daily/Grid Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center bg-[#111318] text-white rounded-full p-0.5 pl-1 pr-1 shadow-xs min-w-0">
            <button
              type="button"
              onClick={onPrevWeek}
              aria-label="Previous week"
              className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-1.5 text-[12px] font-medium tabular-nums truncate">
              {weekRangeLabel}
            </span>
            <button
              type="button"
              onClick={onNextWeek}
              aria-label="Next week"
              className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div
            role="group"
            aria-label="Mobile attendance view mode"
            className="inline-flex items-center p-0.5 bg-white border border-[#ECEEF2] rounded-full shrink-0"
          >
            <button
              type="button"
              onClick={() => setMobileViewMode('daily')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                mobileViewMode === 'daily'
                  ? 'bg-[#111318] text-white'
                  : 'text-[#667085]'
              }`}
            >
              <List className="w-3 h-3" aria-hidden="true" />
              <span>Daily</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileViewMode('grid')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                mobileViewMode === 'grid'
                  ? 'bg-[#111318] text-white'
                  : 'text-[#667085]'
              }`}
            >
              <LayoutGrid className="w-3 h-3" aria-hidden="true" />
              <span>Grid</span>
            </button>
          </div>
        </div>

        {/* Row 2: 4-Tile Compact Weekly Summary Strip */}
        <div className="grid grid-cols-4 gap-1.5 tabular-nums">
          <button
            type="button"
            onClick={() =>
              setStatusFilter((prev) => (prev === 'on_time' ? 'all' : 'on_time'))
            }
            className={`rounded-xl px-2 py-2 text-left border transition-colors ${
              statusFilter === 'on_time'
                ? 'bg-[#FDF4F5] border-[#E79AA7]'
                : 'bg-white border-[#ECEEF2]'
            }`}
          >
            <div className="flex items-center gap-1 text-[10px] text-[#667085]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F1AEB8] shrink-0" />
              <span className="truncate">{t(language, 'onTime')}</span>
            </div>
            <div className="font-display font-bold text-[15px] text-[#111318] leading-tight mt-0.5">
              {summary.onTimePct}%
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter((prev) => (prev === 'late' ? 'all' : 'late'))
            }
            className={`rounded-xl px-2 py-2 text-left border transition-colors ${
              statusFilter === 'late'
                ? 'bg-[#FEFCE8] border-[#E5D34B]'
                : 'bg-white border-[#ECEEF2]'
            }`}
          >
            <div className="flex items-center gap-1 text-[10px] text-[#667085]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E5D34B] shrink-0" />
              <span className="truncate">{t(language, 'late')}</span>
            </div>
            <div className="font-display font-bold text-[15px] text-[#A15C07] leading-tight mt-0.5">
              {summary.latePct}%
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter((prev) => (prev === 'absent' ? 'all' : 'absent'))
            }
            className={`rounded-xl px-2 py-2 text-left border transition-colors ${
              statusFilter === 'absent'
                ? 'bg-[#FCEBEC] border-[#D92D20]'
                : 'bg-white border-[#ECEEF2]'
            }`}
          >
            <div className="flex items-center gap-1 text-[10px] text-[#667085]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D92D20] shrink-0" />
              <span className="truncate">{t(language, 'absent')}</span>
            </div>
            <div className="font-display font-bold text-[15px] text-[#B42318] leading-tight mt-0.5">
              {summary.absentPct}%
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`rounded-xl px-2 py-2 text-left border transition-colors ${
              statusFilter === 'all'
                ? 'bg-[#F4F5F7] border-[#D0D5DD]'
                : 'bg-white border-[#ECEEF2]'
            }`}
          >
            <div className="flex items-center gap-1 text-[10px] text-[#667085]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#344054] shrink-0" />
              <span className="truncate">{t(language, 'holiday')}</span>
            </div>
            <div className="font-display font-bold text-[15px] text-[#111318] leading-tight mt-0.5">
              {summary.holidayDays}d
            </div>
          </button>
        </div>

        {/* Row 3: 7-Day Selector Strip (when in Daily Roll-Call mode) */}
        {mobileViewMode === 'daily' && activeMobileDay && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-7 gap-1">
              {weekDays.map((day) => {
                const isSelected = day.iso === activeMobileDay.iso;
                const isHol = holidayMap.has(day.iso);
                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => handleSelectMobileDay(day.iso)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border transition-all tabular-nums ${
                      isSelected
                        ? 'bg-[#111318] border-[#111318] text-white shadow-xs'
                        : isHol
                          ? 'bg-[#F4F5F7] border-[#E4E7EC] text-[#475467]'
                          : 'bg-white border-[#ECEEF2] text-[#344054]'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-medium ${
                        isSelected ? 'text-white/75' : 'text-[#8A909E]'
                      }`}
                    >
                      {day.weekdayShort}
                    </span>
                    <span className="font-display font-bold text-[13.5px] leading-tight mt-0.5">
                      {day.dayNumber}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full mt-1 ${
                        isHol
                          ? isSelected
                            ? 'bg-white/80'
                            : 'bg-[#344054]'
                          : 'bg-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Active Day Quick Action + Multi-Select Bar */}
            <div className="flex items-center justify-between gap-2 bg-white border border-[#ECEEF2] rounded-2xl px-3 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <label className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-[#F4F5F7] cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    aria-label="Select all students in daily view"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] cursor-pointer"
                  />
                </label>
                <div className="min-w-0">
                  <div className="font-display font-bold text-[13px] text-[#111318] truncate">
                    {activeMobileDay.weekdayLong}, {formatShortDate(activeMobileDay.iso)}
                  </div>
                  <div className="text-[11px] text-[#8A909E] truncate">
                    {selectedIds.size > 0
                      ? `${selectedIds.size} selected for bulk action`
                      : holidayMap.has(activeMobileDay.iso)
                        ? `Holiday · ${holidayMap.get(activeMobileDay.iso)?.title}`
                        : `${visibleStudents.length} students · Tap checkboxes to bulk mark`}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!holidayMap.has(activeMobileDay.iso) && students.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onBulkMarkDay(activeMobileDay.iso, 'on_time')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#111318] text-white text-[11px] font-medium whitespace-nowrap"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>All On Time</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openDayActions(activeMobileDay)}
                  aria-label={`Manage ${activeMobileDay.weekdayLong} options`}
                  className="px-2.5 py-1.5 rounded-full border border-[#E4E7EC] bg-[#F8F9FB] text-[#344054] text-[11px] font-medium whitespace-nowrap"
                >
                  {holidayMap.has(activeMobileDay.iso) ? 'Edit' : 'Holiday'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop & Tablet Controls Bar (>= md) matching reference screenshot */}
      <div className="hidden md:flex flex-wrap items-center justify-between gap-3">
        {/* Left: Dark Date Range Pill + Month Dropdown */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center bg-[#111318] text-white rounded-full p-1 pl-1.5 pr-1.5 shadow-xs">
            <button
              type="button"
              onClick={onPrevWeek}
              aria-label="Previous week"
              className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-2 px-2.5 text-[13px] font-medium tabular-nums whitespace-nowrap">
              <Calendar className="w-3.5 h-3.5 text-white/80 shrink-0" aria-hidden="true" />
              <span>{weekRangeLabel}</span>
            </div>

            <button
              type="button"
              onClick={onNextWeek}
              aria-label="Next week"
              className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <select
              aria-label="Select month"
              value={activeMonthIndex}
              onChange={(e) => onSelectMonth(Number(e.target.value))}
              className="appearance-none bg-[#F6F7F9] hover:bg-[#ECEEF2] border border-transparent focus:border-[#111318] rounded-full pl-4 pr-8 py-2 text-[13px] font-medium text-[#344054] cursor-pointer focus:outline-none transition-colors"
            >
              {MONTH_NAMES_LONG.map((mName, idx) => (
                <option key={mName} value={idx}>
                  {mName}
                </option>
              ))}
            </select>
            <ChevronRight className="w-3.5 h-3.5 text-[#667085] rotate-90 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>

          <button
            type="button"
            onClick={onJumpToday}
            className="px-3 py-2 rounded-full text-[12.5px] font-medium text-[#667085] hover:text-[#111318] hover:bg-[#F6F7F9] transition-colors whitespace-nowrap"
          >
            This Week
          </button>
        </div>

        {/* Right: Auto-Calculated Legend Summary + Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            data-testid="week-summary-bar"
            className="inline-flex flex-wrap items-center gap-1 bg-white border border-[#ECEEF2] rounded-2xl sm:rounded-full px-2 py-1 text-[12px] tabular-nums"
          >
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-[#F4F5F7] text-[#111318] font-medium'
                  : 'text-[#667085] hover:text-[#111318]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#344054]" aria-hidden="true" />
              <span>
                {t(language, 'holiday')}
                {summary.holidayDays > 0 ? ` ${summary.holidayDays}d` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === 'on_time' ? 'all' : 'on_time'))
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors whitespace-nowrap ${
                statusFilter === 'on_time'
                  ? 'bg-[#FDF4F5] text-[#111318] font-semibold'
                  : 'text-[#475467] hover:bg-[#F8F9FB]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#F1AEB8]" aria-hidden="true" />
              <span>
                {t(language, 'onTime')} {summary.onTimePct}%
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === 'late' ? 'all' : 'late'))
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors whitespace-nowrap ${
                statusFilter === 'late'
                  ? 'bg-[#FEFCE8] text-[#111318] font-semibold'
                  : 'text-[#475467] hover:bg-[#F8F9FB]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#E5D34B]" aria-hidden="true" />
              <span>
                {t(language, 'late')} {summary.latePct}%
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === 'absent' ? 'all' : 'absent'))
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors whitespace-nowrap ${
                statusFilter === 'absent'
                  ? 'bg-[#FCEBEC] text-[#111318] font-semibold'
                  : 'text-[#475467] hover:bg-[#F8F9FB]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#D92D20]" aria-hidden="true" />
              <span>
                {t(language, 'absent')} {summary.absentPct}%
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setQuickCycleMode((v) => !v)}
            aria-pressed={quickCycleMode}
            aria-label={
              quickCycleMode
                ? 'Disable quick tap cycle mode'
                : 'Enable quick tap cycle mode'
            }
            title={
              quickCycleMode
                ? 'Quick Tap Mode ON (1-click cycles On time / Late / Absent)'
                : 'Enable Quick Tap Mode'
            }
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
              quickCycleMode
                ? 'bg-[#111318] border-[#111318] text-white'
                : 'bg-white border-[#ECEEF2] text-[#667085] hover:text-[#111318] hover:border-[#D0D5DD]'
            }`}
          >
            <Pencil className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={selectedIds.size === 0}
            onClick={() => setConfirmClearSelected(true)}
            aria-label="Clear selected students week attendance"
            title={
              selectedIds.size > 0
                ? `Clear this week's marks for ${selectedIds.size} selected student(s)`
                : 'Select students with checkboxes to clear marks'
            }
            className="w-9 h-9 rounded-full border border-[#ECEEF2] bg-white flex items-center justify-center text-[#667085] hover:text-[#D92D20] hover:border-[#F9C6C2] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Contextual Mode / Desktop Bulk Action Bar */}
      {quickCycleMode && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#F8F9FB] border border-[#ECEEF2] text-xs text-[#344054]">
          <span>
            <strong className="font-semibold text-[#111318]">Quick Tap Mode active:</strong>{' '}
            Click any cell to cycle instantly through On time → Late → Absent.
          </span>
          <button
            type="button"
            onClick={() => setQuickCycleMode(false)}
            className="font-medium text-[#111318] underline underline-offset-2 whitespace-nowrap"
          >
            Switch to detailed editor
          </button>
        </div>
      )}

      {/* Desktop Multi-Select Bulk Action Bar (>= md) */}
      {selectedIds.size > 0 && (
        <div
          role="region"
          aria-label="Bulk attendance actions"
          className="hidden md:flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#111318] text-white shadow-sm"
        >
          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold tabular-nums">
              {selectedIds.size} student{selectedIds.size === 1 ? '' : 's'} selected
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <label htmlFor="desktop-bulk-scope" className="text-white/75">
              Apply to:
            </label>
            <select
              id="desktop-bulk-scope"
              value={bulkScope}
              onChange={(e) => setBulkScope(e.target.value)}
              className="bg-white/10 hover:bg-white/15 text-white text-xs font-medium rounded-lg px-2.5 py-1.5 border border-white/15 focus:outline-none focus:border-white/40 cursor-pointer"
            >
              {weekDays.map((day) => {
                const isHol = holidayMap.has(day.iso);
                return (
                  <option
                    key={day.iso}
                    value={day.iso}
                    disabled={isHol}
                    className="text-[#111318] bg-white"
                  >
                    {day.weekdayShort} {day.dayNumber}
                    {isHol ? ' (Holiday)' : ''}
                  </option>
                );
              })}
              <option value="full_week" className="text-[#111318] bg-white">
                All working days ({weekRangeLabel})
              </option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleApplyBulkStatus('on_time')}
              className="px-3 py-1.5 rounded-lg bg-[#FDF4F5] hover:bg-[#FBE6E9] text-[#111318] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Mark {t(language, 'onTime')}
            </button>
            <button
              type="button"
              onClick={() => handleApplyBulkStatus('late')}
              className="px-3 py-1.5 rounded-lg bg-[#FEFCE8] hover:bg-[#FDF5BE] text-[#6B580A] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Mark {t(language, 'late')}
            </button>
            <button
              type="button"
              onClick={() => handleApplyBulkStatus('absent')}
              className="px-3 py-1.5 rounded-lg bg-[#FCEBEC] hover:bg-[#FAD6D8] text-[#912018] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Mark {t(language, 'absent')}
            </button>

            {confirmClearSelected ? (
              <div className="inline-flex items-center gap-1.5 ml-1">
                <button
                  type="button"
                  onClick={handleConfirmBulkClear}
                  className="px-3 py-1.5 rounded-lg bg-[#D92D20] hover:bg-[#B42318] text-white text-xs font-semibold whitespace-nowrap"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearSelected(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearSelected(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSelectedIds(new Set());
                setConfirmClearSelected(false);
              }}
              aria-label="Clear student selection"
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors ml-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Attendance Matrix Table */}
      {students.length === 0 ? (
        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F6F7F9] flex items-center justify-center mx-auto mb-3 text-[#667085]">
            <Calendar className="w-6 h-6" />
          </div>
          <h2 className="font-display font-semibold text-base text-[#111318]">
            No students enrolled yet
          </h2>
          <p className="text-sm text-[#667085] mt-1 max-w-sm mx-auto">
            Add your first student with their name and roll number to start taking daily attendance.
          </p>
          <button
            type="button"
            onClick={onOpenAddStudent}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111318] text-white text-sm font-medium hover:bg-[#242834] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add First Student
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Daily Roll-Call Cards (< md when Daily mode active) */}
          {mobileViewMode === 'daily' && activeMobileDay && (
            <div className="md:hidden space-y-2.5">
              {holidayMap.has(activeMobileDay.iso) ? (
                <div className="bg-white border border-[#ECEEF2] rounded-2xl p-8 text-center">
                  <div className="w-11 h-11 rounded-2xl bg-[#F4F5F7] text-[#344054] flex items-center justify-center mx-auto mb-3">
                    <CalendarOff className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#111318]">
                    {t(language, 'holiday')}
                  </h3>
                  <p className="text-sm text-[#667085] mt-1">
                    {holidayMap.get(activeMobileDay.iso)?.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => openDayActions(activeMobileDay)}
                    className="mt-4 px-4 py-2 rounded-full border border-[#E4E7EC] bg-[#F8F9FB] text-xs font-semibold text-[#111318]"
                  >
                    Edit or Remove Holiday
                  </button>
                </div>
              ) : visibleStudents.length === 0 ? (
                <div className="bg-white border border-[#ECEEF2] rounded-2xl p-8 text-center text-sm text-[#667085]">
                  No students match the selected filter.{' '}
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className="text-[#111318] font-semibold underline underline-offset-2"
                  >
                    Show all
                  </button>
                </div>
              ) : (
                visibleStudents.map((student) => {
                  const rec = recordMap.get(`${student.id}::${activeMobileDay.iso}`);
                  const currentStatus = rec?.status;
                  const isSelected = selectedIds.has(student.id);

                  return (
                    <div
                      key={student.id}
                      className={`rounded-2xl p-3.5 border transition-all shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${
                        isSelected
                          ? 'bg-[#FAFAFC] border-[#111318] ring-1 ring-[#111318]'
                          : 'bg-white border-[#ECEEF2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <label className="inline-flex items-center justify-center w-8 h-8 -ml-1 rounded-lg hover:bg-[#F4F5F7] cursor-pointer shrink-0">
                            <input
                              type="checkbox"
                              aria-label={`Select ${student.name}`}
                              checked={isSelected}
                              onChange={() => toggleSelectOne(student.id)}
                              className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] cursor-pointer"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => onSelectStudentProfile(student)}
                            className="flex items-center gap-2.5 min-w-0 text-left"
                          >
                            <Avatar
                              name={student.name}
                              color={student.avatarColor}
                              size="sm"
                            />
                            <div className="min-w-0 leading-tight">
                              <div className="text-[13.5px] font-semibold text-[#111318] truncate">
                                {student.name}
                              </div>
                              <div className="text-[11px] font-mono text-[#8A909E] tabular-nums mt-0.5">
                                Roll {student.roll}
                              </div>
                            </div>
                          </button>
                        </div>

                        {currentStatus && currentStatus !== 'on_time' && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingCell({
                                student,
                                day: activeMobileDay,
                                status: currentStatus,
                                reason: rec?.reason || '',
                              })
                            }
                            className="shrink-0 px-2.5 py-1 rounded-lg bg-[#F6F7F9] text-[11px] font-medium text-[#475467] max-w-[120px] truncate"
                          >
                            {rec?.reason || '+ Reason'}
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() =>
                            onSetAttendance(student.id, activeMobileDay.iso, 'on_time', '')
                          }
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all ${
                            currentStatus === 'on_time'
                              ? 'bg-[#FDF4F5] border-[#E79AA7] text-[#111318] shadow-2xs'
                              : 'bg-[#FAFAFC] border-[#ECEEF2] text-[#667085]'
                          }`}
                        >
                          {t(language, 'onTime')}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (currentStatus === 'late') {
                              setEditingCell({
                                student,
                                day: activeMobileDay,
                                status: 'late',
                                reason: rec?.reason || '',
                              });
                            } else {
                              onSetAttendance(
                                student.id,
                                activeMobileDay.iso,
                                'late',
                                rec?.reason || 'Traffic Jam',
                              );
                            }
                          }}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all ${
                            currentStatus === 'late'
                              ? 'bg-[#FEFCE8] border-[#E5D34B] text-[#6B580A] shadow-2xs'
                              : 'bg-[#FAFAFC] border-[#ECEEF2] text-[#667085]'
                          }`}
                        >
                          {t(language, 'late')}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (currentStatus === 'absent') {
                              setEditingCell({
                                student,
                                day: activeMobileDay,
                                status: 'absent',
                                reason: rec?.reason || '',
                              });
                            } else {
                              onSetAttendance(
                                student.id,
                                activeMobileDay.iso,
                                'absent',
                                rec?.reason || 'Health Problem',
                              );
                            }
                          }}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all ${
                            currentStatus === 'absent'
                              ? 'bg-[#FCEBEC] border-[#D92D20] text-[#912018] shadow-2xs'
                              : 'bg-[#FAFAFC] border-[#ECEEF2] text-[#667085]'
                          }`}
                        >
                          {t(language, 'absent')}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Redesigned Mobile 7-Day Visual Tile Grid (< md when Grid mode active — zero horizontal scroll) */}
          {mobileViewMode === 'grid' && (
            <div className="md:hidden space-y-2.5" data-testid="mobile-attendance-grid">
              {/* Mobile Grid Controls Strip: Select All + Quick Tap + Sort */}
              <div className="flex items-center justify-between gap-2 bg-white border border-[#ECEEF2] rounded-2xl px-3 py-2">
                <label className="inline-flex items-center gap-2 cursor-pointer min-w-0 py-1">
                  <input
                    type="checkbox"
                    aria-label="Select all students in mobile grid"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] cursor-pointer shrink-0"
                  />
                  <span className="text-[12.5px] font-semibold text-[#111318] truncate">
                    {selectedIds.size > 0
                      ? `${selectedIds.size} selected`
                      : `Select all (${visibleStudents.length})`}
                  </span>
                </label>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuickCycleMode((v) => !v)}
                    aria-pressed={quickCycleMode}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium border transition-colors whitespace-nowrap ${
                      quickCycleMode
                        ? 'bg-[#111318] border-[#111318] text-white'
                        : 'bg-[#F8F9FB] border-[#E4E7EC] text-[#475467]'
                    }`}
                  >
                    <Pencil className="w-3 h-3" aria-hidden="true" />
                    <span>{quickCycleMode ? 'Quick Tap ON' : 'Quick Tap'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleSort}
                    aria-label={`Sort students (currently ${sortBy})`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium border border-[#E4E7EC] bg-[#F8F9FB] text-[#475467] whitespace-nowrap"
                  >
                    <ChevronsUpDown className="w-3 h-3" aria-hidden="true" />
                    <span>{sortBy === 'roll' ? 'Roll' : 'Name'}</span>
                  </button>
                </div>
              </div>

              {/* Clean Unboxed Status Legend */}
              <div className="flex items-center justify-between px-1 text-[11px] text-[#667085] tabular-nums">
                <div className="flex items-center gap-2.5">
                  <span>
                    <strong className="text-[#111318]">P</strong> On time
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    <strong className="text-[#A15C07]">L</strong> Late
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    <strong className="text-[#B42318]">A</strong> Absent
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    <strong className="text-[#475467]">H</strong> Holiday
                  </span>
                </div>
              </div>

              {/* 7-Column Interactive Day Header Strip */}
              <div className="bg-white border border-[#ECEEF2] rounded-2xl p-2">
                <div className="grid grid-cols-7 gap-1.5">
                  {weekDays.map((day) => {
                    const holiday = holidayMap.get(day.iso);
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => openDayActions(day)}
                        aria-label={`Manage ${day.weekdayLong} ${day.dayNumber}${holiday ? ` (Holiday: ${holiday.title})` : ''}`}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-center transition-colors tabular-nums ${
                          holiday
                            ? 'bg-[#F2F4F7] text-[#344054]'
                            : 'hover:bg-[#F6F7F9] text-[#111318]'
                        }`}
                      >
                        <span className="text-[10px] font-medium text-[#8A909E] leading-none">
                          {day.weekdayShort.slice(0, 2)}
                        </span>
                        <span className="font-display font-bold text-[12.5px] leading-tight mt-0.5">
                          {day.dayNumber}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Student 7-Day Visual Tile Cards */}
              {visibleStudents.length === 0 ? (
                <div className="bg-white border border-[#ECEEF2] rounded-2xl p-8 text-center text-sm text-[#667085]">
                  No students match the selected filter.{' '}
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className="text-[#111318] font-semibold underline underline-offset-2"
                  >
                    Show all
                  </button>
                </div>
              ) : (
                visibleStudents.map((student) => {
                  const isSelected = selectedIds.has(student.id);
                  const ratio = calculateStudentWeekRatio(
                    student.id,
                    weekDays,
                    recordMap,
                    holidayMap,
                  );

                  return (
                    <div
                      key={student.id}
                      className={`rounded-2xl p-3 border transition-all shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${
                        isSelected
                          ? 'bg-[#FAFAFC] border-[#111318] ring-1 ring-[#111318]'
                          : 'bg-white border-[#ECEEF2]'
                      }`}
                    >
                      {/* Student Row Header */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <label className="inline-flex items-center justify-center w-8 h-8 -ml-1 rounded-lg hover:bg-[#F4F5F7] cursor-pointer shrink-0">
                            <input
                              type="checkbox"
                              aria-label={`Select ${student.name}`}
                              checked={isSelected}
                              onChange={() => toggleSelectOne(student.id)}
                              className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] cursor-pointer"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => onSelectStudentProfile(student)}
                            className="flex items-center gap-2 min-w-0 text-left"
                          >
                            <Avatar
                              name={student.name}
                              color={student.avatarColor}
                              size="sm"
                            />
                            <div className="min-w-0 leading-tight">
                              <div className="text-[13.5px] font-semibold text-[#111318] truncate">
                                {student.name}
                              </div>
                              <div className="text-[11px] font-mono text-[#8A909E] tabular-nums">
                                Roll {student.roll}
                              </div>
                            </div>
                          </button>
                        </div>

                        <div className="text-right shrink-0 font-mono tabular-nums leading-tight">
                          <div className="text-[12.5px] font-bold text-[#111318]">
                            {ratio.markedCount > 0 ? `${ratio.pct}%` : '—'}
                          </div>
                          <div className="text-[10.5px] text-[#8A909E]">
                            {ratio.presentCount}/{ratio.workingDays}d
                          </div>
                        </div>
                      </div>

                      {/* 7-Day Visual Status Tile Grid */}
                      <div className="grid grid-cols-7 gap-1.5 mt-2.5">
                        {weekDays.map((day) => {
                          const holiday = holidayMap.get(day.iso);
                          if (holiday) {
                            return (
                              <button
                                key={day.iso}
                                type="button"
                                onClick={() => openDayActions(day)}
                                aria-label={`${student.name} ${day.weekdayLong} ${day.dayNumber}: Holiday (${holiday.title})`}
                                className="h-11 rounded-xl border border-[#E4E7EC] bg-[#F2F4F7] text-[#475467] flex flex-col items-center justify-center active:scale-95 transition-transform"
                              >
                                <span className="text-[9.5px] font-medium text-[#8A909E] leading-none">
                                  {day.weekdayShort[0]}
                                </span>
                                <span className="text-[12px] font-bold leading-tight mt-0.5">
                                  H
                                </span>
                              </button>
                            );
                          }

                          const rec = recordMap.get(`${student.id}::${day.iso}`);
                          let tileStyle =
                            'bg-[#FAFAFC] border-dashed border-[#D0D5DD] text-[#98A2B3]';
                          let code = '·';
                          let statusName = 'Unmarked';

                          if (rec?.status === 'on_time') {
                            tileStyle = 'bg-[#FDF4F5] border-[#E79AA7] text-[#111318]';
                            code = 'P';
                            statusName = 'On time';
                          } else if (rec?.status === 'late') {
                            tileStyle = 'bg-[#FEFCE8] border-[#E5D34B] text-[#854D0E]';
                            code = 'L';
                            statusName = 'Late';
                          } else if (rec?.status === 'absent') {
                            tileStyle = 'bg-[#FCEBEC] border-[#D92D20] text-[#B42318]';
                            code = 'A';
                            statusName = 'Absent';
                          }

                          return (
                            <button
                              key={day.iso}
                              type="button"
                              onClick={() => handleCellClick(student, day)}
                              aria-label={`${student.name} ${day.weekdayLong} ${day.dayNumber}: ${statusName}${rec?.reason ? ` (${rec.reason})` : ''}`}
                              className={`h-11 rounded-xl border flex flex-col items-center justify-center active:scale-95 transition-all ${tileStyle}`}
                            >
                              <span className="text-[9.5px] font-medium opacity-70 leading-none">
                                {day.weekdayShort[0]}
                              </span>
                              <span className="text-[12px] font-bold leading-tight mt-0.5">
                                {code}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Full 7-Day Matrix Table (Desktop & Tablet >= md) */}
          <div className="hidden md:block bg-white border border-[#ECEEF2] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[980px]">
              <thead>
                <tr className="border-b border-[#ECEEF2] bg-white">
                  <th
                    scope="col"
                    className="sticky left-0 z-20 bg-white text-left px-2.5 sm:px-4 py-3.5 w-[156px] min-w-[156px] sm:w-[235px] sm:min-w-[225px] border-r border-[#F0F1F5]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          aria-label="Select all visible students"
                          checked={
                            visibleStudents.length > 0 &&
                            selectedIds.size === visibleStudents.length
                          }
                          onChange={toggleSelectAll}
                          className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] cursor-pointer"
                        />
                        <span className="text-[12.5px] font-semibold text-[#344054]">
                          {t(language, 'studentProfile')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={toggleSort}
                        aria-label={`Sort students (currently ${sortBy} ${sortDir})`}
                        title={`Sorted by ${sortBy} (${sortDir})`}
                        className="p-1 rounded-md text-[#8A909E] hover:text-[#111318] hover:bg-[#F5F6F8] transition-colors"
                      >
                        <ChevronsUpDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>

                  {weekDays.map((day) => {
                    const holiday = holidayMap.get(day.iso);
                    return (
                      <th
                        key={day.iso}
                        scope="col"
                        className="text-center px-2 py-3 min-w-[116px] border-r last:border-r-0 border-[#F0F1F5] relative"
                      >
                        <button
                          type="button"
                          onClick={() => openDayActions(day)}
                          aria-label={`Manage ${day.weekdayLong} ${day.dayNumber}${holiday ? ` (Holiday: ${holiday.title})` : ''}`}
                          className="w-full py-1 px-1.5 rounded-xl hover:bg-[#F6F7F9] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111318]"
                        >
                          <div className="font-display font-bold text-[14px] text-[#111318] tabular-nums leading-tight">
                            {day.dayNumber}
                          </div>
                          <div className="text-[11.5px] font-normal text-[#8A909E] mt-0.5">
                            {day.weekdayLong}
                          </div>
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0F1F5]">
                {visibleStudents.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-sm text-[#667085]">
                      No students match the selected filter.{' '}
                      <button
                        type="button"
                        onClick={() => setStatusFilter('all')}
                        className="text-[#111318] font-medium underline underline-offset-2"
                      >
                        Show all students
                      </button>
                    </td>
                  </tr>
                ) : (
                  visibleStudents.map((student, rowIdx) => {
                    const isChecked = selectedIds.has(student.id);
                    return (
                      <tr
                        key={student.id}
                        className="group hover:bg-[#FAFAFC] transition-colors"
                      >
                        {/* Student Profile Cell */}
                        <td className="sticky left-0 z-10 bg-white group-hover:bg-[#FAFAFC] px-2.5 sm:px-4 py-2 border-r border-[#F0F1F5]">
                          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              aria-label={`Select ${student.name}`}
                              checked={isChecked}
                              onChange={() => toggleSelectOne(student.id)}
                              className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] shrink-0 cursor-pointer"
                            />
                            <button
                              type="button"
                              onClick={() => onSelectStudentProfile(student)}
                              className="flex items-center gap-2 sm:gap-2.5 min-w-0 text-left hover:opacity-85 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111318] rounded-lg pr-1"
                            >
                              <Avatar
                                name={student.name}
                                color={student.avatarColor}
                                size="sm"
                                className="hidden sm:inline-flex"
                              />
                              <div className="min-w-0 leading-tight">
                                <div className="text-[12.5px] sm:text-[13px] font-medium text-[#111318] truncate max-w-[104px] sm:max-w-[138px]">
                                  {student.name}
                                </div>
                                <div className="text-[11px] font-mono text-[#98A2B3] tabular-nums">
                                  Roll {student.roll}
                                </div>
                              </div>
                            </button>
                          </div>
                        </td>

                        {/* 7 Daily Attendance Cells */}
                        {weekDays.map((day) => {
                          const holiday = holidayMap.get(day.iso);

                          // Full vertical Holiday spanning column (exact reference signature!)
                          if (holiday) {
                            if (rowIdx > 0) return null;
                            return (
                              <td
                                key={day.iso}
                                rowSpan={visibleStudents.length}
                                className="p-0 align-top border-r last:border-r-0 border-[#ECEEF2] bg-[#F4F5F7] border-l-2 border-l-[#344054]"
                              >
                                <button
                                  type="button"
                                  onClick={() => openDayActions(day)}
                                  aria-label={`Edit holiday ${holiday.title} on ${day.weekdayLong} ${day.dayNumber}`}
                                  className="w-full h-full min-h-[180px] flex flex-col items-center justify-start pt-8 px-2.5 text-center hover:bg-[#ECEEF2]/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111318]"
                                >
                                  <span className="text-[12.5px] font-medium text-[#475467]">
                                    {t(language, 'holiday')}
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className="w-6 border-t border-dashed border-[#98A2B3] my-2.5"
                                  />
                                  <span className="text-[11.5px] text-[#667085] leading-snug">
                                    ({holiday.title})
                                  </span>
                                </button>
                              </td>
                            );
                          }

                          const rec = recordMap.get(`${student.id}::${day.iso}`);
                          let cellClasses =
                            'bg-white hover:bg-[#F8F9FB] text-[#98A2B3] border-l-2 border-l-transparent';
                          let labelText = '';
                          let reasonText = '';

                          if (rec?.status === 'on_time') {
                            cellClasses =
                              'bg-[#FDF4F5] hover:bg-[#FBE6E9] text-[#475467] border-l-2 border-l-[#F2C6CD]';
                            labelText = t(language, 'onTime');
                          } else if (rec?.status === 'late') {
                            cellClasses =
                              'bg-[#FEFCE8] hover:bg-[#FDF5BE] text-[#6B580A] border-l-2 border-l-[#E6D44C]';
                            labelText = t(language, 'late');
                            reasonText = rec.reason;
                          } else if (rec?.status === 'absent') {
                            cellClasses =
                              'bg-[#FCEBEC] hover:bg-[#FAD6D8] text-[#912018] border-l-[3px] border-l-[#D92D20]';
                            labelText = t(language, 'absent');
                            reasonText = rec.reason;
                          }

                          return (
                            <td
                              key={day.iso}
                              className="p-0 border-r last:border-r-0 border-[#F0F1F5] h-[48px]"
                            >
                              <button
                                type="button"
                                onClick={() => handleCellClick(student, day)}
                                aria-label={`${student.name} ${day.weekdayLong} ${day.dayNumber}: ${
                                  labelText || 'Unmarked'
                                }${reasonText ? ` (${reasonText})` : ''}`}
                                className={`w-full h-full min-h-[48px] px-2 py-1 flex flex-col items-center justify-center text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111318] ${cellClasses}`}
                              >
                                {labelText ? (
                                  <>
                                    <span className="text-[12px] font-medium leading-tight">
                                      {labelText}
                                    </span>
                                    {reasonText && (
                                      <span className="text-[10.5px] opacity-80 leading-tight mt-0.5 line-clamp-1">
                                        ({reasonText})
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <span className="text-[11px] opacity-0 group-hover:opacity-100 text-[#98A2B3] transition-opacity">
                                    + Mark
                                  </span>
                                )}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          </div>
        </>
      )}

      {/* Day Header Management Modal (Mark All On Time / Set Holiday / Clear Day) */}
      {activeDayMenu && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Manage ${activeDayMenu.weekdayLong} ${activeDayMenu.dayNumber}`}
        >
          <div
            ref={dayMenuRef}
            className="bg-white border border-[#ECEEF2] rounded-2xl w-full max-w-sm shadow-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base text-[#111318]">
                  {activeDayMenu.weekdayLong}, {formatShortDate(activeDayMenu.iso)}
                </h3>
                <p className="text-xs text-[#8A909E]">
                  Bulk attendance actions & holiday settings
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDayMenu(null)}
                aria-label="Close day actions"
                className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F5F6F8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!holidayMap.has(activeDayMenu.iso) && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    onBulkMarkDay(activeDayMenu.iso, 'on_time');
                    setActiveDayMenu(null);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#111318] hover:bg-[#242834] text-white text-sm font-medium transition-colors"
                >
                  <CheckCheck className="w-4 h-4" />
                  <span>{t(language, 'markAllOnTime')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClearDay(activeDayMenu.iso);
                    setActiveDayMenu(null);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-[#E4E7EC] hover:bg-[#F8F9FB] text-sm font-medium text-[#475467] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear all marks for this day</span>
                </button>
              </div>
            )}

            <div className="pt-3 border-t border-[#F0F1F5] space-y-2.5">
              <label
                htmlFor="holiday-title-input"
                className="block text-xs font-semibold text-[#344054]"
              >
                {holidayMap.has(activeDayMenu.iso)
                  ? 'Update Holiday Title'
                  : 'Mark Day as School Holiday'}
              </label>
              <input
                id="holiday-title-input"
                type="text"
                value={holidayTitleDraft}
                onChange={(e) => setHolidayTitleDraft(e.target.value)}
                placeholder="e.g. Annual Book Fair, Victory Day"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSetHoliday(
                      activeDayMenu.iso,
                      holidayTitleDraft.trim() || 'School Holiday',
                    );
                    setActiveDayMenu(null);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#F4F5F7] hover:bg-[#E4E7EC] text-[#111318] text-xs font-semibold transition-colors"
                >
                  <CalendarOff className="w-3.5 h-3.5" />
                  <span>
                    {holidayMap.has(activeDayMenu.iso)
                      ? 'Save Holiday'
                      : t(language, 'setHoliday')}
                  </span>
                </button>

                {holidayMap.has(activeDayMenu.iso) && (
                  <button
                    type="button"
                    onClick={() => {
                      onRemoveHoliday(activeDayMenu.iso);
                      setActiveDayMenu(null);
                    }}
                    className="py-2 px-3 rounded-xl bg-[#FCEBEC] hover:bg-[#FAD6D8] text-[#B42318] text-xs font-semibold transition-colors"
                  >
                    {t(language, 'removeHoliday')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Cell Editor Modal */}
      {editingCell && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Mark attendance for ${editingCell.student.name}`}
        >
          <div className="bg-white border border-[#ECEEF2] rounded-2xl w-full max-w-md shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  name={editingCell.student.name}
                  color={editingCell.student.avatarColor}
                  size="md"
                />
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base text-[#111318] truncate">
                    {editingCell.student.name}
                  </h3>
                  <p className="text-xs text-[#667085] tabular-nums">
                    Roll {editingCell.student.roll} · {editingCell.day.weekdayLong},{' '}
                    {formatShortDate(editingCell.day.iso)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                aria-label="Close attendance editor"
                className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F5F6F8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3 Primary Status Buttons */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickPickStatus('on_time')}
                className={`py-3 px-2 rounded-xl border text-center text-xs font-semibold transition-all ${
                  editingCell.status === 'on_time'
                    ? 'bg-[#FDF4F5] border-[#E79AA7] text-[#111318] ring-2 ring-[#111318]/10'
                    : 'bg-white border-[#E4E7EC] text-[#475467] hover:bg-[#F8F9FB]'
                }`}
              >
                On time
              </button>

              <button
                type="button"
                onClick={() => handleQuickPickStatus('late')}
                className={`py-3 px-2 rounded-xl border text-center text-xs font-semibold transition-all ${
                  editingCell.status === 'late'
                    ? 'bg-[#FEFCE8] border-[#E5D34B] text-[#5C4D07] ring-2 ring-[#E5D34B]/30'
                    : 'bg-white border-[#E4E7EC] text-[#475467] hover:bg-[#F8F9FB]'
                }`}
              >
                Late
              </button>

              <button
                type="button"
                onClick={() => handleQuickPickStatus('absent')}
                className={`py-3 px-2 rounded-xl border text-center text-xs font-semibold transition-all ${
                  editingCell.status === 'absent'
                    ? 'bg-[#FCEBEC] border-[#D92D20] text-[#912018] ring-2 ring-[#D92D20]/20'
                    : 'bg-white border-[#E4E7EC] text-[#475467] hover:bg-[#F8F9FB]'
                }`}
              >
                Absent
              </button>
            </div>

            {/* Optional Reason Selector when Late or Absent */}
            {editingCell.status !== 'on_time' && (
              <div className="space-y-2.5 pt-1">
                <label
                  htmlFor="attendance-reason-input"
                  className="block text-xs font-semibold text-[#344054]"
                >
                  Reason (optional)
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {COMMON_REASONS[editingCell.status].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setEditingCell((prev) =>
                          prev ? { ...prev, reason: preset } : null,
                        )
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        editingCell.reason === preset
                          ? 'bg-[#111318] text-white border-[#111318]'
                          : 'bg-[#F8F9FB] text-[#475467] border-[#E4E7EC] hover:border-[#98A2B3]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <input
                  id="attendance-reason-input"
                  type="text"
                  value={editingCell.reason}
                  onChange={(e) =>
                    setEditingCell((prev) =>
                      prev ? { ...prev, reason: e.target.value } : null,
                    )
                  }
                  placeholder="Or type a custom reason..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
                />
              </div>
            )}

            {/* Footer Controls */}
            <div className="flex items-center justify-between pt-3 border-t border-[#F0F1F5]">
              <button
                type="button"
                onClick={() => {
                  onClearAttendance(editingCell.student.id, editingCell.day.iso);
                  setEditingCell(null);
                }}
                className="text-xs font-medium text-[#667085] hover:text-[#D92D20] transition-colors"
              >
                Clear mark
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCell(null)}
                  className="px-3.5 py-2 rounded-xl border border-[#E4E7EC] text-xs font-medium text-[#344054] hover:bg-[#F8F9FB]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveCellEdit}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111318] hover:bg-[#242834] text-white text-xs font-medium transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Attendance</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Floating Bulk Action Tray (< md, thumb-zone above bottom nav) */}
      {selectedIds.size > 0 && (
        <div
          role="region"
          aria-label="Mobile bulk attendance actions"
          className="md:hidden fixed bottom-[72px] inset-x-3 z-40 bg-[#111318] text-white rounded-2xl p-3 shadow-xl border border-white/10 space-y-2.5 no-print"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display font-bold text-[12.5px] tabular-nums whitespace-nowrap">
                {selectedIds.size} selected
              </span>
              <select
                aria-label="Select target day for bulk attendance"
                value={bulkScope}
                onChange={(e) => setBulkScope(e.target.value)}
                className="bg-white/12 text-white text-[11.5px] font-medium rounded-lg px-2 py-1 border border-white/15 focus:outline-none max-w-[155px] truncate"
              >
                {weekDays.map((day) => {
                  const isHol = holidayMap.has(day.iso);
                  return (
                    <option
                      key={day.iso}
                      value={day.iso}
                      disabled={isHol}
                      className="text-[#111318] bg-white"
                    >
                      {day.weekdayShort} {day.dayNumber}
                      {isHol ? ' (Holiday)' : ''}
                    </option>
                  );
                })}
                <option value="full_week" className="text-[#111318] bg-white">
                  All working days
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedIds(new Set());
                setConfirmClearSelected(false);
              }}
              aria-label="Clear mobile selection"
              className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {confirmClearSelected ? (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11.5px] text-white/85">
                Clear marks for {selectedIds.size} student{selectedIds.size === 1 ? '' : 's'}?
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmClearSelected(false)}
                  className="px-3 py-1.5 rounded-xl bg-white/12 text-white text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBulkClear}
                  className="px-3 py-1.5 rounded-xl bg-[#D92D20] text-white text-xs font-semibold"
                >
                  Confirm
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => handleApplyBulkStatus('on_time')}
                className="py-2 px-1.5 rounded-xl bg-[#FDF4F5] text-[#111318] text-[11.5px] font-semibold active:scale-95 transition-transform whitespace-nowrap"
              >
                {t(language, 'onTime')}
              </button>
              <button
                type="button"
                onClick={() => handleApplyBulkStatus('late')}
                className="py-2 px-1.5 rounded-xl bg-[#FEFCE8] text-[#6B580A] text-[11.5px] font-semibold active:scale-95 transition-transform whitespace-nowrap"
              >
                {t(language, 'late')}
              </button>
              <button
                type="button"
                onClick={() => handleApplyBulkStatus('absent')}
                className="py-2 px-1.5 rounded-xl bg-[#FCEBEC] text-[#912018] text-[11.5px] font-semibold active:scale-95 transition-transform whitespace-nowrap"
              >
                {t(language, 'absent')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearSelected(true)}
                className="py-2 px-1.5 rounded-xl bg-white/12 text-white text-[11.5px] font-medium active:scale-95 transition-transform whitespace-nowrap"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};


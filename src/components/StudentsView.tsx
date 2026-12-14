import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  Edit3,
  Eye,
  LayoutGrid,
  List,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { AttendanceRecord, AttendanceStatus, Holiday, Student } from '../types/scholarly';
import { calculateStudentMetrics, sortStudents } from '../utils/attendanceEngine';
import { Avatar } from './Avatar';

interface StudentsViewProps {
  students: Student[];
  records: AttendanceRecord[];
  holidays: Holiday[];
  lowThreshold: number;
  onAddStudent: () => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (student: Student) => void;
  onBulkDeleteStudents: (students: Student[]) => void;
  onBulkMarkToday: (studentIds: string[], status: AttendanceStatus) => void;
  onExportSelectedCsv: (students: Student[]) => void;
  onInspectStudent: (student: Student) => void;
}

export const StudentsView: React.FC<StudentsViewProps> = ({
  students,
  records,
  holidays,
  lowThreshold,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onBulkDeleteStudents,
  onBulkMarkToday,
  onExportSelectedCsv,
  onInspectStudent,
}) => {
  const [standingFilter, setStandingFilter] = useState<'all' | 'Excellent' | 'Good' | 'At Risk'>(
    'all',
  );
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [mobileLayout, setMobileLayout] = useState<'grid' | 'list'>('grid');

  const enriched = useMemo(() => {
    const sorted = sortStudents(students, 'roll', 'asc');
    return sorted.map((student) => ({
      student,
      metrics: calculateStudentMetrics(student.id, records, holidays, lowThreshold),
    }));
  }, [students, records, holidays, lowThreshold]);

  const filtered = useMemo(() => {
    if (standingFilter === 'all') return enriched;
    if (standingFilter === 'At Risk') {
      return enriched.filter(
        (item) =>
          item.metrics.standing === 'At Risk' || item.metrics.standing === 'Needs Attention',
      );
    }
    return enriched.filter((item) => item.metrics.standing === standingFilter);
  }, [enriched, standingFilter]);

  const selectedStudents = useMemo(
    () => students.filter((s) => selectedIds.has(s.id)),
    [students, selectedIds],
  );

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((item) => selectedIds.has(item.student.id));

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setConfirmBulkDelete(false);
  };

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((item) => item.student.id)));
    }
    setConfirmBulkDelete(false);
  };

  const handleBulkMark = (status: AttendanceStatus) => {
    if (selectedStudents.length === 0) return;
    onBulkMarkToday(
      selectedStudents.map((s) => s.id),
      status,
    );
    setSelectedIds(new Set());
    setConfirmBulkDelete(false);
  };

  const handleConfirmBulkRemove = () => {
    if (selectedStudents.length === 0) return;
    onBulkDeleteStudents(selectedStudents);
    setSelectedIds(new Set());
    setConfirmBulkDelete(false);
  };

  return (
    <div className={`space-y-4 md:space-y-5 ${selectedIds.size > 0 ? 'pb-36 md:pb-0' : ''}`}>
      {/* Top Action & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex items-center gap-1 p-1 bg-white md:bg-[#F6F7F9] border border-[#ECEEF2] md:border-transparent rounded-xl max-w-full overflow-x-auto">
          {(
            [
              { id: 'all', label: `All (${students.length})` },
              { id: 'Excellent', label: 'Excellent' },
              { id: 'Good', label: 'Good' },
              { id: 'At Risk', label: 'Needs Attention' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStandingFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                standingFilter === tab.id
                  ? 'bg-[#111318] md:bg-white text-white md:text-[#111318] shadow-xs'
                  : 'text-[#667085] hover:text-[#111318]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Grid / List Toggle */}
          <div
            role="group"
            aria-label="Mobile students layout"
            className="md:hidden inline-flex items-center p-0.5 bg-white border border-[#ECEEF2] rounded-full"
          >
            <button
              type="button"
              onClick={() => setMobileLayout('grid')}
              aria-label="Grid layout"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-colors ${
                mobileLayout === 'grid'
                  ? 'bg-[#111318] text-white'
                  : 'text-[#667085]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileLayout('list')}
              aria-label="List layout"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-colors ${
                mobileLayout === 'list'
                  ? 'bg-[#111318] text-white'
                  : 'text-[#667085]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onAddStudent}
            className="inline-flex items-center gap-1.5 px-3.5 md:px-4 py-2 md:py-2.5 rounded-full bg-[#111318] hover:bg-[#242834] text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Desktop Bulk Action Bar (>= md) */}
      {selectedStudents.length > 0 && (
        <div
          role="region"
          aria-label="Bulk student actions"
          className="hidden md:flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#111318] text-white shadow-sm"
        >
          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold tabular-nums">
              {selectedStudents.length} student{selectedStudents.length === 1 ? '' : 's'} selected
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleBulkMark('on_time')}
              className="px-3 py-1.5 rounded-lg bg-[#FDF4F5] hover:bg-[#FBE6E9] text-[#111318] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Mark On time
            </button>
            <button
              type="button"
              onClick={() => handleBulkMark('absent')}
              className="px-3 py-1.5 rounded-lg bg-[#FCEBEC] hover:bg-[#FAD6D8] text-[#912018] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Mark Absent
            </button>
            <button
              type="button"
              onClick={() => onExportSelectedCsv(selectedStudents)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            {confirmBulkDelete ? (
              <div className="inline-flex items-center gap-1.5 ml-1">
                <button
                  type="button"
                  onClick={handleConfirmBulkRemove}
                  className="px-3 py-1.5 rounded-lg bg-[#D92D20] hover:bg-[#B42318] text-white text-xs font-semibold whitespace-nowrap"
                >
                  Confirm Remove ({selectedStudents.length})
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmBulkDelete(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmBulkDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/12 hover:bg-[#D92D20] text-white text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSelectedIds(new Set());
                setConfirmBulkDelete(false);
              }}
              aria-label="Clear selected students"
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors ml-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Directory Table & Mobile Grid/List */}
      {students.length === 0 ? (
        <div className="bg-white border border-[#ECEEF2] rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F6F7F9] flex items-center justify-center mx-auto mb-3 text-[#667085]">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="font-display font-semibold text-base text-[#111318]">
            Your student roster is empty
          </h2>
          <p className="text-sm text-[#667085] mt-1 max-w-sm mx-auto">
            Add student names, roll numbers, and guardian contacts here. Attendance grids and reports generate automatically.
          </p>
          <button
            type="button"
            onClick={onAddStudent}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111318] text-white text-sm font-medium hover:bg-[#242834]"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Student</span>
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Multi-Select Strip (< md) */}
          <div className="md:hidden flex items-center justify-between bg-white border border-[#ECEEF2] rounded-2xl px-3 py-2">
            <label className="inline-flex items-center gap-2 cursor-pointer py-0.5">
              <input
                type="checkbox"
                aria-label="Select all students"
                checked={allFilteredSelected}
                onChange={toggleSelectAll}
                className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] cursor-pointer"
              />
              <span className="text-xs font-semibold text-[#111318]">
                {selectedIds.size > 0
                  ? `${selectedIds.size} selected`
                  : `Select all (${filtered.length})`}
              </span>
            </label>
            <span className="text-[11px] text-[#8A909E]">
              Tap checkboxes for bulk actions
            </span>
          </div>

          {/* Mobile 2-Column Compact Visual Grid (< md when Grid layout active) */}
          {mobileLayout === 'grid' && (
            <div className="md:hidden grid grid-cols-2 gap-2.5" data-testid="mobile-students-grid">
              {filtered.map(({ student, metrics }) => {
                const isSelected = selectedIds.has(student.id);
                const standingTone =
                  metrics.standing === 'Excellent'
                    ? 'text-[#067647]'
                    : metrics.standing === 'At Risk'
                      ? 'text-[#B42318]'
                      : metrics.standing === 'Needs Attention'
                        ? 'text-[#A15C07]'
                        : 'text-[#667085]';

                return (
                  <div
                    key={student.id}
                    className={`rounded-2xl p-3 border transition-all flex flex-col justify-between shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${
                      isSelected
                        ? 'bg-[#FAFAFC] border-[#111318] ring-1 ring-[#111318]'
                        : 'bg-white border-[#ECEEF2]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <label className="inline-flex items-center justify-center w-7 h-7 -ml-1 rounded-lg hover:bg-[#F4F5F7] cursor-pointer">
                          <input
                            type="checkbox"
                            aria-label={`Select ${student.name}`}
                            checked={isSelected}
                            onChange={() => toggleSelectOne(student.id)}
                            className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] cursor-pointer"
                          />
                        </label>
                        <span className="font-mono font-bold text-[13px] text-[#111318] tabular-nums">
                          {metrics.attendanceRate}%
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onInspectStudent(student)}
                        className="w-full text-left mt-2 space-y-2"
                      >
                        <Avatar name={student.name} color={student.avatarColor} size="md" />
                        <div className="min-w-0 leading-tight">
                          <div className="font-semibold text-[13.5px] text-[#111318] truncate">
                            {student.name}
                          </div>
                          <div className="text-[11px] font-mono text-[#667085] tabular-nums mt-0.5 truncate">
                            Roll {student.roll} · {student.section || student.className}
                          </div>
                        </div>
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-1 pt-2.5 mt-2.5 border-t border-[#F2F4F7]">
                      <span className={`text-[11px] font-semibold truncate ${standingTone}`}>
                        {metrics.standing}
                      </span>
                      <div className="inline-flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditStudent(student)}
                          aria-label={`Edit ${student.name}`}
                          className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F2F4F7]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onInspectStudent(student)}
                          aria-label={`View ${student.name}`}
                          className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F2F4F7]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Mobile Student Roster List Cards (< md when List layout active) */}
          {mobileLayout === 'list' && (
            <div className="md:hidden space-y-2.5">
              {filtered.map(({ student, metrics }) => {
                const isSelected = selectedIds.has(student.id);
                const standingTone =
                  metrics.standing === 'Excellent'
                    ? 'text-[#067647]'
                    : metrics.standing === 'At Risk'
                      ? 'text-[#B42318]'
                      : metrics.standing === 'Needs Attention'
                        ? 'text-[#A15C07]'
                        : 'text-[#667085]';

                return (
                  <div
                    key={student.id}
                    className={`rounded-2xl p-3.5 border transition-all shadow-[0_1px_2px_rgba(16,24,40,0.03)] space-y-3 ${
                      isSelected
                        ? 'bg-[#FAFAFC] border-[#111318] ring-1 ring-[#111318]'
                        : 'bg-white border-[#ECEEF2]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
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
                          onClick={() => onInspectStudent(student)}
                          className="flex items-center gap-2.5 min-w-0 text-left"
                        >
                          <Avatar name={student.name} color={student.avatarColor} size="md" />
                          <div className="min-w-0 leading-tight">
                            <div className="font-semibold text-[14px] text-[#111318] truncate">
                              {student.name}
                            </div>
                            <div className="text-[11.5px] font-mono text-[#667085] mt-0.5 tabular-nums">
                              Roll {student.roll} · {student.className}
                            </div>
                          </div>
                        </button>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="font-mono font-bold text-[15px] text-[#111318] leading-tight">
                          {metrics.attendanceRate}%
                        </div>
                        <div className={`mt-0.5 text-[11px] font-semibold ${standingTone}`}>
                          {metrics.standing}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F2F4F7] text-xs">
                      <div className="min-w-0 text-[#667085] truncate">
                        <span className="font-medium text-[#344054]">
                          {student.guardianName || 'No guardian'}
                        </span>
                        {student.guardianPhone ? ` · ${student.guardianPhone}` : ''}
                      </div>

                      {pendingDeleteId === student.id ? (
                        <div className="inline-flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="px-2.5 py-1 rounded-lg border border-[#E4E7EC] text-[11.5px] text-[#475467]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteStudent(student);
                              setPendingDeleteId(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#D92D20] text-white text-[11.5px] font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onInspectStudent(student)}
                            aria-label={`View ${student.name}`}
                            className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F2F4F7]"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditStudent(student)}
                            aria-label={`Edit ${student.name}`}
                            className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F2F4F7]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(student.id)}
                            aria-label={`Delete ${student.name}`}
                            className="p-1.5 rounded-lg text-[#667085] hover:bg-[#FCEBEC] hover:text-[#D92D20]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Desktop & Tablet Roster Table (>= md) */}
          <div className="hidden md:block bg-white border border-[#ECEEF2] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b border-[#ECEEF2] text-left text-[12px] font-semibold text-[#667085]">
                    <th scope="col" className="pl-5 pr-2 py-3.5 w-[44px]">
                      <input
                        type="checkbox"
                        aria-label="Select all students in table"
                        checked={allFilteredSelected}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] cursor-pointer"
                      />
                    </th>
                    <th scope="col" className="px-3 py-3.5 w-[84px]">
                      Roll
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Student
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Class & Section
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Guardian Contact
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right">
                      Attendance
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Standing
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F1F5] text-sm">
                  {filtered.map(({ student, metrics }) => {
                    const isSelected = selectedIds.has(student.id);
                    const standingColor =
                      metrics.standing === 'Excellent'
                        ? 'text-[#067647]'
                        : metrics.standing === 'At Risk'
                          ? 'text-[#B42318]'
                          : metrics.standing === 'Needs Attention'
                            ? 'text-[#A15C07]'
                            : 'text-[#475467]';

                    return (
                      <tr
                        key={student.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#F8F9FB]' : 'hover:bg-[#FAFAFC]'
                        }`}
                      >
                        <td className="pl-5 pr-2 py-3">
                          <input
                            type="checkbox"
                            aria-label={`Select ${student.name}`}
                            checked={isSelected}
                            onChange={() => toggleSelectOne(student.id)}
                            className="w-4 h-4 rounded border-[#D0D5DD] accent-[#111318] cursor-pointer"
                          />
                        </td>
                        <td className="px-3 py-3 font-mono text-[13px] font-medium text-[#344054] tabular-nums">
                          {student.roll}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => onInspectStudent(student)}
                            className="flex items-center gap-3 text-left hover:opacity-85"
                          >
                            <Avatar
                              name={student.name}
                              color={student.avatarColor}
                              size="sm"
                            />
                            <div className="leading-tight">
                              <div className="font-medium text-[#111318] text-[13.5px]">
                                {student.name}
                              </div>
                              <div className="text-[11.5px] text-[#8A909E]">
                                {student.bloodGroup ? `${student.bloodGroup} · ` : ''}
                                {student.email || student.phone || 'No contact added'}
                              </div>
                            </div>
                          </button>
                        </td>
                        <td className="px-4 py-3 text-[13px] text-[#475467]">
                          {student.className}
                          {student.section ? ` · ${student.section}` : ''}
                        </td>
                        <td className="px-4 py-3 text-[13px]">
                          <div className="text-[#111318]">
                            {student.guardianName || '—'}
                          </div>
                          <div className="text-[11.5px] text-[#8A909E] tabular-nums">
                            {student.guardianPhone || '—'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          <div className="font-mono font-semibold text-[13px] text-[#111318]">
                            {metrics.attendanceRate}%
                          </div>
                          <div className="text-[11px] text-[#8A909E]">
                            {metrics.onTimeDays}T / {metrics.lateDays}L / {metrics.absentDays}A
                          </div>
                        </td>
                        <td className={`px-4 py-3 text-[12.5px] font-medium ${standingColor}`}>
                          {metrics.standing}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {pendingDeleteId === student.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="px-2.5 py-1 rounded-lg border border-[#E4E7EC] text-xs text-[#475467]"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteStudent(student);
                                  setPendingDeleteId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#D92D20] text-white text-xs font-medium"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onInspectStudent(student)}
                                aria-label={`View ${student.name}`}
                                className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F2F4F7] hover:text-[#111318]"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onEditStudent(student)}
                                aria-label={`Edit ${student.name}`}
                                className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F2F4F7] hover:text-[#111318]"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(student.id)}
                                aria-label={`Delete ${student.name}`}
                                className="p-1.5 rounded-lg text-[#667085] hover:bg-[#FCEBEC] hover:text-[#D92D20]"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Floating Bulk Action Tray (< md) */}
          {selectedStudents.length > 0 && (
            <div
              role="region"
              aria-label="Mobile bulk student actions"
              className="md:hidden fixed bottom-[72px] inset-x-3 z-40 bg-[#111318] text-white rounded-2xl p-3 shadow-xl border border-white/10 space-y-2.5 no-print"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-[12.5px] tabular-nums">
                  {selectedStudents.length} student{selectedStudents.length === 1 ? '' : 's'} selected
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIds(new Set());
                    setConfirmBulkDelete(false);
                  }}
                  aria-label="Clear student selection"
                  className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {confirmBulkDelete ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] text-white/85">
                    Remove {selectedStudents.length} student{selectedStudents.length === 1 ? '' : 's'}?
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmBulkDelete(false)}
                      className="px-3 py-1.5 rounded-xl bg-white/12 text-white text-xs font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmBulkRemove}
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
                    onClick={() => handleBulkMark('on_time')}
                    className="inline-flex items-center justify-center gap-1 py-2 px-1.5 rounded-xl bg-[#FDF4F5] text-[#111318] text-[11px] font-semibold active:scale-95 transition-transform whitespace-nowrap"
                  >
                    <Check className="w-3 h-3 shrink-0" />
                    <span>On time</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkMark('absent')}
                    className="py-2 px-1.5 rounded-xl bg-[#FCEBEC] text-[#912018] text-[11px] font-semibold active:scale-95 transition-transform whitespace-nowrap"
                  >
                    Absent
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportSelectedCsv(selectedStudents)}
                    className="inline-flex items-center justify-center gap-1 py-2 px-1.5 rounded-xl bg-white/12 text-white text-[11px] font-medium active:scale-95 transition-transform whitespace-nowrap"
                  >
                    <Download className="w-3 h-3 shrink-0" />
                    <span>CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBulkDelete(true)}
                    className="inline-flex items-center justify-center gap-1 py-2 px-1.5 rounded-xl bg-[#D92D20]/90 text-white text-[11px] font-semibold active:scale-95 transition-transform whitespace-nowrap"
                  >
                    <Trash2 className="w-3 h-3 shrink-0" />
                    <span>Remove</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

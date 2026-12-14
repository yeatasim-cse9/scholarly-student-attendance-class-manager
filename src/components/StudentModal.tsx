import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  AVATAR_PALETTES,
  GenderOption,
  Student,
  StudentInput,
} from '../types/scholarly';
import { sanitizeStudentInput, validateStudentInput } from '../utils/attendanceEngine';

interface StudentModalProps {
  open: boolean;
  editingStudent: Student | null;
  existingStudents: Student[];
  defaultClassName: string;
  defaultSection: string;
  onClose: () => void;
  onSave: (input: StudentInput, editingId?: string) => Promise<void> | void;
}

const BLOOD_GROUPS = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const COLOR_SWATCHES: Record<string, string> = {
  rose: 'bg-[#F8C8D0]',
  amber: 'bg-[#F9DE97]',
  sky: 'bg-[#BBDDFB]',
  emerald: 'bg-[#B8E8CE]',
  violet: 'bg-[#D7C4FB]',
  slate: 'bg-[#CBD2DF]',
  indigo: 'bg-[#C4CEFD]',
  teal: 'bg-[#B2E8E2]',
};

function getNextRollSuggestion(students: Student[]): string {
  let maxNum = 100;
  for (const s of students) {
    const n = parseInt(s.roll, 10);
    if (!Number.isNaN(n) && n > maxNum) maxNum = n;
  }
  return String(maxNum + 1);
}

export const StudentModal: React.FC<StudentModalProps> = ({
  open,
  editingStudent,
  existingStudents,
  defaultClassName,
  defaultSection,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<StudentInput>({
    roll: '',
    name: '',
    className: defaultClassName,
    section: defaultSection,
    gender: 'Male',
    dateOfBirth: '',
    bloodGroup: '',
    phone: '',
    email: '',
    guardianName: '',
    guardianPhone: '',
    address: '',
    avatarColor: 'sky',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof StudentInput, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingStudent) {
      setForm({
        roll: editingStudent.roll,
        name: editingStudent.name,
        className: editingStudent.className,
        section: editingStudent.section,
        gender: editingStudent.gender,
        dateOfBirth: editingStudent.dateOfBirth,
        bloodGroup: editingStudent.bloodGroup,
        phone: editingStudent.phone,
        email: editingStudent.email,
        guardianName: editingStudent.guardianName,
        guardianPhone: editingStudent.guardianPhone,
        address: editingStudent.address,
        avatarColor: editingStudent.avatarColor,
        notes: editingStudent.notes,
      });
    } else {
      const nextColor = AVATAR_PALETTES[existingStudents.length % AVATAR_PALETTES.length];
      setForm({
        roll: getNextRollSuggestion(existingStudents),
        name: '',
        className: defaultClassName,
        section: defaultSection,
        gender: 'Male',
        dateOfBirth: '',
        bloodGroup: '',
        phone: '',
        email: '',
        guardianName: '',
        guardianPhone: '',
        address: '',
        avatarColor: nextColor,
        notes: '',
      });
    }
    setErrors({});
    setSubmitting(false);
  }, [open, editingStudent, existingStudents, defaultClassName, defaultSection]);

  if (!open) return null;

  const updateField = <K extends keyof StudentInput>(key: K, value: StudentInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateStudentInput(form, existingStudents, editingStudent?.id);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      const clean = sanitizeStudentInput(form, 'sky');
      await onSave(clean, editingStudent?.id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="bg-white border border-[#ECEEF2] rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0F1F5]">
          <div>
            <h2 id="student-modal-title" className="font-display font-bold text-lg text-[#111318]">
              {editingStudent ? 'Edit Student Profile' : 'Add New Student'}
            </h2>
            <p className="text-xs text-[#8A909E] mt-0.5">
              Enter student details once — attendance sheets, analytics, and reports update automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student form"
            className="p-2 rounded-xl text-[#667085] hover:bg-[#F5F6F8] hover:text-[#111318]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5" noValidate>
          {/* Essential Identity Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="stu-name" className="block text-xs font-medium text-[#344054] mb-1.5">
                Full Name <span className="text-[#D92D20]">*</span>
              </label>
              <input
                id="stu-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Aarav Rahman"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#111318] focus:outline-none focus:ring-2 focus:ring-[#111318]/15 ${
                  errors.name ? 'border-[#D92D20] bg-[#FFF8F8]' : 'border-[#E4E7EC] focus:border-[#111318]'
                }`}
              />
              {errors.name && (
                <p role="alert" className="text-xs text-[#D92D20] mt-1">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="stu-roll" className="block text-xs font-medium text-[#344054] mb-1.5">
                Roll Number <span className="text-[#D92D20]">*</span>
              </label>
              <input
                id="stu-roll"
                type="text"
                value={form.roll}
                onChange={(e) => updateField('roll', e.target.value)}
                placeholder="e.g. 115"
                className={`w-full px-3.5 py-2.5 rounded-xl border font-mono text-sm text-[#111318] focus:outline-none focus:ring-2 focus:ring-[#111318]/15 ${
                  errors.roll ? 'border-[#D92D20] bg-[#FFF8F8]' : 'border-[#E4E7EC] focus:border-[#111318]'
                }`}
              />
              {errors.roll && (
                <p role="alert" className="text-xs text-[#D92D20] mt-1">
                  {errors.roll}
                </p>
              )}
            </div>
          </div>

          {/* Academic & Personal Info */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label htmlFor="stu-class" className="block text-xs font-medium text-[#344054] mb-1.5">
                Class / Grade
              </label>
              <input
                id="stu-class"
                type="text"
                value={form.className}
                onChange={(e) => updateField('className', e.target.value)}
                placeholder="Grade 10"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
              />
            </div>

            <div>
              <label htmlFor="stu-section" className="block text-xs font-medium text-[#344054] mb-1.5">
                Section
              </label>
              <input
                id="stu-section"
                type="text"
                value={form.section}
                onChange={(e) => updateField('section', e.target.value)}
                placeholder="Science A"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
              />
            </div>

            <div>
              <label htmlFor="stu-gender" className="block text-xs font-medium text-[#344054] mb-1.5">
                Gender
              </label>
              <select
                id="stu-gender"
                value={form.gender}
                onChange={(e) => updateField('gender', e.target.value as GenderOption)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] bg-white focus:outline-none focus:border-[#111318]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="stu-blood" className="block text-xs font-medium text-[#344054] mb-1.5">
                Blood Group
              </label>
              <select
                id="stu-blood"
                value={form.bloodGroup}
                onChange={(e) => updateField('bloodGroup', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] bg-white focus:outline-none focus:border-[#111318]"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg || 'none'} value={bg}>
                    {bg || 'Select'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Contact & Date of Birth */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="stu-dob" className="block text-xs font-medium text-[#344054] mb-1.5">
                Date of Birth
              </label>
              <input
                id="stu-dob"
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => updateField('dateOfBirth', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
              />
            </div>

            <div>
              <label htmlFor="stu-phone" className="block text-xs font-medium text-[#344054] mb-1.5">
                Student Phone
              </label>
              <input
                id="stu-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+880 17XX-XXXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
              />
            </div>

            <div>
              <label htmlFor="stu-email" className="block text-xs font-medium text-[#344054] mb-1.5">
                Email Address
              </label>
              <input
                id="stu-email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="student@school.edu"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#111318] focus:outline-none ${
                  errors.email ? 'border-[#D92D20] bg-[#FFF8F8]' : 'border-[#E4E7EC] focus:border-[#111318]'
                }`}
              />
              {errors.email && (
                <p role="alert" className="text-xs text-[#D92D20] mt-1">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          {/* Guardian Info */}
          <div className="pt-3 border-t border-[#F0F1F5]">
            <p className="text-xs font-semibold text-[#667085] mb-3">
              Parent / Guardian Contact
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="stu-gname" className="block text-xs font-medium text-[#344054] mb-1.5">
                  Guardian Name
                </label>
                <input
                  id="stu-gname"
                  type="text"
                  value={form.guardianName}
                  onChange={(e) => updateField('guardianName', e.target.value)}
                  placeholder="Father / Mother / Guardian Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
                />
              </div>

              <div>
                <label htmlFor="stu-gphone" className="block text-xs font-medium text-[#344054] mb-1.5">
                  Guardian Phone
                </label>
                <input
                  id="stu-gphone"
                  type="tel"
                  value={form.guardianPhone}
                  onChange={(e) => updateField('guardianPhone', e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
                />
              </div>
            </div>
          </div>

          {/* Address, Avatar Color & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="stu-address" className="block text-xs font-medium text-[#344054] mb-1.5">
                Address
              </label>
              <input
                id="stu-address"
                type="text"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Street, Area, City"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#344054] mb-1.5">Avatar Accent</span>
              <div className="flex items-center gap-1.5 pt-1.5 flex-wrap">
                {AVATAR_PALETTES.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => updateField('avatarColor', color)}
                    aria-label={`Select ${color} avatar color`}
                    className={`w-6 h-6 rounded-full ${COLOR_SWATCHES[color]} transition-transform ${
                      form.avatarColor === color
                        ? 'ring-2 ring-offset-2 ring-[#111318] scale-110'
                        : 'hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="stu-notes" className="block text-xs font-medium text-[#344054] mb-1.5">
              Teacher Notes
            </label>
            <textarea
              id="stu-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Medical considerations, bus route, or behavioral notes..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318] resize-none"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#F0F1F5]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E4E7EC] text-sm font-medium text-[#344054] hover:bg-[#F8F9FB] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#111318] hover:bg-[#242834] disabled:opacity-50 text-white text-sm font-medium transition-colors"
            >
              {submitting
                ? 'Saving...'
                : editingStudent
                  ? 'Save Changes'
                  : 'Save Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

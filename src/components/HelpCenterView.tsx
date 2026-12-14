import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { NavTab } from '../types/scholarly';

interface HelpCenterViewProps {
  onNavigate: (tab: NavTab) => void;
  onOpenAddStudent: () => void;
}

const FAQS = [
  {
    q: 'How does automatic report and dashboard generation work?',
    a: 'You only need to add students once and mark their daily attendance. K1 Academy automatically calculates weekly/monthly percentages, punctuality leaders, low-attendance follow-up alerts, printable register sheets, and CSV exports in real time.',
  },
  {
    q: 'How do I mark an entire day as On Time or as a Holiday?',
    a: 'Click any date header (for example, "16 Wednesday") at the top of the Attendance grid. From there you can mark all students On Time in one click, clear the day, or mark the column as a Holiday with a custom title like Annual Book Fair.',
  },
  {
    q: 'What is Quick Tap Mode (the pencil icon) on the Attendance page?',
    a: 'By default, clicking a cell opens the detailed editor where you can choose On time, Late, or Absent plus a reason (like Traffic Jam or Health Problem). Enabling Quick Tap Mode lets you cycle through statuses with a single click for ultra-fast roll call.',
  },
  {
    q: 'How do I save my class data across devices?',
    a: 'Click Sign In (or open Settings) and sign in with your Google account. Your entire student roster, attendance records, holidays, and notices will be stored securely in your private cloud workspace.',
  },
];

export const HelpCenterView: React.FC<HelpCenterViewProps> = ({
  onNavigate,
  onOpenAddStudent,
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="max-w-4xl space-y-6">
      {/* 2-Step Workflow Overview */}
      <div className="bg-white border border-[#ECEEF2] rounded-2xl p-6">
        <h2 className="font-display font-bold text-lg text-[#111318]">
          How K1 Academy Works for Teachers
        </h2>
        <p className="text-sm text-[#667085] mt-1">
          Designed so teachers focus only on two actions — everything else generates automatically.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
          <div className="bg-[#F8F9FB] rounded-xl p-4">
            <div className="font-mono text-xs font-semibold text-[#667085]">01. Enroll</div>
            <h3 className="font-display font-semibold text-sm text-[#111318] mt-1">
              Enter Student Roster
            </h3>
            <p className="text-xs text-[#667085] mt-1.5 leading-relaxed">
              Add each student&apos;s name, roll number, guardian contact, and details using the sidebar button.
            </p>
            <button
              type="button"
              onClick={onOpenAddStudent}
              className="mt-3 text-xs font-semibold text-[#111318] underline underline-offset-2"
            >
              Add a student now
            </button>
          </div>

          <div className="bg-[#F8F9FB] rounded-xl p-4">
            <div className="font-mono text-xs font-semibold text-[#667085]">02. Record</div>
            <h3 className="font-display font-semibold text-sm text-[#111318] mt-1">
              Take Daily Attendance
            </h3>
            <p className="text-xs text-[#667085] mt-1.5 leading-relaxed">
              Click a date header to mark everyone On time, then tap only the exceptions (Late or Absent).
            </p>
            <button
              type="button"
              onClick={() => onNavigate('attendance')}
              className="mt-3 text-xs font-semibold text-[#111318] underline underline-offset-2"
            >
              Open attendance grid
            </button>
          </div>

          <div className="bg-[#F8F9FB] rounded-xl p-4">
            <div className="font-mono text-xs font-semibold text-[#667085]">03. Auto-Generated</div>
            <h3 className="font-display font-semibold text-sm text-[#111318] mt-1">
              Reports & Alerts Ready
            </h3>
            <p className="text-xs text-[#667085] mt-1.5 leading-relaxed">
              Dashboard charts, printable sheets, CSV downloads, and parent follow-up drafts build themselves.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="mt-3 text-xs font-semibold text-[#111318] underline underline-offset-2"
            >
              View auto reports
            </button>
          </div>
        </div>
      </div>

      {/* Shortcuts Table */}
      <div className="bg-white border border-[#ECEEF2] rounded-2xl p-6">
        <h2 className="font-display font-semibold text-base text-[#111318] mb-3">
          Keyboard Shortcuts & Tips
        </h2>
        <div className="divide-y divide-[#F0F1F5] text-sm">
          <div className="py-2.5 flex items-center justify-between">
            <span className="text-[#475467]">Focus global student search</span>
            <kbd className="px-2 py-0.5 rounded-md bg-[#F6F7F9] border border-[#E4E7EC] font-mono text-xs text-[#111318]">
              ⌘K / Ctrl+K
            </kbd>
          </div>
          <div className="py-2.5 flex items-center justify-between">
            <span className="text-[#475467]">Mark whole day On Time or Holiday</span>
            <span className="text-xs font-medium text-[#111318]">Click any day column header</span>
          </div>
          <div className="py-2.5 flex items-center justify-between">
            <span className="text-[#475467]">View individual student attendance history</span>
            <span className="text-xs font-medium text-[#111318]">Click any student&apos;s name</span>
          </div>
        </div>
      </div>

      {/* Collapsible FAQ */}
      <div className="bg-white border border-[#ECEEF2] rounded-2xl divide-y divide-[#F0F1F5]">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAFAFC] transition-colors"
              >
                <span className="font-display font-semibold text-sm text-[#111318]">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#667085] shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-4 text-[13.5px] text-[#475467] leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

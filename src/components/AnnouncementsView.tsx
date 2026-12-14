import React, { useState } from 'react';
import { Check, Copy, Pin, Plus, Send, Trash2, X } from 'lucide-react';
import {
  Announcement,
  AnnouncementCategory,
  AutoNotice,
} from '../types/scholarly';

interface AnnouncementsViewProps {
  autoNotices: AutoNotice[];
  announcements: Announcement[];
  composeOpen: boolean;
  onSetComposeOpen: (open: boolean) => void;
  onCreateAnnouncement: (payload: {
    title: string;
    message: string;
    category: AnnouncementCategory;
    pinned: boolean;
  }) => Promise<void> | void;
  onTogglePin: (announcement: Announcement) => void;
  onDeleteAnnouncement: (announcement: Announcement) => void;
}

const CATEGORY_LABELS: Record<AnnouncementCategory, string> = {
  general: 'General Notice',
  holiday: 'Holiday',
  attendance_alert: 'Attendance Alert',
  exam: 'Exam & Lab',
};

export const AnnouncementsView: React.FC<AnnouncementsViewProps> = ({
  autoNotices,
  announcements,
  composeOpen,
  onSetComposeOpen,
  onCreateAnnouncement,
  onTogglePin,
  onDeleteAnnouncement,
}) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<AnnouncementCategory>('general');
  const [pinned, setPinned] = useState(false);
  const [formError, setFormError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sortedAnnouncements = [...announcements].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned),
  );

  const handleCopyDraft = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handlePublishAutoNotice = async (notice: AutoNotice) => {
    await onCreateAnnouncement({
      title: notice.title,
      message: notice.parentDraftMessage || notice.message,
      category: notice.category,
      pinned: notice.severity === 'critical',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setFormError('Please enter both a headline and announcement message.');
      return;
    }
    setFormError('');
    await onCreateAnnouncement({
      title: title.trim(),
      message: message.trim(),
      category,
      pinned,
    });
    setTitle('');
    setMessage('');
    setCategory('general');
    setPinned(false);
    onSetComposeOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#667085]">
          Smart alerts update automatically whenever you record attendance or mark holidays.
        </p>

        <button
          type="button"
          onClick={() => onSetComposeOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111318] hover:bg-[#242834] text-white text-xs font-medium transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Announcement</span>
        </button>
      </div>

      {/* Compose Form (Expandable Panel) */}
      {composeOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#111318]/20 rounded-2xl p-5 space-y-4 shadow-sm"
          noValidate
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-[#111318]">
              Compose Class Notice
            </h2>
            <button
              type="button"
              onClick={() => onSetComposeOpen(false)}
              aria-label="Close announcement composer"
              className="p-1.5 rounded-lg text-[#667085] hover:bg-[#F5F6F8]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="ann-title" className="block text-xs font-medium text-[#344054] mb-1.5">
                Title
              </label>
              <input
                id="ann-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Monthly Attendance Review Meeting"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318]"
              />
            </div>

            <div>
              <label htmlFor="ann-cat" className="block text-xs font-medium text-[#344054] mb-1.5">
                Category
              </label>
              <select
                id="ann-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as AnnouncementCategory)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E4E7EC] text-sm bg-white text-[#111318] focus:outline-none focus:border-[#111318]"
              >
                <option value="general">General Notice</option>
                <option value="holiday">Holiday</option>
                <option value="attendance_alert">Attendance Alert</option>
                <option value="exam">Exam & Lab</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ann-msg" className="block text-xs font-medium text-[#344054] mb-1.5">
              Message
            </label>
            <textarea
              id="ann-msg"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write the notice details for students or parents..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm text-[#111318] focus:outline-none focus:border-[#111318] resize-none"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs text-[#D92D20]">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[#475467] cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="w-4 h-4 rounded accent-[#111318]"
              />
              <span>Pin to top of notice board</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSetComposeOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-[#E4E7EC] text-xs font-medium text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111318] hover:bg-[#242834] text-white text-xs font-medium"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publish Notice</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Two-Column Split: Auto-Generated Alerts vs Published Board */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column 1: Auto-Generated Smart Alerts */}
        <section className="space-y-3">
          <div>
            <h2 className="font-display font-semibold text-base text-[#111318]">
              Auto-Generated Alerts & Notices
            </h2>
            <p className="text-xs text-[#8A909E] mt-0.5">
              Generated directly from student attendance patterns and school holidays
            </p>
          </div>

          <div className="bg-white border border-[#ECEEF2] rounded-2xl divide-y divide-[#F0F1F5]">
            {autoNotices.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#667085]">
                No automated alerts right now. Everything looks healthy.
              </div>
            ) : (
              autoNotices.map((notice) => (
                <div key={notice.id} className="p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11.5px] text-[#8A909E]">
                        <span
                          className={`font-semibold ${
                            notice.severity === 'critical'
                              ? 'text-[#B42318]'
                              : notice.severity === 'warning'
                                ? 'text-[#A15C07]'
                                : 'text-[#344054]'
                          }`}
                        >
                          {CATEGORY_LABELS[notice.category]}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{notice.dateLabel}</span>
                      </div>
                      <h3 className="font-display font-semibold text-sm text-[#111318] mt-0.5">
                        {notice.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-[13px] text-[#475467] leading-relaxed">
                    {notice.message}
                  </p>

                  {notice.parentDraftMessage && (
                    <div className="bg-[#F8F9FB] rounded-xl p-3 text-xs text-[#475467] leading-relaxed">
                      <div className="font-medium text-[#111318] mb-1">
                        Ready-to-send parent message:
                      </div>
                      <p>{notice.parentDraftMessage}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {notice.parentDraftMessage && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyDraft(notice.id, notice.parentDraftMessage!)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111318] hover:underline underline-offset-2"
                      >
                        {copiedId === notice.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#067647]" />
                            <span className="text-[#067647]">Copied message</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy parent message</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handlePublishAutoNotice(notice)}
                      className="text-xs font-medium text-[#667085] hover:text-[#111318] underline underline-offset-2"
                    >
                      Save to Notice Board
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Column 2: Published Class Notice Board */}
        <section className="space-y-3">
          <div>
            <h2 className="font-display font-semibold text-base text-[#111318]">
              Published Notice Board
            </h2>
            <p className="text-xs text-[#8A909E] mt-0.5">
              Saved announcements for your class
            </p>
          </div>

          <div className="bg-white border border-[#ECEEF2] rounded-2xl divide-y divide-[#F0F1F5]">
            {sortedAnnouncements.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#667085]">
                No saved announcements yet. Click &ldquo;New Announcement&rdquo; or save an auto-generated alert.
              </div>
            ) : (
              sortedAnnouncements.map((ann) => (
                <div key={ann.id} className="p-5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11.5px] text-[#8A909E]">
                        <span className="font-medium text-[#344054]">
                          {CATEGORY_LABELS[ann.category]}
                        </span>
                        {ann.pinned && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-semibold text-[#111318]">Pinned</span>
                          </>
                        )}
                        {ann.createdDateLabel && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span>{ann.createdDateLabel}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display font-semibold text-sm text-[#111318] mt-0.5">
                        {ann.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onTogglePin(ann)}
                        aria-label={ann.pinned ? `Unpin ${ann.title}` : `Pin ${ann.title}`}
                        className={`p-1.5 rounded-lg transition-colors ${
                          ann.pinned
                            ? 'text-[#111318] bg-[#F2F4F7]'
                            : 'text-[#8A909E] hover:bg-[#F5F6F8] hover:text-[#111318]'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAnnouncement(ann)}
                        aria-label={`Delete ${ann.title}`}
                        className="p-1.5 rounded-lg text-[#8A909E] hover:bg-[#FCEBEC] hover:text-[#D92D20] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[13px] text-[#475467] leading-relaxed">
                    {ann.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

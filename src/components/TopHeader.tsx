import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  Menu,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { AutoNotice, LanguageCode, NavTab, TeacherProfile } from '../types/scholarly';
import { t } from '../utils/i18n';
import { Avatar } from './Avatar';

interface TopHeaderProps {
  activeTab: NavTab;
  profile: TeacherProfile;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  autoNotices: AutoNotice[];
  isSignedIn: boolean;
  userPhotoUrl?: string | null;
  userEmail?: string | null;
  onOpenMobileMenu: () => void;
  onNavigate: (tab: NavTab) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  profile,
  searchQuery,
  onSearchChange,
  autoNotices,
  isSignedIn,
  userPhotoUrl,
  userEmail,
  onOpenMobileMenu,
  onNavigate,
  onSignIn,
  onSignOut,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const lang: LanguageCode = profile.language;

  const titleMap: Record<NavTab, { title: string; subtitle: string }> = {
    dashboard: { title: t(lang, 'dashboard'), subtitle: t(lang, 'dashboardSubtitle') },
    students: { title: t(lang, 'students'), subtitle: t(lang, 'studentsSubtitle') },
    attendance: { title: t(lang, 'attendance'), subtitle: t(lang, 'attendanceSubtitle') },
    report: { title: t(lang, 'report'), subtitle: t(lang, 'reportSubtitle') },
    announcements: { title: t(lang, 'announcements'), subtitle: t(lang, 'announcementsSubtitle') },
    help: { title: t(lang, 'helpCenter'), subtitle: t(lang, 'helpSubtitle') },
    settings: { title: t(lang, 'settings'), subtitle: t(lang, 'settingsSubtitle') },
  };

  const currentMeta = titleMap[activeTab];
  const criticalAlerts = autoNotices.filter(
    (n) => n.severity === 'critical' || n.severity === 'warning',
  );

  // Keyboard shortcut Cmd/Ctrl + K to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#ECEEF2] px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 no-print">
      <div className="flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Zone 1: Page Title + Mobile Menu Trigger */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden w-9 h-9 -ml-1 rounded-xl text-[#344054] hover:bg-[#F5F6F8] flex items-center justify-center shrink-0 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-[18px] sm:text-[20px] leading-tight text-[#111318] truncate">
              {currentMeta.title}
            </h1>
            <p className="text-[11.5px] sm:text-[12.5px] text-[#8A909E] truncate mt-0.5">
              {currentMeta.subtitle}
            </p>
          </div>
        </div>

        {/* Zone 2: Center Search Input */}
        <div className="hidden md:flex items-center flex-1 max-w-[380px] mx-2">
          <div className="relative w-full flex items-center bg-[#F6F7F9] hover:bg-[#F1F3F7] focus-within:bg-white focus-within:ring-1 focus-within:ring-[#111318] rounded-full px-3.5 py-2 transition-all">
            <Search className="w-4 h-4 text-[#667085] shrink-0 mr-2.5" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t(lang, 'searchPlaceholder')}
              aria-label="Search students by name or roll"
              className="w-full bg-transparent text-[13.5px] text-[#111318] placeholder:text-[#98A2B3] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="p-0.5 text-[#8A909E] hover:text-[#111318] rounded-full"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono text-[#8A909E] bg-white border border-[#E4E7EC] rounded-md shrink-0">
                ⌘K
              </kbd>
            )}
          </div>
        </div>

        {/* Zone 3: Mobile Search Trigger + Notifications + Teacher Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label={mobileSearchOpen ? 'Close search' : 'Search students'}
            aria-expanded={mobileSearchOpen || Boolean(searchQuery)}
            className={`md:hidden w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              mobileSearchOpen || searchQuery
                ? 'bg-[#111318] text-white'
                : 'bg-[#F6F7F9] hover:bg-[#ECEEF2] text-[#344054]'
            }`}
          >
            <Search className="w-[17px] h-[17px]" />
          </button>

          {/* Notification Bell Popover */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label={`Notifications (${criticalAlerts.length} ${criticalAlerts.length === 1 ? 'alert' : 'alerts'})`}
              aria-expanded={notifOpen}
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F6F7F9] hover:bg-[#ECEEF2] flex items-center justify-center text-[#344054] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111318]"
            >
              <Bell className="w-[18px] h-[18px]" />
              {criticalAlerts.length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#D92D20] ring-2 ring-white" />
              )}
            </button>

            {notifOpen && (
              <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-[70px] sm:top-auto sm:mt-2 sm:w-96 bg-white border border-[#E4E7EC] rounded-2xl shadow-lg p-4 z-50">
                <div className="flex items-center justify-between pb-3 border-b border-[#F0F1F5]">
                  <span className="font-display font-semibold text-sm text-[#111318]">
                    Auto-Generated Alerts
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onNavigate('announcements');
                    }}
                    className="text-xs font-medium text-[#344054] hover:text-[#111318] underline underline-offset-2"
                  >
                    View all
                  </button>
                </div>

                <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-[#F2F4F7]">
                  {autoNotices.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#8A909E]">
                      All students are on track. No alerts yet.
                    </p>
                  ) : (
                    autoNotices.slice(0, 5).map((notice) => (
                      <button
                        key={notice.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onNavigate('announcements');
                        }}
                        className="w-full text-left py-2.5 px-1.5 hover:bg-[#F8F9FB] rounded-lg transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[12.5px] font-semibold truncate ${
                              notice.severity === 'critical'
                                ? 'text-[#B42318]'
                                : notice.severity === 'warning'
                                  ? 'text-[#A15C07]'
                                  : 'text-[#111318]'
                            }`}
                          >
                            {notice.title}
                          </span>
                          <span className="text-[11px] text-[#8A909E] shrink-0">
                            {notice.dateLabel}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#667085] mt-0.5 line-clamp-2">
                          {notice.message}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Teacher Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              aria-expanded={profileOpen}
              aria-label="Teacher account menu"
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-[#F6F7F9] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111318]"
            >
              <Avatar
                name={profile.teacherName}
                color="slate"
                photoUrl={userPhotoUrl}
                size="md"
              />
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-[13.5px] font-semibold text-[#111318] whitespace-nowrap">
                  {profile.teacherName}
                </div>
                <div className="text-[11.5px] text-[#8A909E] whitespace-nowrap">
                  {profile.roleTitle}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-[#667085] hidden sm:block shrink-0" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E4E7EC] rounded-2xl shadow-lg p-2 z-50">
                <div className="px-3 py-2.5 border-b border-[#F0F1F5]">
                  <p className="text-sm font-semibold text-[#111318] truncate">
                    {profile.teacherName}
                  </p>
                  <p className="text-xs text-[#667085] truncate">
                    {userEmail || `${profile.className} · ${profile.section}`}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[#667085]">
                    {isSignedIn ? (
                      <>
                        <Cloud className="w-3.5 h-3.5 text-[#067647]" />
                        <span className="text-[#067647] font-medium">
                          {t(lang, 'cloudSynced')}
                        </span>
                      </>
                    ) : (
                      <>
                        <CloudOff className="w-3.5 h-3.5 text-[#8A909E]" />
                        <span>{t(lang, 'localMode')}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onNavigate('settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#344054] hover:bg-[#F5F6F8] hover:text-[#111318] transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#8A909E]" />
                    <span>{t(lang, 'settings')}</span>
                  </button>

                  {!isSignedIn && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSignIn();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[#111318] hover:bg-[#F5F6F8] transition-colors"
                    >
                      <LogIn className="w-4 h-4 text-[#111318]" />
                      <span>Connect Google Cloud Sync</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#B42318] hover:bg-[#FCEBEC] transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t(lang, 'signOut')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Search Bar */}
      {(mobileSearchOpen || searchQuery) && (
        <div className="mt-2.5 md:hidden">
          <div className="relative flex items-center bg-[#F6F7F9] focus-within:bg-white focus-within:ring-1 focus-within:ring-[#111318] rounded-full px-3.5 py-2 transition-all">
            <Search className="w-4 h-4 text-[#667085] shrink-0 mr-2" aria-hidden="true" />
            <input
              ref={mobileSearchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t(lang, 'searchPlaceholder')}
              aria-label="Search students"
              className="w-full bg-transparent text-sm text-[#111318] placeholder:text-[#98A2B3] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setMobileSearchOpen(false);
              }}
              aria-label="Close search"
              className="p-0.5 text-[#8A909E] hover:text-[#111318]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

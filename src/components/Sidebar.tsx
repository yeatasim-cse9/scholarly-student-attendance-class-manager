import React from 'react';
import {
  CalendarCheck2,
  FileText,
  HelpCircle,
  LayoutGrid,
  LogIn,
  LogOut,
  MessageSquareText,
  Plus,
  Settings,
  UserRound,
  X,
} from 'lucide-react';
import { LanguageCode, NavTab, Student } from '../types/scholarly';
import { t } from '../utils/i18n';
import { Avatar } from './Avatar';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAddStudent: () => void;
  onQuickReportAction: () => void;
  onQuickAnnouncementAction: () => void;
  onAuthAction: () => void;
  isSignedIn: boolean;
  recentStudents: Student[];
  alertCount: number;
  language: LanguageCode;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenAddStudent,
  onQuickReportAction,
  onQuickAnnouncementAction,
  onAuthAction,
  isSignedIn,
  recentStudents,
  alertCount,
  language,
  mobileOpen,
  onCloseMobile,
}) => {
  const mainItems: Array<{
    id: NavTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    quickAction?: { label: string; onClick: () => void };
    badge?: number;
  }> = [
    { id: 'dashboard', label: t(language, 'dashboard'), icon: LayoutGrid },
    { id: 'students', label: t(language, 'students'), icon: UserRound },
    { id: 'attendance', label: t(language, 'attendance'), icon: CalendarCheck2 },
    {
      id: 'report',
      label: t(language, 'report'),
      icon: FileText,
      quickAction: {
        label: 'Export attendance report',
        onClick: onQuickReportAction,
      },
    },
    {
      id: 'announcements',
      label: t(language, 'announcements'),
      icon: MessageSquareText,
      quickAction: {
        label: 'Create announcement',
        onClick: onQuickAnnouncementAction,
      },
      badge: alertCount > 0 ? alertCount : undefined,
    },
  ];

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const previewAvatars = recentStudents.slice(0, 3);

  const sidebarInner = (
    <div className="flex flex-col h-full bg-white border-r border-[#ECEEF2] w-[240px] select-none">
      {/* Brand Header */}
      <div className="px-6 pt-6 pb-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNavClick('attendance')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111318] rounded-lg"
        >
          <span className="w-7 h-7 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6" aria-hidden="true">
              <path
                d="M14 2.5C10.2 6.8 7 12.2 7 17.5C7 21.4 10.1 24.5 14 24.5C17.9 24.5 21 21.4 21 17.5C21 12.2 17.8 6.8 14 2.5Z"
                fill="#111318"
              />
              <path
                d="M14 10V21.5M14 14.5L10.5 18.5M14 16.5L17.5 19.5"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="font-display font-bold text-[19px] tracking-tight text-[#111318] whitespace-nowrap">
            K1 Academy
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F4F5F7] hover:text-[#111318]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Menu */}
      <div className="px-4 flex-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[12px] font-medium text-[#8A909E]">
          {t(language, 'mainMenu')}
        </p>

        <nav aria-label="Main navigation" className="space-y-1">
          {mainItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <div
                key={item.id}
                className={`group flex items-center justify-between rounded-xl transition-colors ${
                  isActive
                    ? 'bg-[#F5F6F8] text-[#111318]'
                    : 'text-[#667085] hover:bg-[#F9FAFB] hover:text-[#111318]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex-1 flex items-center gap-3 px-3 py-2.5 text-[14px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111318] rounded-xl min-w-0"
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                      isActive ? 'text-[#111318]' : 'text-[#8A909E] group-hover:text-[#344054]'
                    }`}
                  />
                  <span
                    className={`truncate whitespace-nowrap ${
                      isActive ? 'font-semibold text-[#111318]' : 'font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>

                {item.quickAction && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      item.quickAction!.onClick();
                      onCloseMobile();
                    }}
                    aria-label={item.quickAction.label}
                    title={item.quickAction.label}
                    className="mr-2 w-6 h-6 rounded-full flex items-center justify-center text-[#98A2B3] hover:text-[#111318] hover:bg-[#ECEEF2] transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </nav>

        {/* Quick Add New Students Card (matching reference sidebar centerpiece) */}
        <div className="mt-7 bg-[#F8F9FB] border border-[#F0F1F5] rounded-2xl p-4 text-center">
          <div className="flex items-center justify-center -space-x-2 mb-3">
            {previewAvatars.length > 0 ? (
              previewAvatars.map((st, idx) => (
                <Avatar
                  key={st.id}
                  name={st.name}
                  color={st.avatarColor}
                  size={idx === 1 ? 'md' : 'sm'}
                  className={`ring-2 ring-white ${idx === 1 ? 'z-10' : ''}`}
                />
              ))
            ) : (
              <>
                <Avatar name="Marta Adams" color="rose" size="sm" className="ring-2 ring-white" />
                <Avatar name="Robin Logan" color="amber" size="md" className="ring-2 ring-white z-10" />
                <Avatar name="Cruz French" color="sky" size="sm" className="ring-2 ring-white" />
              </>
            )}
          </div>

          <p className="font-display font-semibold text-[13.5px] leading-snug text-[#111318] mb-3.5 px-1">
            {t(language, 'quickAddTitle')}
          </p>

          <button
            type="button"
            onClick={() => {
              onOpenAddStudent();
              onCloseMobile();
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#111318] hover:bg-[#242834] active:scale-[0.99] text-white text-[13px] font-medium transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111318]"
          >
            <span className="w-4 h-4 rounded-full bg-white text-[#111318] inline-flex items-center justify-center shrink-0">
              <Plus className="w-3 h-3 stroke-[2.5]" />
            </span>
            <span>{t(language, 'addStudent')}</span>
          </button>
        </div>
      </div>

      {/* Bottom Utility Navigation */}
      <div className="px-4 py-4 border-t border-[#F2F4F7] space-y-1">
        <button
          type="button"
          onClick={() => handleNavClick('help')}
          aria-current={activeTab === 'help' ? 'page' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[14px] transition-colors whitespace-nowrap ${
            activeTab === 'help'
              ? 'bg-[#F5F6F8] text-[#111318] font-semibold'
              : 'text-[#667085] hover:bg-[#F9FAFB] hover:text-[#111318] font-medium'
          }`}
        >
          <HelpCircle className="w-[18px] h-[18px] shrink-0 text-[#8A909E]" />
          <span>{t(language, 'helpCenter')}</span>
        </button>

        <button
          type="button"
          onClick={() => handleNavClick('settings')}
          aria-current={activeTab === 'settings' ? 'page' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[14px] transition-colors whitespace-nowrap ${
            activeTab === 'settings'
              ? 'bg-[#F5F6F8] text-[#111318] font-semibold'
              : 'text-[#667085] hover:bg-[#F9FAFB] hover:text-[#111318] font-medium'
          }`}
        >
          <Settings className="w-[18px] h-[18px] shrink-0 text-[#8A909E]" />
          <span>{t(language, 'settings')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onAuthAction();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[14px] font-medium text-[#667085] hover:bg-[#F9FAFB] hover:text-[#111318] transition-colors whitespace-nowrap"
        >
          {isSignedIn ? (
            <>
              <LogOut className="w-[18px] h-[18px] shrink-0 text-[#8A909E]" />
              <span>{t(language, 'signOut')}</span>
            </>
          ) : (
            <>
              <LogIn className="w-[18px] h-[18px] shrink-0 text-[#8A909E]" />
              <span>{t(language, 'signIn')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0 no-print">
        {sidebarInner}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarInner}</div>
        </div>
      )}
    </>
  );
};

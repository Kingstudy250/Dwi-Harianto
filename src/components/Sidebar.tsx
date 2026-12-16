import React from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { NavSection, TeacherProfile } from '../types/edusync';
import { TEACHER_AVATAR_URL } from '../data/seedData';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';
import { BrandLogo } from './BrandLogo';
import { NavSectionIcon } from './NavIcons';

interface SidebarProps {
  activeSection: NavSection;
  languageMode: LanguageMode;
  profile: TeacherProfile;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: NavSection[] = [
  'dashboard',
  'smart-classroom',
  'assessment',
  'wallet-merit',
  'big-data',
  'pedagogy',
  'ledger',
  'settings',
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  languageMode,
  profile,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
}) => {
  const copy = getAppCopy(languageMode);

  const renderNavContent = (isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col border-r border-black/[0.08] bg-white text-[#1D1D1F]">
      <div className="flex items-center justify-between border-b border-black/[0.08] px-4 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo
            logoUrl={profile.logoUrl}
            size="md"
            alt={`Logo ${profile.school}`}
          />
          <div className="min-w-0">
            <div className="font-display text-[17px] font-semibold tracking-tight text-[#1D1D1F] truncate">
              NUSANTARA-EDUSYNC
            </div>
            <div className="text-[14.5px] font-medium text-[#6E6E73] truncate">
              {copy.brandSubtitle}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-full p-1.5 text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] lg:hidden"
          aria-label="Tutup menu navigasi"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Navigasi utama" className="flex-1 space-y-1.5 overflow-y-auto px-3 py-3.5">
        {NAV_ITEMS.map((sectionId) => {
          const active = activeSection === sectionId;
          const label = copy.navLabels[sectionId];
          return (
            <button
              key={sectionId}
              type="button"
              onClick={() => {
                onSelectSection(sectionId);
                onCloseMobile();
              }}
              aria-current={active ? 'page' : undefined}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[16px] transition-colors whitespace-nowrap ${
                active
                  ? 'font-semibold text-white'
                  : 'font-medium text-[#424245] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
              }`}
            >
              {active && (
                <motion.div
                  layoutId={isMobileDrawer ? 'active-sidebar-pill-mobile' : 'active-sidebar-pill'}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[#31473E]"
                  aria-hidden="true"
                />
              )}
              <div
                className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl p-1 transition-colors ${
                  active
                    ? 'bg-white/95 ring-1 ring-[#E3C992]/60 shadow-xs'
                    : 'bg-[#F4F6F5] ring-1 ring-black/[0.06] group-hover:bg-white'
                }`}
              >
                <NavSectionIcon section={sectionId} active={active} className="h-full w-full" />
              </div>
              <div className="relative z-10 truncate">{label}</div>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-black/[0.08] p-3.5">
        <div className="flex items-center gap-3 rounded-xl bg-[#F5F5F7] px-3 py-2.5">
          <img
            src={profile.avatarUrl || TEACHER_AVATAR_URL}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="h-10 w-10 shrink-0 rounded-full border border-black/[0.08] object-cover object-center"
          />
          <div className="min-w-0">
            <div className="truncate text-[16px] font-semibold text-[#1D1D1F]">{profile.name}</div>
            <div className="truncate text-[14px] text-[#6E6E73]">{profile.school}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[300px] shrink-0 lg:block">
        {renderNavContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu Navigasi">
          <button
            type="button"
            className="fixed inset-0 bg-[#1D1D1F]/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-label="Tutup overlay menu"
          />
          <aside className="relative z-10 h-full w-[290px] max-w-[85vw]">{renderNavContent(true)}</aside>
        </div>
      )}
    </>
  );
};

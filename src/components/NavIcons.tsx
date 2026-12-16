
import React, { useState } from 'react';
import { NavSection } from '../types/edusync';

interface NavSectionIconProps {
  section: NavSection;
  active?: boolean;
  className?: string;
}

export const NAV_ICON_URLS: Record<NavSection, string> = {
  dashboard: `${import.meta.env.BASE_URL}assets/icons/nav-dashboard.png?v=2`,
  'smart-classroom': `${import.meta.env.BASE_URL}assets/icons/nav-smart-classroom.png?v=2`,
  assessment: `${import.meta.env.BASE_URL}assets/icons/nav-assessment.png?v=2`,
  'wallet-merit': `${import.meta.env.BASE_URL}assets/icons/nav-wallet-merit.png?v=2`,
  'big-data': `${import.meta.env.BASE_URL}assets/icons/nav-big-data.png?v=2`,
  pedagogy: `${import.meta.env.BASE_URL}assets/icons/nav-pedagogy.png?v=2`,
  ledger: `${import.meta.env.BASE_URL}assets/icons/nav-ledger.png?v=2`,
  settings: `${import.meta.env.BASE_URL}assets/icons/nav-settings.png?v=2`,
};

export const NavSectionIcon: React.FC<NavSectionIconProps> = ({
  section,
  active = false,
  className = 'h-7 w-7',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src={NAV_ICON_URLS[section]}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`object-contain object-center select-none ${className}`}
      />
    );
  }

  const stroke = active ? '#E3C992' : '#31473E';

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4" stroke={stroke} strokeWidth="1.75" />
      <circle cx="12" cy="12" r="3.5" fill={stroke} fillOpacity="0.25" stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
};

import React, { useEffect, useState } from 'react';

export const DEFAULT_BRAND_LOGO_URL = '/assets/aistudio/Group_1000006796_87cd7514.png';

interface BrandLogoProps {
  logoUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  alt?: string;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-8 w-8 rounded-lg p-0.5',
  md: 'h-11 w-11 rounded-xl p-1',
  lg: 'h-16 w-16 rounded-xl p-1.5',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoUrl,
  size = 'md',
  alt = 'Logo NUSANTARA-EDUSYNC',
  className = '',
}) => {
  const resolvedLogoUrl = logoUrl || DEFAULT_BRAND_LOGO_URL;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedLogoUrl]);

  const boxClass = SIZE_CLASSES[size];

  if (!imgFailed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden border border-black/[0.08] bg-white ${boxClass} ${className}`}
      >
        <img
          src={resolvedLogoUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain object-center"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-black/[0.08] bg-white ${boxClass} ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        className="h-full w-full"
        role="img"
        aria-label={alt}
      >
        <rect width="40" height="40" fill="#FFFFFF" />
        {/* Hexagonal Blockchain & Cyber-Physical Frame */}
        <polygon
          points="20,4 33.5,11.8 33.5,28.2 20,36 6.5,28.2 6.5,11.8"
          fill="none"
          stroke="#B39150"
          strokeWidth="1.5"
          strokeOpacity="0.9"
        />
        {/* Nusantara Rising Horizon & Sync Node */}
        <circle cx="20" cy="14" r="3" fill="#B39150" />
        <path
          d="M 11 19 Q 20 14.5 29 19"
          fill="none"
          stroke="#31473E"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Open Primary-School Book Pages */}
        <path
          d="M 11 21.5 C 14.2 19.8, 17.5 20.2, 20 22.3 C 22.5 20.2, 25.8 19.8, 29 21.5 L 29 29.2 C 25.8 27.6, 22.5 28, 20 30 C 17.5 28, 14.2 27.6, 11 29.2 Z"
          fill="#F2F6F4"
          stroke="#31473E"
          strokeWidth="1.2"
        />
        <line x1="20" y1="22.3" x2="20" y2="30" stroke="#31473E" strokeWidth="1.2" />
        {/* Bottom Verified Node Dots */}
        <circle cx="20" cy="36" r="1.5" fill="#B39150" />
        <circle cx="6.5" cy="11.8" r="1.3" fill="#B39150" />
        <circle cx="33.5" cy="11.8" r="1.3" fill="#B39150" />
      </svg>
    </div>
  );
};

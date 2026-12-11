import React, { useState } from 'react';

interface MannifyLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  showWordmark?: boolean;
  className?: string;
}

export const MANNIFY_LOGO_URL = '/assets/aistudio/Mannify_logo_cfdaadf7.jpeg';

export const MannifyLogo: React.FC<MannifyLogoProps> = ({
  size = 'sm',
  showTagline = false,
  showWordmark = true,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const badgeSize =
    size === 'lg'
      ? 'h-24 w-24 sm:h-28 sm:w-28'
      : size === 'md'
      ? 'h-12 w-12 sm:h-14 sm:w-14'
      : 'h-10 w-10 sm:h-11 sm:w-11';

  const titleSize =
    size === 'lg'
      ? 'text-3xl sm:text-4xl'
      : size === 'md'
      ? 'text-xl sm:text-2xl'
      : 'text-lg sm:text-xl';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 shrink-0 ${className}`}>
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border-2 border-sky-200 bg-[#FAF7EE] shadow-xs ${badgeSize}`}
      >
        {!imgFailed ? (
          <img
            src={MANNIFY_LOGO_URL}
            alt="Mannify — Learn, Play, Dream logo"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center scale-[1.06]"
          />
        ) : (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="32" fill="#E0F2FE" />
            <path d="M12 38 A20 20 0 0 1 52 38" fill="none" stroke="#FB7185" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M17 38 A15 15 0 0 1 47 38" fill="none" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />
            <path d="M22 38 A10 10 0 0 1 42 38" fill="none" stroke="#34D399" strokeWidth="4" strokeLinecap="round" />
          </svg>
        )}
      </div>

      {showWordmark && (
        <div className="flex flex-col text-left leading-none">
          <span
            className={`font-display font-bold tracking-tight text-slate-900 whitespace-nowrap ${titleSize}`}
          >
            Mannify
          </span>
          {showTagline && (
            <span className="mt-1 text-xs sm:text-sm font-extrabold tracking-wide text-sky-700 whitespace-nowrap">
              Learn • Play • Dream
            </span>
          )}
        </div>
      )}
    </div>
  );
};

import React from 'react';

/**
 * Original KLARA Brand Emblem:
 * An architectural dual-aperture optical monogram forming a refined "K"
 * silhouette bridged by a precision champagne-gold optical hinge point.
 */
export function KlaraMark({ className = 'w-8 h-8', tone = 'dark' }) {
  const strokePrimary = tone === 'light' ? '#F5F1E9' : '#171717';
  const accent = '#B69A72';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Vertical optical stem */}
      <path
        d="M11 10V38"
        stroke={strokePrimary}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Champagne gold optical bridge */}
      <path
        d="M11 24H19.5"
        stroke={accent}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Upper sculpted lens arch forming upper K arm */}
      <path
        d="M19.5 24C19.5 16.268 25.768 10 33.5 10H35.5C37.433 10 39 11.567 39 13.5V15C39 19.142 35.642 22.5 31.5 22.5H23"
        stroke={strokePrimary}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Lower sculpted lens arch forming lower K leg */}
      <path
        d="M19.5 24C19.5 31.732 25.768 38 33.5 38H35.5C37.433 38 39 36.433 39 34.5V33C39 28.858 35.642 25.5 31.5 25.5H23"
        stroke={strokePrimary}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Precision hinge rivet */}
      <circle cx="19.5" cy="24" r="2.2" fill={accent} />
    </svg>
  );
}

/**
 * Full KLARA Brand Lockup:
 * Pairs the original geometric K optical emblem with custom editorial letterforms
 * and architectural optical aperture detail.
 */
export function KlaraLogo({ className = '', tone = 'dark', showSubtext = false }) {
  const textColor = tone === 'light' ? 'text-[#F5F1E9]' : 'text-[#171717]';
  const subColor = tone === 'light' ? 'text-[#D9D3C8]' : 'text-[#5A554E]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <KlaraMark className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" tone={tone} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-[1.45rem] sm:text-[1.65rem] font-semibold tracking-[0.26em] uppercase ${textColor}`}
          style={{ letterSpacing: '0.26em' }}
        >
          KLARA
        </span>
        {showSubtext && (
          <span className={`text-[9px] uppercase tracking-[0.34em] mt-1 ${subColor}`}>
            Optical Atelier
          </span>
        )}
      </span>
    </span>
  );
}

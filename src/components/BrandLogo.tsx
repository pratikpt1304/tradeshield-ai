import React, { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Premium sculpted TradeShield AI brand mark:
 * Deep obsidian-indigo bevel square, faceted glass shield, luminous cyan-to-blue
 * rising protection chevron, and unique per-instance SVG IDs via React.useId().
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 40, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `ts-bg-${uid}`;
  const rimId = `ts-rim-${uid}`;
  const leftFacetId = `ts-lf-${uid}`;
  const rightFacetId = `ts-rf-${uid}`;
  const glowId = `ts-glow-${uid}`;
  const accentId = `ts-acc-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="2" x2="60" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="52%" stopColor="#0A1938" />
          <stop offset="100%" stopColor="#141133" />
        </linearGradient>
        <linearGradient id={rimId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.85" />
          <stop offset="48%" stopColor="#0A6CFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="42%" r="48%">
          <stop offset="0%" stopColor="#0A6CFF" stopOpacity="0.65" />
          <stop offset="60%" stopColor="#6366F1" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={leftFacetId} x1="15" y1="12" x2="32" y2="53" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={rightFacetId} x1="32" y1="12" x2="49" y2="53" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={accentId} x1="23" y1="36" x2="42" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0A6CFF" />
          <stop offset="55%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>

      {/* Rounded obsidian-indigo base */}
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgId})`} />
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${glowId})`} />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke={`url(#${rimId})`}
        strokeWidth="1.5"
      />

      {/* Sculpted 2-facet shield */}
      <path
        d="M32 11L15 18.2V31.3C15 42 22.4 49.8 32 53.5V11Z"
        fill={`url(#${leftFacetId})`}
      />
      <path
        d="M32 11L49 18.2V31.3C49 42 41.6 49.8 32 53.5V11Z"
        fill={`url(#${rightFacetId})`}
      />
      {/* Crisp center bevel edge */}
      <path d="M32 11.4V53" stroke="white" strokeOpacity="0.45" strokeWidth="0.9" />

      {/* Inner dark recess */}
      <path
        d="M32 17.5L21 22.2V31.2C21 38.4 25.8 43.9 32 46.5C38.2 43.9 43 38.4 43 31.2V22.2L32 17.5Z"
        fill="#0B1633"
        fillOpacity="0.88"
      />

      {/* Rising check-arrow fusion */}
      <path
        d="M25.2 32.8L29.6 37.2L39.2 26.2"
        stroke="#38BDF8"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.2 32.8L29.6 37.2L39.2 26.2"
        stroke={`url(#${accentId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="39.5" cy="25.8" r="2.2" fill="#E0F2FE" />
    </svg>
  );
};

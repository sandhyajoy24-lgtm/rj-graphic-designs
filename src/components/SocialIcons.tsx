import { useState } from 'react';

interface IconProps {
  className?: string;
}

interface BrandLogoProps {
  src?: string;
  alt?: string;
  className?: string;
  frameClassName?: string;
}

export function BrandLogo({
  src,
  alt = 'RJ Graphic Designs Logo',
  className = 'w-10 h-10',
  frameClassName = 'bg-white border border-[var(--rj-border)] rounded-xl p-0.5',
}: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <RJMonogram className={className} />;
  }

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${frameClassName} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    </span>
  );
}

export function WhatsAppIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.22 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.56c.12.17 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function RJMonogram({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="12"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="9"
        y="9"
        width="46"
        height="46"
        rx="8"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fill="currentColor"
        style={{
          fontFamily: '"Playfair Display", Georgia, serif',
          fontSize: '23px',
          fontWeight: 600,
          letterSpacing: '0.06em',
        }}
      >
        RJ
      </text>
    </svg>
  );
}

export function GoldFlourish({ className = 'w-44 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 220 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <line x1="0" y1="12" x2="86" y2="12" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M98 12 L110 3 L122 12 L110 21 Z" stroke="currentColor" strokeWidth="1.15" />
      <path d="M104 12 L110 7.5 L116 12 L110 16.5 Z" fill="currentColor" fillOpacity="0.8" />
      <line x1="134" y1="12" x2="220" y2="12" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    </svg>
  );
}

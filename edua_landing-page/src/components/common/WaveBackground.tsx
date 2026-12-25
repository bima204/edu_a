import React from 'react';

interface WaveFooterProps {
  className?: string;
}

export function WaveFooter({ className = '' }: WaveFooterProps) {
  const gradId = React.useId();
  const gradId2 = React.useId();

  return (
    <div
      className={`pointer-events-none w-full overflow-hidden leading-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 160"
        className="w-full h-24 md:h-36 block"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{ stopColor: 'var(--edua-wave-left, #dbeafe)', stopOpacity: 0.7 }} />
            <stop offset="50%" style={{ stopColor: '#f1f5ff', stopOpacity: 0.6 }} />
            <stop offset="100%" style={{ stopColor: 'var(--edua-wave-right, #fce7f3)', stopOpacity: 0.85 }} />
          </linearGradient>
          <linearGradient id={gradId2} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{ stopColor: 'var(--edua-wave-left, #c7d2fe)', stopOpacity: 0.8 }} />
            <stop offset="55%" style={{ stopColor: '#e2e8f0', stopOpacity: 0.35 }} />
            <stop offset="100%" style={{ stopColor: 'var(--edua-wave-right, #fbcfe8)', stopOpacity: 0.9 }} />
          </linearGradient>
        </defs>
        <path
          d="M0,70 C280,140 520,25 840,72 C1120,115 1290,45 1440,68 L1440,160 L0,160 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M0,102 C300,40 620,145 960,96 C1180,65 1330,105 1440,86 L1440,160 L0,160 Z"
          fill={`url(#${gradId2})`}
        />
      </svg>
    </div>
  );
}

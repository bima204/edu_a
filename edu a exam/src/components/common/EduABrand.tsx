import React from 'react';

export const EduAWordmark: React.FC<{ className?: string; showExam?: boolean; light?: boolean }> = ({
  className = '',
  showExam = false,
  light = false,
}) => (
  <span className={`font-extrabold tracking-tight ${className}`}>
    <span className={light ? 'text-rose-200' : 'text-[#E41A2C]'}>Edu</span>
    <span className={light ? 'text-white' : 'text-[#1D3587]'}>A</span>
    {showExam && (
      <span className={light ? 'text-white/95 font-bold ml-1.5' : 'text-slate-900 font-bold ml-1.5'}>
        Exam
      </span>
    )}
  </span>
);

export const EduAWaveFooter: React.FC = () => (
  <svg
    viewBox="0 0 1440 320"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none fixed inset-x-0 bottom-0 h-52 w-full sm:h-64"
  >
    <defs>
      <linearGradient id="eduaWaveClean1" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#1D3587" stopOpacity="0.16" />
        <stop offset="60%" stopColor="#3B82F6" stopOpacity="0.10" />
        <stop offset="100%" stopColor="#E41A2C" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id="eduaWaveClean2" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#FECDD3" stopOpacity="0.25" />
      </linearGradient>
    </defs>
    <path
      fill="url(#eduaWaveClean1)"
      d="M0,192L80,181.3C160,171,320,149,480,165.3C640,181,800,235,960,240C1120,245,1280,203,1360,181.3L1440,160L1440,320L0,320Z"
    />
    <path
      fill="url(#eduaWaveClean2)"
      d="M0,256L80,240C160,224,320,192,480,197.3C640,203,800,245,960,250.7C1120,256,1280,224,1360,208L1440,192L1440,320L0,320Z"
    />
  </svg>
);

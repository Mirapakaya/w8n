import React from 'react';

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = 'w-8 h-8', showWordmark = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`relative inline-flex items-center justify-center rounded-lg bg-[#12151C] border border-white/10 shadow-sm overflow-hidden ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" fill="none" className="w-full h-full p-1.5">
          {/* Rind precision arc */}
          <path
            d="M6 24.5C8.5 28.5 12.9 31 18 31C23.1 31 27.5 28.5 30 24.5"
            stroke="#10B981"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Geometric w8n prism */}
          <path
            d="M7.5 11.5L12.5 22.5L18 13.5L23.5 22.5L28.5 11.5"
            stroke="#F43F5E"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="8.5" r="1.75" fill="#F3F5F8" />
        </svg>
      </div>
      {showWordmark && (
        <span className="font-display font-bold tracking-tight text-lg lowercase text-w8n-fg">
          w<span className="text-[#F43F5E]">8</span>n
        </span>
      )}
    </div>
  );
};
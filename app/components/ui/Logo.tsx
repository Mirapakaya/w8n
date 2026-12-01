import React from 'react';

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = 'w-10 h-10', showWordmark = false }) => {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`relative inline-flex items-center justify-center rounded-full bg-[#FF3D5A] text-white font-display font-black text-base shadow-sm shadow-[#FF3D5A]/25 shrink-0 ${className}`}
        aria-hidden="true"
      >
        <span className="leading-none tracking-tighter lowercase">w</span>
      </div>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-display font-extrabold tracking-tight text-lg lowercase text-w8n-fg">
            w<span className="text-[#FF3D5A]">8</span>n
          </span>
          <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-w8n-muted mt-1">
            PRIVACY PLATFORM
          </span>
        </div>
      )}
    </div>
  );
};
import React from 'react';

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = 'w-6 h-4',
  showWordmark = false,
}) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Cobalt-style >> double chevron mark */}
      <svg
        viewBox="0 0 24 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 text-[var(--secondary)] ${className}`}
        aria-hidden="true"
      >
        <path
          d="M0 15.6363L0 12.8594L9.47552 8.293L0 3.14038L0 0.363525L12.8575 7.4908V9.21862L0 15.6363Z"
          fill="currentColor"
        />
        <path
          d="M11.1425 15.6363V12.8594L20.6181 8.293L11.1425 3.14038V0.363525L24 7.4908V9.21862L11.1425 15.6363Z"
          fill="currentColor"
        />
      </svg>
      {showWordmark && (
        <div className="flex items-baseline gap-1.5 leading-none">
          <span className="font-mono font-medium tracking-tight text-sm lowercase text-[var(--secondary)]">
            w8n
          </span>
          <span className="text-[11px] font-mono lowercase text-[var(--gray)]">
            ~ watermelon
          </span>
        </div>
      )}
    </div>
  );
};

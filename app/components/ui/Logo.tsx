import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 32, className = '' }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="currentColor" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect x="42" y="20" width="16" height="52" rx="4" />
      <rect x="26" y="42" width="14" height="20" rx="3" />
      <rect x="60" y="34" width="14" height="24" rx="3" />
      <rect x="40" y="78" width="20" height="4" rx="1" />
    </svg>
  );
};
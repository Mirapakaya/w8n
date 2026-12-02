import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className = '',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-all duration-150 rounded-[11px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2a7ce1] focus-visible:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none select-none lowercase';

  const variants = {
    primary:
      'bg-[var(--secondary)] text-[var(--primary)] hover:opacity-90 active:scale-[0.97]',
    secondary:
      'bg-[var(--button)] text-[var(--button-text)] border border-[var(--button-stroke)] hover:bg-[var(--button-hover)] active:bg-[var(--button-press)] active:scale-[0.97]',
    outline:
      'border border-[var(--input-border)] bg-transparent hover:bg-[var(--button-hover)] text-[var(--secondary)] active:scale-[0.97]',
    ghost:
      'hover:bg-[var(--button-hover-transparent)] text-[var(--gray)] hover:text-[var(--secondary)] active:scale-[0.97]',
    danger:
      'bg-[#ed2236]/15 text-[#ed2236] border border-[#ed2236]/30 hover:bg-[#ed2236] hover:text-white active:scale-[0.97]',
  };

  const sizes = {
    sm: 'h-8 px-3 text-xs gap-1.5 rounded-[11px]',
    md: 'h-10 px-4 text-xs sm:text-[13.5px] gap-2 rounded-[11px]',
    lg: 'h-11 px-5 text-sm gap-2 rounded-[11px]',
    icon: 'h-9 w-9 p-0 rounded-[11px]',
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
};

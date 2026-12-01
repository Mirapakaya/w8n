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
    'inline-flex items-center justify-center font-bold transition-all duration-150 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D5A] focus-visible:ring-offset-1 focus-visible:ring-offset-[#09090B] disabled:opacity-50 disabled:pointer-events-none select-none';

  const variants = {
    primary:
      'bg-[#FF3D5A] text-white hover:bg-[#FF546D] shadow-md shadow-[#FF3D5A]/25',
    secondary:
      'bg-w8n-elevated text-w8n-fg border border-w8n-borderStrong hover:border-[#FF3D5A]/60',
    outline:
      'border border-w8n-borderStrong bg-transparent hover:bg-w8n-elevated text-w8n-fg',
    ghost: 'hover:bg-w8n-elevated text-w8n-secondary hover:text-w8n-fg',
    danger:
      'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white',
  };

  const sizes = {
    sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-xl',
    md: 'h-11 px-5 text-xs sm:text-sm gap-2',
    lg: 'h-12 px-6 text-sm gap-2.5',
    icon: 'h-10 w-10 p-0 rounded-xl',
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

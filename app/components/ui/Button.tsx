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
    'inline-flex items-center justify-center font-medium transition-colors duration-150 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F5E] focus-visible:ring-offset-1 focus-visible:ring-offset-[#090A0D] disabled:opacity-50 disabled:pointer-events-none select-none';

  const variants = {
    primary: 'bg-[#F43F5E] text-white hover:bg-[#FB7185] shadow-sm',
    secondary:
      'bg-w8n-elevated text-w8n-fg border border-w8n-borderStrong hover:border-[#F43F5E]/40',
    outline:
      'border border-w8n-borderStrong bg-transparent hover:bg-w8n-elevated text-w8n-fg',
    ghost: 'hover:bg-w8n-elevated text-w8n-secondary hover:text-w8n-fg',
    danger:
      'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white',
  };

  const sizes = {
    sm: 'h-8 px-3 text-xs gap-1.5',
    md: 'h-10 px-4 text-sm gap-2',
    lg: 'h-11 px-6 text-sm gap-2',
    icon: 'h-9 w-9 p-0',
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

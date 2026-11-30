import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'icon' | 'elevated';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  className = '',
  loading = false,
  disabled,
  ...props
}) => {
  const base = "inline-flex items-center justify-center transition-all duration-150 active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed select-none font-[500]";
  const variants = {
    primary:   "bg-[#0f0f0f] dark:bg-[#e1e1e1] text-white dark:text-black h-[42px] px-5 rounded-[11px] text-[14px] hover:bg-[#282828] dark:hover:bg-[#cfcfcf] shadow-[0_0_0_1px_rgba(0,0,0,0.08)_inset]",
    secondary: "bg-[#f4f4f4] dark:bg-[#191919] text-[#282828] dark:text-[#e1e1e1] h-[42px] px-5 rounded-[11px] text-[14px] hover:bg-[#ededed] dark:hover:bg-[#242424] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.05)_inset]",
    elevated:  "bg-[#e3e3e3] dark:bg-[#282828] text-[#282828] dark:text-[#e1e1e1] h-[42px] px-5 rounded-[11px] text-[14px] hover:bg-[#dadada] dark:hover:bg-[#2f2f2f]",
    ghost:     "bg-transparent text-[#75757e] dark:text-[#818181] h-9 px-3 rounded-[9px] text-[13px] hover:bg-[rgba(0,0,0,0.06)] dark:hover:bg-[rgba(225,225,225,0.1)] hover:text-[#0f0f0f] dark:hover:text-[#e1e1e1]",
    icon:      "w-[38px] h-[38px] rounded-[10px] text-[#282828] dark:text-[#e1e1e1] hover:bg-[#f4f4f4] dark:hover:bg-[#191919] flex items-center justify-center shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.05)_inset]",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : children}
    </button>
  );
};

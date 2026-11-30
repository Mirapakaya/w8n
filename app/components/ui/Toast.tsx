import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { Toast as ToastType } from '../../types';

interface ToastProps { toast: ToastType; onClose: (id: string) => void; }

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => {
    const t = setTimeout(() => onClose(toast.id), 3800);
    return () => clearTimeout(t);
  }, [toast.id, onClose]);

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-[#30bd1b] dark:text-[#37aa42]" />,
    error:   <AlertCircle  className="w-4 h-4 text-[#ed2236]" />,
    warning: <AlertCircle  className="w-4 h-4 text-[#f19a38]" />,
    info:    <Info         className="w-4 h-4 text-[#2f8af9] dark:text-[#2a7ce1]" />,
  };

  return (
    <div className="flex items-center gap-3 w-full max-w-[320px] px-4 py-3 rounded-[11px] bg-white dark:bg-[#191919] border border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.08)] shadow-[0_4px_24px_rgba(0,0,0,0.12)] animate-slide-in pointer-events-auto">
      <div className="shrink-0">{icons[toast.type]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] leading-tight">{toast.title}</p>
        {toast.message && <p className="text-[12px] text-[#75757e] dark:text-[#818181] mt-0.5 leading-tight">{toast.message}</p>}
      </div>
      <button onClick={() => onClose(toast.id)} className="shrink-0 w-5 h-5 flex items-center justify-center text-[#75757e] hover:text-[#0f0f0f] dark:hover:text-[#e1e1e1] transition-colors">
        <X size={13} />
      </button>
    </div>
  );
};

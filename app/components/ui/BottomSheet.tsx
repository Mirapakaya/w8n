import React, { useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { X } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  height?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({ isOpen, onClose, title, children, height = 'h-auto' }) => {
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [onClose]);

  const onDragEnd = (_: any, info: PanInfo) => { if (info.offset.y > 80) onClose(); };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-[60]" />
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            drag="y" dragConstraints={{ top: 0 }} dragElastic={0.15} onDragEnd={onDragEnd}
            className={`fixed bottom-0 left-0 right-0 z-[70] bg-[#f1f1f1] dark:bg-[#191919] border-t border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.08)] rounded-t-[20px] overflow-hidden flex flex-col max-w-[450px] mx-auto ${height} max-h-[88vh] pb-[env(safe-area-inset-bottom)]`}
          >
            <div className="w-full flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing">
              <div className="w-10 h-[3px] bg-[#adadb7] dark:bg-[#383838] rounded-full" />
            </div>
            {title && (
              <div className="px-5 py-3 flex items-center justify-between border-b border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)]">
                <h3 className="text-[15px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-tight">{title}</h3>
                <button onClick={onClose} className="w-7 h-7 rounded-full bg-[#e3e3e3] dark:bg-[#282828] flex items-center justify-center text-[#75757e] hover:text-[#0f0f0f] dark:hover:text-[#e1e1e1] transition-colors">
                  <X size={14} />
                </button>
              </div>
            )}
            <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-hide">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

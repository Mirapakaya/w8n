import React from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
  type?: 'info' | 'error' | 'success';
}

export const KacDialog: React.FC<DialogProps> = ({ isOpen, title, message, onClose, type = 'info' }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 340 }}
          className="relative w-full max-w-[340px] bg-[#f1f1f1] dark:bg-[#191919] border border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.08)] rounded-[16px] shadow-[0_8px_48px_rgba(0,0,0,0.2)] p-5 mb-4 sm:mb-0"
        >
          <div className="flex items-start justify-between mb-3">
            <h3 className={`text-[15px] font-[600] tracking-tight ${type === 'error' ? 'text-[#ed2236]' : 'text-[#0f0f0f] dark:text-[#e1e1e1]'}`}>{title}</h3>
            <button onClick={onClose} className="w-6 h-6 flex items-center justify-center text-[#75757e] hover:text-[#0f0f0f] dark:hover:text-[#e1e1e1] transition-colors -mt-0.5">
              <X size={15} />
            </button>
          </div>
          <p className="text-[13px] text-[#75757e] dark:text-[#818181] leading-relaxed mb-5">{message}</p>
          <div className="flex justify-end">
            <button onClick={onClose} className="h-9 px-5 bg-[#0f0f0f] dark:bg-[#e1e1e1] text-white dark:text-black rounded-[9px] text-[13px] font-[600] hover:bg-[#282828] dark:hover:bg-[#cfcfcf] transition-colors">
              OK
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

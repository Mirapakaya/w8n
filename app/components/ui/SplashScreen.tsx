import React, { useState, useEffect } from 'react';
import { Logo } from './Logo';

interface SplashScreenProps { onComplete: () => void; }

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    let step = 0;
    const total = 50;
    const interval = setInterval(() => {
      step++;
      setProgress((step / total) * 100);
      if (step >= total) {
        clearInterval(interval);
        setTimeout(() => { setFadeOut(true); setTimeout(onComplete, 280); }, 150);
      }
    }, 40);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white dark:bg-[#101010] transition-opacity duration-300 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -mt-6">
        <Logo size={64} className="text-[#0f0f0f] dark:text-[#e1e1e1]" />
      </div>
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[9px] text-[#75757e] font-[400] tracking-[0.08em]">from</span><span className="text-[11px] text-[#75757e] font-[600] tracking-[0.12em] uppercase">Phireox</span>
        </div>
        <div className="w-[160px] h-[2px] bg-[#f4f4f4] dark:bg-[#282828] rounded-full overflow-hidden">
          <div className="h-full bg-[#0f0f0f] dark:bg-[#e1e1e1] rounded-full transition-all duration-75 ease-linear" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
};

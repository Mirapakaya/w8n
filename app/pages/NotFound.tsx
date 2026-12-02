import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MelonMascot } from '../components/ui/MelonMascot';

export const NotFound: React.FC = () => {
  return (
    <div className="flex-1 min-h-[75vh] flex flex-col items-center justify-center text-center px-4 font-mono">
      <div className="max-w-md w-full rounded-[18px] bg-[var(--sidebar-bg)] border border-[var(--button-stroke)] p-7 space-y-4">
        <div className="flex justify-center">
          <MelonMascot emotion="error" size={88} />
        </div>
        <div className="inline-flex items-center px-2.5 py-1 rounded-[8px] bg-[var(--button-elevated)] text-[11px] text-[var(--gray)] lowercase">
          http 404 • ephemeral route purged
        </div>
        <h1 className="text-[18px] font-medium text-[var(--secondary)] lowercase tracking-[-0.03em]">
          route expired or unknown
        </h1>
        <p className="text-[12px] text-[var(--gray)] leading-relaxed lowercase">
          the requested w8n resource does not exist or has already been atomically zero-filled by the 96-hour lifecycle reaper.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="h-10 px-5 rounded-[11px] bg-[var(--secondary)] text-[var(--primary)] text-[12.5px] font-medium inline-flex items-center gap-2 transition-transform active:scale-[0.97] lowercase"
          >
            <ArrowLeft size={14} />
            <span>return to w8n omnibox</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

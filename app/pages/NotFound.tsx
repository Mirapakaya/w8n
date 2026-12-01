import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="max-w-md w-full bg-w8n-surface border border-w8n-borderStrong rounded-3xl p-8 space-y-5 shadow-xl">
        <div className="w-14 h-14 rounded-2xl bg-[#FF3D5A]/15 text-[#FF3D5A] flex items-center justify-center mx-auto">
          <Compass size={26} />
        </div>
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 font-mono text-xs font-bold text-[#FF3D5A]">
          HTTP 404 • EPHEMERAL ROUTE PURGED
        </div>
        <h1 className="text-2xl font-display font-black text-w8n-fg">
          Route Expired or Unknown.
        </h1>
        <p className="text-xs sm:text-sm text-w8n-secondary leading-relaxed">
          The requested w8n resource does not exist or has already been atomically zero-filled by the 96-hour lifecycle reaper.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="h-11 px-6 rounded-2xl bg-[#FF3D5A] hover:bg-[#FF546D] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all shadow-md shadow-[#FF3D5A]/25"
          >
            <ArrowLeft size={15} />
            <span>Return to w8n Platform</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

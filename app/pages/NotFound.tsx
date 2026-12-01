import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="max-w-md w-full bg-w8n-surface border border-w8n-borderStrong rounded-xl p-8 space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#F43F5E]/15 text-[#F43F5E] flex items-center justify-center mx-auto">
          <Compass size={24} />
        </div>
        <div className="font-mono text-xs text-[#F43F5E]">HTTP 404 · ROUTE NOT FOUND</div>
        <h1 className="text-xl font-display font-bold text-w8n-fg">
          Ephemeral Route Expired or Unknown
        </h1>
        <p className="text-xs text-w8n-secondary leading-relaxed">
          The requested w8n resource does not exist or has already been purged by the 96-hour lifecycle reaper.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="h-10 px-5 rounded-lg bg-[#F43F5E] hover:bg-[#FB7185] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Return to w8n Workspace</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

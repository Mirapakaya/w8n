import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  FileSpreadsheet,
  MonitorPlay,
  Share2,
  ArrowRight,
} from 'lucide-react';

export const SocialNotice: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-w8n-border pb-4">
        <div className="text-xs font-mono text-amber-400 mb-1.5 flex items-center gap-2">
          <span>Service Deprecation & Compliance Notice</span>
          <span>·</span>
          <span>Route Preserved (/social)</span>
        </div>
        <h1 className="text-2xl font-display font-bold text-w8n-fg">
          Social Media Downloader — Disabled for Platform Compliance
        </h1>
        <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
          Third-party social video scraping has been permanently disabled on w8n to comply with third-party Terms of Service, copyright rules, and server security standards.
        </p>
      </div>

      <div className="rounded-2xl bg-w8n-canvas border border-w8n-border p-6 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
            <ShieldAlert size={20} />
          </div>
          <div className="space-y-2 text-xs sm:text-sm text-w8n-secondary leading-relaxed">
            <h2 className="font-display font-bold text-base text-w8n-fg">
              Why this utility was retired
            </h2>
            <p>
              Earlier experimental versions of w8n included a server-side wrapper around external media scrapers. Relying on server-side scraping introduces command-injection risks, violates third-party platform Terms of Service, and causes frequent upstream breakage.
            </p>
            <p>
              In accordance with Phireox Technologies Pvt Ltd engineering and compliance standards, w8n only ships tools that operate lawfully on media and documents you own or create yourself.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-w8n-border space-y-3">
          <div className="text-xs font-bold text-w8n-fg">
            Supported Media & File Alternatives on w8n
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              to="/convert"
              className="p-4 rounded-xl bg-w8n-surface border border-w8n-border hover:border-[#E54858] transition-colors group space-y-1.5"
            >
              <div className="flex items-center justify-between text-[#E54858]">
                <FileSpreadsheet size={16} />
                <ArrowRight size={14} />
              </div>
              <div className="text-xs font-bold text-w8n-fg">
                Local File Converter
              </div>
              <p className="text-[11px] text-w8n-secondary">
                Transcode images (PNG, WebP, PDF) and structured files locally in browser RAM.
              </p>
            </Link>

            <Link
              to="/screen"
              className="p-4 rounded-xl bg-w8n-surface border border-w8n-border hover:border-[#E54858] transition-colors group space-y-1.5"
            >
              <div className="flex items-center justify-between text-[#E54858]">
                <MonitorPlay size={16} />
                <ArrowRight size={14} />
              </div>
              <div className="text-xs font-bold text-w8n-fg">
                Browser Screen Recorder
              </div>
              <p className="text-[11px] text-w8n-secondary">
                Record your own application window or tab directly to WebM.
              </p>
            </Link>

            <Link
              to="/files"
              className="p-4 rounded-xl bg-w8n-surface border border-w8n-border hover:border-[#E54858] transition-colors group space-y-1.5"
            >
              <div className="flex items-center justify-between text-[#E54858]">
                <Share2 size={16} />
                <ArrowRight size={14} />
              </div>
              <div className="text-xs font-bold text-w8n-fg">
                Warp File Share
              </div>
              <p className="text-[11px] text-w8n-secondary">
                Send your own media files across devices with client-side AES-256-GCM encryption.
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialNotice;

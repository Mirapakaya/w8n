import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ShieldCheck,
  AlertTriangle,
  SunMedium,
  MoonStar,
  Search,
  LayoutGrid,
} from 'lucide-react';
import type { ToolItem } from '../../App';
import { useTheme } from '../../context/ThemeContext';

interface W8nToolShellProps {
  tool: ToolItem;
  toolIndex: number;
  totalTools: number;
  allTools: ToolItem[];
  onOpenSearch?: () => void;
  children: React.ReactNode;
}

export const W8nToolShell: React.FC<W8nToolShellProps> = ({
  tool,
  toolIndex,
  totalTools,
  allTools,
  onOpenSearch,
  children,
}) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const isPlaintextWarning = tool.badge.includes('Not E2EE');

  return (
    <div className="min-h-screen bg-w8n-canvas pb-28 flex flex-col items-center">
      {/* Responsive Super-App Container across Mobile, Tablet, Desktop & PC */}
      <div className="w-full max-w-full sm:max-w-2xl md:max-w-4xl lg:max-w-5xl xl:max-w-6xl min-h-screen flex flex-col shadow-2xl bg-[#FF3D5A] sm:my-0">
        {/* Solid Brand Top Header Bar (< Back | Centered Tool Title | Circular Action Buttons) */}
        <header className="px-4 sm:px-6 lg:px-8 pt-3.5 pb-5 flex items-center justify-between text-white select-none">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              aria-label="Back to App Hub"
              title="Back to App Hub"
            >
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>
            <Link
              to="/app"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition-colors"
            >
              <LayoutGrid size={13} />
              <span>App Hub</span>
            </Link>
          </div>

          <div className="flex flex-col items-center text-center">
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-white">
              {tool.name}
            </span>
            <span className="text-[10px] sm:text-[11px] font-mono text-white/90">
              {tool.badge} • Tool {String(toolIndex + 1).padStart(2, '0')}/{totalTools}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
                aria-label="Search tools"
                title="Search all 14 tools (Ctrl+K)"
              >
                <Search size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              data-testid="theme-toggle"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title="Toggle theme"
            >
              {theme === 'dark' ? (
                <MoonStar size={16} />
              ) : (
                <SunMedium size={16} />
              )}
            </button>
          </div>
        </header>

        {/* Overlapping Rounded-t-[28px] Sheet Card */}
        <div className="flex-1 rounded-t-[28px] bg-w8n-surface text-w8n-fg px-4 sm:px-7 lg:px-10 pt-6 pb-14 space-y-6 shadow-inner">
          {/* Quick Horizontal Service Pill Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            <Link
              to="/app"
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-w8n-elevated text-w8n-secondary hover:text-w8n-fg border border-w8n-border whitespace-nowrap shrink-0 transition-colors"
            >
              ← App Hub
            </Link>
            <Link
              to="/services"
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-w8n-elevated text-w8n-secondary hover:text-w8n-fg border border-w8n-border whitespace-nowrap shrink-0 transition-colors"
            >
              All Services
            </Link>
            {allTools.map((t) => {
              const active = t.path === tool.path;
              return (
                <Link
                  key={t.path}
                  to={t.path}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                    active
                      ? 'bg-[#FF3D5A] text-white shadow-sm'
                      : 'bg-w8n-canvas text-w8n-secondary hover:text-w8n-fg border border-w8n-border'
                  }`}
                >
                  {t.name}
                </Link>
              );
            })}
          </div>

          {/* Tinted Security & Capability Banner */}
          <div className="rounded-3xl bg-[#FF3D5A]/10 border border-[#FF3D5A]/25 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#FF3D5A] text-white flex items-center justify-center shrink-0 shadow-sm">
                <tool.icon size={20} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display font-black text-base sm:text-lg text-w8n-fg">
                    {tool.name}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                      isPlaintextWarning
                        ? 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                        : 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                    }`}
                  >
                    {isPlaintextWarning ? (
                      <AlertTriangle size={11} />
                    ) : (
                      <ShieldCheck size={11} />
                    )}
                    {tool.badge}
                  </span>
                </div>
                <p className="text-xs text-w8n-secondary mt-0.5 line-clamp-2">
                  {tool.desc}
                </p>
              </div>
            </div>

            {/* Step / Capability Pills on Tablet/Desktop */}
            <div className="hidden md:flex flex-wrap items-center gap-1.5 shrink-0">
              {tool.features.map((feat, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-full bg-w8n-surface/90 border border-w8n-border text-[10px] font-semibold text-w8n-secondary"
                >
                  ✓ {feat.split('(')[0].trim()}
                </span>
              ))}
            </div>
          </div>

          {/* Main Interactive Tool Workspace */}
          <div>{children}</div>

          {/* Bottom Ephemeral Guarantee Strip */}
          <div className="pt-4 border-t border-w8n-border flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-w8n-muted">
            <div className="flex items-center gap-1.5">
              {isPlaintextWarning ? (
                <AlertTriangle size={13} className="text-amber-500" />
              ) : (
                <ShieldCheck size={13} className="text-[#10B981]" />
              )}
              <span>
                {tool.isE2EE
                  ? 'Zero-Knowledge Verified • Key stays in browser'
                  : 'Ephemeral Session • Automatic 96h max reaper'}
              </span>
            </div>
            <Link
              to="/more"
              className="text-[#FF3D5A] font-bold hover:underline"
            >
              Verify Crypto Audit →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

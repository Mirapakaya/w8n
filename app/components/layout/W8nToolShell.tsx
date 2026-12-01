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
  PanelLeftOpen,
  PanelLeftClose,
  Lock,
} from 'lucide-react';
import type { ToolItem } from '../../App';
import { useTheme } from '../../context/ThemeContext';
import { useScreen } from '../../context/ScreenContext';
import { AdaptiveSidebar } from './AdaptiveSidebar';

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
  const {
    width,
    height,
    deviceTier,
    isMobile,
    sidebarCollapsed,
    toggleSidebar,
  } = useScreen();

  const isPlaintextWarning = tool.badge.includes('Not E2EE');

  return (
    <div
      className="min-h-[100dvh] w-full bg-w8n-canvas flex"
      data-device-tier={deviceTier}
    >
      {/* Persistent Adaptive Left Sidebar / Icon Rail on Tablet & Desktop */}
      <AdaptiveSidebar
        allTools={allTools}
        activeToolPath={tool.path}
        onOpenSearch={onOpenSearch}
      />

      {/* Fluid Full-Width Main Workspace */}
      <div className="flex-1 min-w-0 w-full flex flex-col pb-20 md:pb-10">
        {/* Sticky Top App Bar */}
        <header className="sticky top-0 z-20 w-full bg-w8n-surface/95 backdrop-blur-md border-b border-w8n-border">
          <div className="w-full px-3.5 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {!isMobile && (
                <button
                  type="button"
                  onClick={toggleSidebar}
                  className="w-9 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors"
                  aria-label={
                    sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
                  }
                  title={
                    sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
                  }
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen size={16} />
                  ) : (
                    <PanelLeftClose size={16} />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/app')}
                className="w-9 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-fg transition-colors"
                aria-label="Back to Tools Hub"
                title="Back to Tools Hub"
              >
                <ChevronLeft size={18} />
              </button>
              <Link
                to="/app"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-w8n-elevated hover:border-[#E54858]/50 border border-w8n-border text-xs font-semibold text-w8n-fg transition-colors"
              >
                <LayoutGrid size={13} className="text-[#E54858]" />
                <span>Tools Hub</span>
              </Link>
            </div>

            <div className="flex flex-col items-center text-center min-w-0">
              <span className="font-display font-bold text-sm sm:text-base tracking-tight text-w8n-fg truncate">
                {tool.name}
              </span>
              <span className="text-[10px] font-mono text-w8n-secondary truncate">
                {tool.badge} • {String(toolIndex + 1).padStart(2, '0')}/
                {totalTools}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                data-testid="header-screen-badge"
                className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-w8n-canvas border border-w8n-border text-[10px] font-mono text-w8n-secondary"
                title="Auto-screen adaptation & 1:1 zoom lock active"
              >
                <Lock size={11} className="text-[#10B981]" />
                <span className="uppercase font-semibold text-w8n-fg">
                  {deviceTier}
                </span>
                <span className="text-w8n-muted">
                  {width}×{height}
                </span>
              </span>

              {onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="w-9 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors"
                  aria-label="Search tools"
                  title="Search tools (Ctrl+K)"
                >
                  <Search size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={toggleTheme}
                data-testid="theme-toggle"
                className="w-9 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                title="Toggle theme"
              >
                {theme === 'dark' ? (
                  <MoonStar size={15} className="text-[#E54858]" />
                ) : (
                  <SunMedium size={15} className="text-[#E54858]" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Full-Width Responsive Content Container */}
        <div className="w-full flex-1 px-3 sm:px-6 lg:px-8 pt-3.5 sm:pt-5 space-y-4">
          {/* Mobile Horizontal Tool Switcher Bar (hidden when desktop sidebar is expanded) */}
          {(isMobile || sidebarCollapsed) && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <Link
                to="/app"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-w8n-surface text-w8n-secondary hover:text-w8n-fg border border-w8n-border whitespace-nowrap shrink-0 transition-colors"
              >
                ← Hub
              </Link>
              <Link
                to="/services"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-w8n-surface text-w8n-secondary hover:text-w8n-fg border border-w8n-border whitespace-nowrap shrink-0 transition-colors"
              >
                All Tools
              </Link>
              {allTools.map((t) => {
                const active = t.path === tool.path;
                return (
                  <Link
                    key={t.path}
                    to={t.path}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 border ${
                      active
                        ? 'bg-[#E54858] border-[#E54858] text-white'
                        : 'bg-w8n-surface text-w8n-secondary hover:text-w8n-fg border-w8n-border'
                    }`}
                  >
                    {t.name}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Main Rounded Surface Sheet — Expands Fluidly Across User Screen */}
          <div className="w-full rounded-2xl bg-w8n-surface border border-w8n-border p-3.5 sm:p-6 lg:p-7 space-y-5">
            {/* Factual Data-Handling & Encryption Boundary Banner */}
            <div className="rounded-xl bg-w8n-elevated border border-w8n-border p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#E54858]/15 border border-[#E54858]/30 text-[#E54858] flex items-center justify-center shrink-0">
                  <tool.icon size={19} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display font-bold text-sm sm:text-base text-w8n-fg">
                      {tool.name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-semibold border ${
                        isPlaintextWarning
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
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
                  <p className="text-xs text-w8n-secondary mt-0.5">
                    {tool.desc}
                  </p>
                </div>
              </div>

              <div className="hidden md:flex flex-wrap items-center gap-1.5 shrink-0">
                {tool.features.map((feat, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-md bg-w8n-surface border border-w8n-border text-[10px] font-medium text-w8n-secondary"
                  >
                    {feat.split('(')[0].trim()}
                  </span>
                ))}
              </div>
            </div>

            {/* Active Tool Workspace */}
            <div className="w-full min-w-0">{children}</div>

            {/* Factual Data Flow Footer */}
            <div className="pt-4 border-t border-w8n-border flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-w8n-muted">
              <div className="flex items-center gap-1.5">
                {isPlaintextWarning ? (
                  <AlertTriangle size={13} className="text-amber-400" />
                ) : (
                  <ShieldCheck size={13} className="text-[#10B981]" />
                )}
                <span>
                  {tool.isE2EE
                    ? 'Client-Side Cryptography • Key or execution stays in browser'
                    : 'Transport-Encrypted Session • Automatic ≤ 96h expiration reaper'}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  to="/security"
                  className="text-w8n-secondary hover:text-w8n-fg transition-colors"
                >
                  Data Flow Details
                </Link>
                <Link
                  to="/more"
                  className="text-[#E54858] font-semibold hover:underline"
                >
                  Crypto Self-Test →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

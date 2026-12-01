import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  Search,
  SunMedium,
  MoonStar,
  PanelLeftClose,
  PanelLeftOpen,
  Activity,
  Trophy,
  Bell,
  Home as HomeIcon,
  Monitor,
  Smartphone,
  Tablet,
  Lock,
} from 'lucide-react';
import type { ToolItem } from '../../App';
import { useTheme } from '../../context/ThemeContext';
import { useScreen } from '../../context/ScreenContext';

interface AdaptiveSidebarProps {
  allTools: ToolItem[];
  activeToolPath?: string;
  onOpenSearch?: () => void;
}

export const AdaptiveSidebar: React.FC<AdaptiveSidebarProps> = ({
  allTools,
  activeToolPath,
  onOpenSearch,
}) => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const {
    width,
    height,
    deviceTier,
    isMobile,
    isTablet,
    sidebarCollapsed,
    toggleSidebar,
  } = useScreen();

  // On mobile (< 768px), navigation is handled by MobileNav bottom bar + compact top bar
  if (isMobile) {
    return null;
  }

  const collapsed = sidebarCollapsed;

  const hubLinks = [
    { path: '/app', label: 'Tools Hub', icon: LayoutGrid },
    { path: '/services', label: 'All Utilities', icon: HomeIcon },
    { path: '/activity', label: 'Session State', icon: Activity },
    { path: '/benchmarks', label: 'Benchmarks', icon: Trophy },
    { path: '/alerts', label: 'Security Posture', icon: Bell },
  ];

  const TierIcon = isTablet ? Tablet : width < 768 ? Smartphone : Monitor;

  return (
    <aside
      aria-label="Adaptive workspace navigation"
      data-testid="adaptive-sidebar"
      data-collapsed={collapsed ? 'true' : 'false'}
      data-device-tier={deviceTier}
      className={`sticky top-0 h-[100dvh] shrink-0 bg-w8n-surface border-r border-w8n-border flex flex-col justify-between transition-[width] duration-200 select-none z-30 ${
        collapsed ? 'w-[72px]' : 'w-[248px]'
      }`}
    >
      {/* Top Brand + Collapse Control */}
      <div className="p-3 border-b border-w8n-border flex items-center justify-between gap-2">
        <Link
          to="/"
          className={`flex items-center gap-2.5 min-w-0 ${
            collapsed ? 'mx-auto' : ''
          }`}
          title="w8n Home (watermelon)"
        >
          <span className="w-9 h-9 rounded-xl bg-[#E54858] text-white flex items-center justify-center font-display font-bold text-base shrink-0">
            w
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-display font-bold text-sm tracking-tight text-w8n-fg leading-none">
                w8n
              </div>
              <div className="text-[10px] font-mono text-w8n-muted truncate mt-0.5">
                w8n.pw • watermelon
              </div>
            </div>
          )}
        </Link>

        {!collapsed && (
          <button
            type="button"
            onClick={toggleSidebar}
            className="w-8 h-8 rounded-lg bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors shrink-0"
            aria-label="Collapse navigation sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose size={15} />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <div className="px-3 pt-2.5 flex justify-center">
          <button
            type="button"
            onClick={toggleSidebar}
            className="w-10 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors"
            aria-label="Expand navigation sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen size={15} />
          </button>
        </div>
      )}

      {/* Quick Search Button */}
      {onOpenSearch && (
        <div className="px-3 pt-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className={`w-full h-9 rounded-xl bg-w8n-canvas hover:border-[#E54858]/50 border border-w8n-border flex items-center text-w8n-secondary hover:text-w8n-fg text-xs transition-colors ${
              collapsed ? 'justify-center px-0' : 'justify-between px-3'
            }`}
            title="Search all utilities (Ctrl+K)"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search size={14} className="text-[#E54858] shrink-0" />
              {!collapsed && <span>Quick Search...</span>}
            </span>
            {!collapsed && (
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-w8n-surface border border-w8n-border text-w8n-muted">
                ⌘K
              </kbd>
            )}
          </button>
        </div>
      )}

      {/* Scrollable Navigation Sections */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-2.5 py-3 space-y-4">
        {/* Hub & Posture Views */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-w8n-muted">
              Workspace Views
            </div>
          )}
          {hubLinks.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === '/app' && location.pathname === '/app/home') ||
              (item.path === '/services' &&
                (location.pathname === '/tools' ||
                  location.pathname === '/app/services'));
            return (
              <Link
                key={item.path}
                to={item.path}
                title={`${item.label}`}
                className={`flex items-center gap-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  collapsed ? 'justify-center h-10 px-0' : 'px-2.5 py-2'
                } ${
                  isActive
                    ? 'bg-[#E54858] text-white'
                    : 'text-w8n-secondary hover:text-w8n-fg hover:bg-w8n-elevated'
                }`}
              >
                <item.icon size={15} className="shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {/* All 15 Utilities */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 flex items-center justify-between text-[10px] font-mono font-semibold uppercase tracking-wider text-w8n-muted">
              <span>Utilities ({allTools.length})</span>
              <span>Mode</span>
            </div>
          )}
          {allTools.map((t) => {
            const isActive = activeToolPath === t.path;
            const isPlaintext = t.badge.includes('Not E2EE');
            return (
              <Link
                key={t.path}
                to={t.path}
                title={`${t.name} — ${t.badge}`}
                className={`flex items-center justify-between gap-2 rounded-xl text-xs font-semibold transition-colors ${
                  collapsed ? 'justify-center h-10 px-0' : 'px-2.5 py-2'
                } ${
                  isActive
                    ? 'bg-[#E54858] text-white'
                    : 'text-w8n-secondary hover:text-w8n-fg hover:bg-w8n-elevated'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <t.icon
                    size={15}
                    className={`shrink-0 ${
                      isActive ? 'text-white' : 'text-[#E54858]'
                    }`}
                  />
                  {!collapsed && <span className="truncate">{t.name}</span>}
                </span>
                {!collapsed && (
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-white'
                        : isPlaintext
                        ? 'bg-amber-400'
                        : 'bg-[#10B981]'
                    }`}
                    title={t.badge}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Live Screen Telemetry + Theme Toggle */}
      <div className="p-2.5 border-t border-w8n-border space-y-2 bg-w8n-canvas/50">
        {!collapsed ? (
          <div
            data-testid="screen-telemetry-badge"
            className="px-2.5 py-2 rounded-xl bg-w8n-surface border border-w8n-border flex items-center justify-between gap-2 text-[10px] font-mono text-w8n-secondary"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <TierIcon size={12} className="text-[#10B981] shrink-0" />
              <span className="truncate uppercase font-semibold text-w8n-fg">
                {deviceTier}
              </span>
              <span className="text-w8n-muted">
                {width}×{height}
              </span>
            </span>
            <span
              className="inline-flex items-center gap-1 text-[#10B981] shrink-0"
              title="Zoom-In & Zoom-Out locked across all screens"
            >
              <Lock size={10} />
              <span>1:1</span>
            </span>
          </div>
        ) : (
          <div
            data-testid="screen-telemetry-badge"
            className="py-1.5 rounded-xl bg-w8n-surface border border-w8n-border flex flex-col items-center justify-center text-[9px] font-mono text-w8n-secondary"
            title={`${deviceTier.toUpperCase()} (${width}×${height}) • Zoom Locked 1:1`}
          >
            <TierIcon size={12} className="text-[#10B981]" />
            <span className="mt-0.5">{width}</span>
          </div>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          data-testid="sidebar-theme-toggle"
          className={`w-full h-9 rounded-xl bg-w8n-elevated hover:border-[#E54858]/50 border border-w8n-border flex items-center justify-center gap-2 text-xs font-semibold text-w8n-fg transition-colors`}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? (
            <>
              <MoonStar size={14} className="text-[#E54858] shrink-0" />
              {!collapsed && <span>Dark Theme</span>}
            </>
          ) : (
            <>
              <SunMedium size={14} className="text-[#E54858] shrink-0" />
              {!collapsed && <span>Light Theme</span>}
            </>
          )}
        </button>
      </div>
    </aside>
  );
};

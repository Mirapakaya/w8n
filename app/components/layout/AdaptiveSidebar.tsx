import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Download,
  Repeat,
  Lock,
  Share2,
  LayoutGrid,
  Settings,
  ShieldCheck,
  Info,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { ToolItem } from '../../App';

interface AdaptiveSidebarProps {
  allTools: ToolItem[];
  onOpenSearch: () => void;
}

/**
 * Exact Cobalt Sidebar.svelte + CobaltLogo.svelte + SidebarTab.svelte
 * Desktop (>535px): 88px sticky vertical rail on left
 * Mobile (<=535px): Fixed bottom horizontal tab bar via Cobalt CSS media query
 */
export const AdaptiveSidebar: React.FC<AdaptiveSidebarProps> = () => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const p = location.pathname;

  const topTabs = [
    {
      name: 'save',
      path: '/',
      icon: Download,
      active: p === '/',
      beta: false,
    },
    {
      name: 'remux',
      path: '/convert',
      icon: Repeat,
      active: p.startsWith('/convert'),
      beta: true,
    },
    {
      name: 'notes',
      path: '/notes',
      icon: Lock,
      active:
        p.startsWith('/notes') ||
        p.startsWith('/g/') ||
        p.startsWith('/ghost/') ||
        p.startsWith('/paste') ||
        p.startsWith('/n/'),
      beta: false,
    },
    {
      name: 'warp',
      path: '/files',
      icon: Share2,
      active: p.startsWith('/files') || p.startsWith('/d/'),
      beta: false,
    },
    {
      name: 'tools',
      path: '/app',
      icon: LayoutGrid,
      active:
        p.startsWith('/app') ||
        p.startsWith('/links') ||
        p.startsWith('/passwords') ||
        p.startsWith('/qr') ||
        p.startsWith('/chat') ||
        p.startsWith('/mail') ||
        p.startsWith('/meet') ||
        p.startsWith('/board') ||
        p.startsWith('/voice') ||
        p.startsWith('/screen') ||
        p.startsWith('/portfolio'),
      beta: false,
    },
  ];

  const bottomTabs = [
    {
      name: 'settings',
      path: '/more',
      icon: Settings,
      active: p === '/more' || p === '/settings',
    },
    {
      name: 'security',
      path: '/security',
      icon: ShieldCheck,
      active: p === '/security' || p === '/retention',
    },
    {
      name: 'about',
      path: '/about',
      icon: Info,
      active:
        p === '/about' ||
        p === '/privacy' ||
        p === '/terms' ||
        p === '/acceptable-use' ||
        p === '/cookies' ||
        p === '/subprocessors' ||
        p === '/contact',
    },
  ];

  return (
    <nav id="sidebar" aria-label="Primary navigation">
      <div id="cobalt-logo" aria-hidden="true">
        <svg
          width="24"
          height="16"
          viewBox="0 0 24 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 15.6363V12.8594L9.47552 8.293L0 3.14038V0.363525L12.8575 7.4908V9.21862L0 15.6363Z"
            fill="currentColor"
          />
          <path
            d="M11.1425 15.6363V12.8594L20.6181 8.293L11.1425 3.14038V0.363525L24 7.4908V9.21862L11.1425 15.6363Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div id="sidebar-tabs" role="tablist">
        <div id="sidebar-actions" className="sidebar-inner-container">
          {topTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.name}
                id={`sidebar-tab-${tab.name}`}
                to={tab.path}
                role="tab"
                aria-selected={tab.active}
                className={`sidebar-tab ${tab.active ? 'active' : ''}`}
              >
                {tab.beta && (
                  <div className="beta-sign" aria-label="beta">
                    β
                  </div>
                )}
                <Icon />
                <span className="tab-title">{tab.name}</span>
              </Link>
            );
          })}
        </div>

        <div id="sidebar-info" className="sidebar-inner-container">
          <button
            type="button"
            id="sidebar-tab-theme"
            onClick={toggleTheme}
            data-testid="theme-toggle"
            className="sidebar-tab"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Moon /> : <Sun />}
            <span className="tab-title">{theme}</span>
          </button>

          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.name}
                id={`sidebar-tab-${tab.name}`}
                to={tab.path}
                role="tab"
                aria-selected={tab.active}
                className={`sidebar-tab ${tab.active ? 'active' : ''}`}
              >
                <Icon />
                <span className="tab-title">{tab.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default AdaptiveSidebar;

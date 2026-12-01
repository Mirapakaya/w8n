import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  LayoutGrid,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const location = useLocation();

  // Section 3.1: Compact 4-destination bottom navigation on phones
  const navItems = [
    { icon: Home, label: 'Home', path: '/app' },
    { icon: LayoutGrid, label: 'Tools', path: '/services' },
    { icon: Share2, label: 'Transfer', path: '/files' },
    { icon: SlidersHorizontal, label: 'Settings', path: '/more' },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-w8n-surface border-t border-w8n-border px-2 pb-[env(safe-area-inset-bottom)]">
      <nav
        aria-label="Mobile bottom navigation"
        className="max-w-md mx-auto h-14 grid grid-cols-4 items-center gap-1"
      >
        {navItems.map((item) => {
          const isHomeActive =
            item.path === '/app' &&
            ['/app', '/app/home'].includes(location.pathname);
          const isToolsActive =
            item.path === '/services' &&
            (['/services', '/tools', '/app/services'].includes(
              location.pathname
            ) ||
              location.pathname.startsWith('/notes') ||
              location.pathname.startsWith('/g/') ||
              location.pathname.startsWith('/ghost/') ||
              location.pathname.startsWith('/paste') ||
              location.pathname.startsWith('/n/') ||
              location.pathname.startsWith('/chat') ||
              location.pathname.startsWith('/mail') ||
              location.pathname.startsWith('/links') ||
              location.pathname.startsWith('/passwords') ||
              location.pathname.startsWith('/qr') ||
              location.pathname.startsWith('/meet') ||
              location.pathname.startsWith('/board') ||
              location.pathname.startsWith('/voice') ||
              location.pathname.startsWith('/screen') ||
              location.pathname.startsWith('/convert') ||
              location.pathname.startsWith('/portfolio') ||
              location.pathname.startsWith('/social'));
          const isTransferActive =
            item.path === '/files' &&
            (location.pathname.startsWith('/files') ||
              location.pathname.startsWith('/d/'));
          const isSettingsActive =
            item.path === '/more' &&
            ['/more', '/settings'].includes(location.pathname);

          const active =
            isHomeActive ||
            (isToolsActive && !isTransferActive && !isSettingsActive) ||
            isTransferActive ||
            isSettingsActive;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center h-11 rounded-xl transition-colors ${
                active
                  ? 'text-[#E54858] font-semibold'
                  : 'text-w8n-secondary hover:text-w8n-fg'
              }`}
            >
              <item.icon size={18} />
              <span className="text-[11px] leading-tight mt-0.5">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

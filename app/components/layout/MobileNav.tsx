import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  LayoutGrid,
  Lock,
  Share2,
  UserCheck,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'Home', path: '/app' },
    { icon: LayoutGrid, label: 'Services', path: '/services' },
    { icon: Lock, label: 'Ghost Note', path: '/notes' },
    { icon: Share2, label: 'Warp Share', path: '/files', badge: '6-Pin' },
    { icon: UserCheck, label: 'Profile', path: '/more' },
  ];

  return (
    <div className="fixed bottom-4 left-0 right-0 z-50 px-3 pointer-events-none flex justify-center">
      <nav
        aria-label="w8n floating bottom dock"
        className="pointer-events-auto w-full max-w-[468px] h-16 rounded-full bg-w8n-surface/95 backdrop-blur-xl border border-w8n-borderStrong shadow-2xl px-2 flex items-center justify-between gap-1"
      >
        {navItems.map((item) => {
          const isMoreAlias =
            item.path === '/more' &&
            ['/more', '/privacy', '/security', '/settings'].includes(
              location.pathname
            );
          const isNotesAlias =
            item.path === '/notes' &&
            (location.pathname.startsWith('/notes') ||
              location.pathname.startsWith('/g/') ||
              location.pathname.startsWith('/ghost/'));
          const isFilesAlias =
            item.path === '/files' &&
            (location.pathname.startsWith('/files') ||
              location.pathname.startsWith('/d/'));

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => {
                const active =
                  isActive || isMoreAlias || isNotesAlias || isFilesAlias;
                return `relative flex items-center justify-center gap-2 h-11 px-4 rounded-full transition-all duration-200 ${
                  active
                    ? 'bg-w8n-fg text-w8n-canvas font-display font-extrabold shadow-md'
                    : 'text-w8n-secondary hover:text-w8n-fg'
                }`;
              }}
            >
              {({ isActive }) => {
                const active =
                  isActive || isMoreAlias || isNotesAlias || isFilesAlias;
                return (
                  <>
                    <item.icon
                      size={18}
                      className={active ? 'text-[#FF3D5A]' : ''}
                    />
                    {active && (
                      <span className="text-xs tracking-tight whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                    {!active && item.badge && (
                      <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#FF3D5A]" />
                    )}
                  </>
                );
              }}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

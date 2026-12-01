import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  ShieldAlert,
  Share2,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const navItems = [
    { icon: LayoutGrid, label: 'Workspace', path: '/' },
    { icon: ShieldAlert, label: 'Ghost Note', path: '/notes' },
    { icon: Share2, label: 'Warp Share', path: '/files' },
    { icon: MessageSquare, label: 'Chat', path: '/chat' },
    { icon: SlidersHorizontal, label: 'Privacy', path: '/more' },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-w8n-surface/95 backdrop-blur-md border-t border-w8n-border px-2 flex items-center justify-around"
    >
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-colors ${
              isActive
                ? 'text-[#F43F5E]'
                : 'text-w8n-secondary hover:text-w8n-fg'
            }`
          }
        >
          <item.icon size={18} />
          <span className="text-[10px] font-medium mt-0.5 tracking-tight">
            {item.label}
          </span>
        </NavLink>
      ))}
    </nav>
  );
};

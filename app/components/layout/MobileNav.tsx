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
    { icon: LayoutGrid, label: 'Platform', path: '/' },
    { icon: ShieldAlert, label: 'Ghost Note', path: '/notes' },
    { icon: Share2, label: 'Warp Share', path: '/files' },
    { icon: MessageSquare, label: 'E2EE Chat', path: '/chat' },
    { icon: SlidersHorizontal, label: 'Privacy', path: '/more' },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-w8n-surface/95 backdrop-blur-xl border-t border-w8n-border px-2 flex items-center justify-around"
    >
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all ${
              isActive
                ? 'bg-[#FF3D5A]/15 text-[#FF3D5A] font-bold'
                : 'text-w8n-secondary hover:text-w8n-fg'
            }`
          }
        >
          <item.icon size={18} />
          <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
            {item.label}
          </span>
        </NavLink>
      ))}
    </nav>
  );
};

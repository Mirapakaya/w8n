import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Mail, MessageSquare, ArrowRightLeft, MoreHorizontal } from 'lucide-react';

const items = [
  { icon: Home,           label: 'Home',  path: '/' },
  { icon: Mail,           label: 'Mail',  path: '/mail' },
  { icon: MessageSquare,  label: 'Chat',  path: '/chat' },
  { icon: ArrowRightLeft, label: 'Files', path: '/files' },
  { icon: MoreHorizontal, label: 'More',  path: '/more' },
];

export const MobileNav: React.FC = () => {
  const { pathname } = useLocation();
  const active = (p: string) => p === '/' ? pathname === '/' : pathname.startsWith(p);

  return (
    <nav className="md:hidden shrink-0 bg-white/90 dark:bg-[#131313]/90 backdrop-blur-xl border-t border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] pb-[env(safe-area-inset-bottom)] z-[100]">
      <div className="flex justify-around items-center h-[52px] px-1">
        {items.map((item) => {
          const on = active(item.path);
          return (
            <Link key={item.path} to={item.path}
              className={`flex flex-col items-center justify-center flex-1 h-full gap-[3px] transition-all active:scale-90 ${on ? 'text-[#0f0f0f] dark:text-[#e1e1e1]' : 'text-[#adadb7] dark:text-[#383838]'}`}
            >
              <item.icon size={20} strokeWidth={on ? 2.5 : 1.8} />
              <span className={`text-[9px] font-[700] tracking-[0.08em] uppercase leading-none ${on ? 'opacity-100' : 'opacity-70'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

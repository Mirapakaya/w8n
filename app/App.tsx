import React, { useState, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Link,
  NavLink,
  useNavigate,
} from 'react-router-dom';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { DialogProvider } from './context/DialogContext';
import { MobileNav } from './components/layout/MobileNav';
import { Logo } from './components/ui/Logo';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import {
  SunMedium,
  MoonStar,
  ShieldCheck,
  Lock,
  Share2,
  FileCode2,
  Link2,
  KeyRound,
  QrCode,
  MessageSquare,
  Mail,
  Video,
  PenTool,
  Mic,
  MonitorPlay,
  FileSpreadsheet,
  SlidersHorizontal,
  LayoutGrid,
  Search,
  X,
} from 'lucide-react';
import { FileConverter } from './components/tools/FileConverter';
import { Home } from './pages/Home';
import { TempMail } from './pages/TempMail';
import { TempChat } from './pages/TempChat';
import { TempNotes } from './pages/TempNotes';
import { FileShare } from './pages/FileShare';
import { ShortLinks } from './pages/ShortLinks';
import { TempPaste } from './pages/TempPaste';
import { TempVoice } from './pages/TempVoice';
import { Meeting } from './pages/Meeting';
import { PasswordGen } from './pages/PasswordGen';
import { QrCodes } from './pages/QrCodes';
import { ScreenRecord } from './pages/ScreenRecord';
import { TempWhiteboard } from './pages/TempWhiteboard';
import { More } from './pages/More';
import { NotFound } from './pages/NotFound';

export interface ToolItem {
  name: string;
  path: string;
  category: string;
  badge: string;
  desc: string;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
}

export const W8N_TOOLS: ToolItem[] = [
  {
    name: 'Ghost Note',
    path: '/notes',
    category: 'Zero-Knowledge & Crypto',
    badge: 'E2EE #fragment',
    desc: 'Burn-after-read notes encrypted in-browser with AES-256-GCM.',
    icon: Lock,
  },
  {
    name: 'Key Gen',
    path: '/passwords',
    category: 'Zero-Knowledge & Crypto',
    badge: 'Local CSPRNG',
    desc: 'High-entropy cryptographic passwords and passphrases.',
    icon: KeyRound,
  },
  {
    name: 'QR Maker',
    path: '/qr',
    category: 'Zero-Knowledge & Crypto',
    badge: 'Local Render',
    desc: 'Zero-leakage local QR generator for URLs, text, and Wi-Fi.',
    icon: QrCode,
  },
  {
    name: 'Warp Share',
    path: '/files',
    category: 'Ephemeral Transfer',
    badge: 'Optional E2EE',
    desc: 'Encrypted file transfer with 6-character CSPRNG codes and SHA-256 verification.',
    icon: Share2,
  },
  {
    name: 'Text Drop',
    path: '/paste',
    category: 'Ephemeral Transfer',
    badge: 'E2EE / 96h TTL',
    desc: 'Ephemeral code and markdown snippets with burn-after-read.',
    icon: FileCode2,
  },
  {
    name: 'Trim Link',
    path: '/links',
    category: 'Ephemeral Transfer',
    badge: 'SSRF Hardened',
    desc: 'First-party URL shortener with click counters and QR export.',
    icon: Link2,
  },
  {
    name: 'Secret Chat',
    path: '/chat',
    category: 'Ephemeral Comms',
    badge: 'PBKDF2 AES-GCM',
    desc: 'Real-time rooms with client-side passphrase encryption and auto-wipe.',
    icon: MessageSquare,
  },
  {
    name: 'Burner Mail',
    path: '/mail',
    category: 'Ephemeral Comms',
    badge: 'Not E2EE (Plaintext)',
    desc: 'Disposable inbox with instant OTP verification simulator.',
    icon: Mail,
  },
  {
    name: 'Secure Meet',
    path: '/meet',
    category: 'Ephemeral Comms',
    badge: 'WebRTC P2P',
    desc: 'Peer-to-peer WebRTC audio/video room with local media preview.',
    icon: Video,
  },
  {
    name: 'Whiteboard',
    path: '/board',
    category: 'Ephemeral Comms',
    badge: 'Live Canvas',
    desc: 'Collaborative drawing canvas with dark/light paper modes.',
    icon: PenTool,
  },
  {
    name: 'Converter',
    path: '/convert',
    category: 'Local Media & Build',
    badge: '100% Browser',
    desc: 'Convert Image, PDF, JSON, CSV, and Markdown locally in RAM.',
    icon: FileSpreadsheet,
  },
  {
    name: 'Voice Memo',
    path: '/voice',
    category: 'Local Media & Build',
    badge: 'Local Capture',
    desc: 'Record audio locally in browser memory with optional 96h link.',
    icon: Mic,
  },
  {
    name: 'Screen Rec',
    path: '/screen',
    category: 'Local Media & Build',
    badge: 'Display Stream',
    desc: 'Zero-install browser screen recording with instant WebM save.',
    icon: MonitorPlay,
  },
  {
    name: 'Privacy Center',
    path: '/more',
    category: 'Governance',
    badge: 'Zero Telemetry',
    desc: 'Inspect local storage, export JSON, or execute cryptographic wipe.',
    icon: SlidersHorizontal,
  },
];

const ROUTE_TITLES: Record<string, string> = {
  '/': 'workspace',
  '/notes': 'ghost-note',
  '/files': 'warp-share',
  '/paste': 'text-drop',
  '/links': 'trim-link',
  '/passwords': 'key-gen',
  '/qr': 'qr-maker',
  '/chat': 'secret-chat',
  '/mail': 'burner-mail',
  '/meet': 'secure-meet',
  '/board': 'whiteboard',
  '/voice': 'voice-memo',
  '/screen': 'screen-rec',
  '/convert': 'converter',
  '/more': 'privacy-center',
  '/settings': 'privacy-center',
  '/privacy': 'privacy-center',
  '/security': 'privacy-center',
};

const AppShell: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setQuickOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentSlug =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/g/') || location.pathname.startsWith('/ghost/')
      ? 'ghost-note'
      : location.pathname.startsWith('/d/')
      ? 'warp-share'
      : location.pathname.startsWith('/paste/') || location.pathname.startsWith('/n/')
      ? 'text-drop'
      : location.pathname.startsWith('/chat/')
      ? 'secret-chat'
      : location.pathname.startsWith('/meet/')
      ? 'secure-meet'
      : 'module');

  const topQuickLinks = [
    { label: 'Workspace', path: '/' },
    { label: 'Ghost Note', path: '/notes' },
    { label: 'Warp Share', path: '/files' },
    { label: 'Secret Chat', path: '/chat' },
    { label: 'Burner Mail', path: '/mail' },
  ];

  const categories = Array.from(new Set(W8N_TOOLS.map((t) => t.category)));

  const filteredModalTools = W8N_TOOLS.filter(
    (t) =>
      t.name.toLowerCase().includes(quickQuery.toLowerCase()) ||
      t.desc.toLowerCase().includes(quickQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(quickQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-w8n-canvas text-w8n-fg">
      <a
        href="#w8n-main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#FF3D5A] focus:text-white focus:font-mono focus:text-xs"
      >
        Skip to main workspace
      </a>
      <header className="sticky top-0 z-40 h-14 bg-w8n-surface/90 backdrop-blur-md border-b border-w8n-border px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-2.5 focus:outline-none group"
            aria-label="w8n home"
          >
            <Logo className="w-8 h-8 group-hover:border-[#FF3D5A]/50 transition-colors" />
            <span className="font-display font-extrabold text-lg tracking-tight lowercase text-w8n-fg">
              w<span className="text-[#FF3D5A]">8</span>n
            </span>
          </Link>
          <span className="text-w8n-muted font-mono text-xs select-none">/</span>
          <span className="font-mono text-xs text-w8n-secondary truncate">
            {currentSlug}
          </span>
        </div>

        <nav
          aria-label="Primary tools"
          className="hidden md:flex items-center gap-1"
        >
          {topQuickLinks.map((item) => {
            const active =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-w8n-elevated text-w8n-fg border border-w8n-borderStrong'
                    : 'text-w8n-secondary hover:text-w8n-fg hover:bg-w8n-elevated/60'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={() => setQuickOpen(true)}
            className="ml-2 h-8 px-2.5 rounded-lg bg-w8n-canvas border border-w8n-border hover:border-w8n-borderStrong text-w8n-muted hover:text-w8n-fg text-xs font-mono inline-flex items-center gap-2 transition-colors"
            title="Jump to any w8n tool (Ctrl+K)"
          >
            <Search size={13} />
            <span>Jump</span>
            <kbd className="text-[10px] px-1 py-0.5 rounded bg-w8n-elevated text-w8n-secondary">
              ⌘K
            </kbd>
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/more"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono text-w8n-secondary hover:text-w8n-fg px-2.5 py-1.5 rounded-lg hover:bg-w8n-elevated transition-colors"
            title="Inspect local storage & privacy guarantees"
          >
            <ShieldCheck size={14} className="text-[#10B981]" />
            <span>Zero-Telemetry</span>
          </Link>

          <button
            onClick={() => setQuickOpen(true)}
            className="md:hidden h-9 w-9 rounded-lg bg-w8n-elevated border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg"
            aria-label="Search tools"
          >
            <Search size={16} />
          </button>

          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            data-testid="theme-toggle"
            className="h-9 px-3 rounded-lg bg-w8n-elevated border border-w8n-borderStrong hover:border-[#FF3D5A]/50 text-w8n-fg text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <MoonStar size={14} className="text-[#FF3D5A]" />
                <span className="hidden sm:inline">Dark</span>
              </>
            ) : (
              <>
                <SunMedium size={14} className="text-[#E11D48]" />
                <span className="hidden sm:inline">Light</span>
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 flex">
        <aside
          aria-label="Tool directory sidebar"
          className="hidden lg:flex w-60 shrink-0 flex-col border-r border-w8n-border bg-w8n-surface/50 px-3 py-4 select-none"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium mb-4 transition-colors ${
                isActive
                  ? 'bg-[#FF3D5A]/15 text-[#FF3D5A] border border-[#FF3D5A]/30'
                  : 'text-w8n-secondary hover:text-w8n-fg hover:bg-w8n-elevated'
              }`
            }
          >
            <LayoutGrid size={15} />
            <span>All w8n Utilities ({W8N_TOOLS.length})</span>
          </NavLink>

          <div className="space-y-4 overflow-y-auto pr-1">
            {categories.map((cat) => (
              <div key={cat}>
                <div className="px-3 mb-1.5 text-[10px] font-mono uppercase tracking-wider text-w8n-muted">
                  {cat}
                </div>
                <div className="space-y-0.5">
                  {W8N_TOOLS.filter((t) => t.category === cat).map((tool) => (
                    <NavLink
                      key={tool.path}
                      to={tool.path}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-w8n-elevated text-w8n-fg border border-w8n-borderStrong'
                            : 'text-w8n-secondary hover:text-w8n-fg hover:bg-w8n-elevated/50'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2 truncate">
                        <tool.icon size={14} className="shrink-0 text-[#FF3D5A]" />
                        <span className="truncate">{tool.name}</span>
                      </span>
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-4 border-t border-w8n-border px-3">
            <div className="text-[11px] font-mono text-w8n-muted leading-relaxed">
              <span className="text-w8n-fg font-semibold">w8n</span> · watermelon
              <br />
              Use it. Lose it. Nobody else sees it.
            </div>
          </div>
        </aside>

        <main
          id="w8n-main-workspace"
          tabIndex={-1}
          className="flex-1 min-w-0 pb-20 lg:pb-10 focus:outline-none"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/notes" element={<TempNotes />} />
              <Route path="/g/:id" element={<TempNotes />} />
              <Route path="/ghost/:id" element={<TempNotes />} />
              <Route path="/files" element={<FileShare />} />
              <Route path="/d/:code" element={<FileShare />} />
              <Route path="/paste" element={<TempPaste />} />
              <Route path="/paste/:id" element={<TempPaste />} />
              <Route path="/n/:id" element={<TempPaste />} />
              <Route path="/links" element={<ShortLinks />} />
              <Route path="/passwords" element={<PasswordGen />} />
              <Route path="/qr" element={<QrCodes />} />
              <Route path="/chat" element={<TempChat />} />
              <Route path="/chat/:roomId" element={<TempChat />} />
              <Route path="/mail" element={<TempMail />} />
              <Route path="/meet" element={<Meeting />} />
              <Route path="/meet/:roomId" element={<Meeting />} />
              <Route path="/board" element={<TempWhiteboard />} />
              <Route path="/voice" element={<TempVoice />} />
              <Route path="/screen" element={<ScreenRecord />} />
              <Route path="/convert" element={<FileConverter />} />
              <Route path="/more" element={<More />} />
              <Route path="/settings" element={<More />} />
              <Route path="/privacy" element={<More />} />
              <Route path="/security" element={<More />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </main>
      </div>

      {quickOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Quick tool launcher"
        >
          <div
            className="fixed inset-0"
            onClick={() => setQuickOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-w8n-surface border border-w8n-borderStrong rounded-xl shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-w8n-border">
              <Search size={16} className="text-[#FF3D5A]" />
              <input
                type="text"
                autoFocus
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search w8n utilities (e.g., Ghost Note, E2EE, QR, PDF)..."
                className="flex-1 bg-transparent text-sm text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
              />
              <button
                onClick={() => setQuickOpen(false)}
                className="p-1 text-w8n-muted hover:text-w8n-fg"
                aria-label="Close launcher"
              >
                <X size={15} />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredModalTools.map((tool) => (
                <button
                  key={tool.path}
                  onClick={() => {
                    navigate(tool.path);
                    setQuickOpen(false);
                    setQuickQuery('');
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-w8n-elevated text-left transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-w8n-elevated border border-w8n-border flex items-center justify-center text-[#FF3D5A] shrink-0">
                      <tool.icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-w8n-fg group-hover:text-[#FF3D5A] transition-colors">
                        {tool.name}
                      </div>
                      <div className="text-[11px] text-w8n-secondary truncate">
                        {tool.desc}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-w8n-muted shrink-0 ml-3">
                    {tool.badge}
                  </span>
                </button>
              ))}
              {filteredModalTools.length === 0 && (
                <div className="py-8 text-center text-xs text-w8n-muted">
                  No matching utilities found for "{quickQuery}"
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <MobileNav />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <DialogProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </DialogProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

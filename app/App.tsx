import React, { useState, useEffect, Suspense } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Link,
  useNavigate,
} from 'react-router-dom';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { DialogProvider } from './context/DialogContext';
import { ScreenProvider, useScreen } from './context/ScreenContext';
import { MobileNav } from './components/layout/MobileNav';
import { W8nToolShell } from './components/layout/W8nToolShell';
import { Logo } from './components/ui/Logo';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import {
  SunMedium,
  MoonStar,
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
  ArrowUpRight,
  CheckCircle2,
  Briefcase,
} from 'lucide-react';
import { Home } from './pages/Home';
import { AppDashboard } from './pages/AppDashboard';
import { NotFound } from './pages/NotFound';
import { LegalPages } from './pages/LegalPages';

// Lazy-loaded tool routes for optimal mobile initial bundle performance
const FileConverter = React.lazy(() => import('./components/tools/FileConverter'));
const TempMail = React.lazy(() => import('./pages/TempMail'));
const TempChat = React.lazy(() => import('./pages/TempChat'));
const TempNotes = React.lazy(() => import('./pages/TempNotes'));
const FileShare = React.lazy(() => import('./pages/FileShare'));
const ShortLinks = React.lazy(() => import('./pages/ShortLinks'));
const TempPaste = React.lazy(() => import('./pages/TempPaste'));
const TempVoice = React.lazy(() => import('./pages/TempVoice'));
const Meeting = React.lazy(() => import('./pages/Meeting'));
const PasswordGen = React.lazy(() => import('./pages/PasswordGen'));
const QrCodes = React.lazy(() => import('./pages/QrCodes'));
const ScreenRecord = React.lazy(() => import('./pages/ScreenRecord'));
const TempWhiteboard = React.lazy(() => import('./pages/TempWhiteboard'));
const More = React.lazy(() => import('./pages/More'));
const PortfolioMaker = React.lazy(() => import('./pages/PortfolioMaker'));
const SocialNotice = React.lazy(() => import('./pages/SocialNotice'));

export interface ToolItem {
  name: string;
  path: string;
  category: string;
  badge: string;
  tagline: string;
  desc: string;
  features: string[];
  isE2EE: boolean;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
}

export const W8N_TOOLS: ToolItem[] = [
  {
    name: 'Ghost Note',
    path: '/notes',
    category: 'Client-Side Crypto',
    badge: 'E2EE #fragment',
    tagline: 'Burn-after-read client-side encrypted notes.',
    desc: 'Plaintext is Gzip-compressed (W8NZ) and encrypted in your browser with AES-256-GCM before upload. The key stays in your URL #fragment.',
    features: [
      'Pre-encryption Gzip W8NZ compression',
      '256-bit key isolated in URL #fragment',
      'Burn-on-read + SHA-256 manual burn token',
    ],
    isE2EE: true,
    icon: Lock,
  },
  {
    name: 'Warp Share',
    path: '/files',
    category: 'Ephemeral Transfer',
    badge: 'E2EE Stream',
    tagline: 'Encrypted file transfer with 6-digit pickup codes.',
    desc: 'Transfer up to 25 MB with client-side AES-256-GCM encryption, SHA-256 integrity verification, and 0x00 local file overwrite on expiry.',
    features: [
      '6-character CSPRNG pickup code & QR handoff',
      'Client-side W8NZ Gzip + AES-256-GCM mode',
      '0x00 byte overwrite before local file unlink',
    ],
    isE2EE: true,
    icon: Share2,
  },
  {
    name: 'Text Drop',
    path: '/paste',
    category: 'Ephemeral Transfer',
    badge: 'E2EE / 96h TTL',
    tagline: 'Encrypted code snippets and developer pastebin.',
    desc: 'Share structured code, logs, or configs with client-side AES-256-GCM encryption, syntax formatting, and optional single-view burn.',
    features: [
      'Client-side AES-256-GCM ciphertext storage',
      'Pre-encryption W8NZ deflate compression',
      'Configurable TTL up to 96 hours or burn-on-read',
    ],
    isE2EE: true,
    icon: FileCode2,
  },
  {
    name: 'Secret Chat',
    path: '/chat',
    category: 'Ephemeral Comms',
    badge: 'PBKDF2 AES-GCM',
    tagline: 'In-memory rooms with passphrase encryption.',
    desc: 'Real-time ephemeral rooms encrypted in browser memory using a key derived from your shared passphrase via PBKDF2-SHA256 (100k iterations).',
    features: [
      'PBKDF2-SHA256 + AES-256-GCM in browser memory',
      'Server relays ciphertext packets in memory',
      'One-click room wipe clears connected peers',
    ],
    isE2EE: true,
    icon: MessageSquare,
  },
  {
    name: 'Burner Mail',
    path: '/mail',
    category: 'Ephemeral Comms',
    badge: 'Not E2EE (Plaintext)',
    tagline: 'Disposable inbox with local OTP test simulator.',
    desc: 'Test verification workflows and disposable inboxes. Explicitly badged as standard plaintext email (not end-to-end encrypted).',
    features: [
      'Instant disposable inbox address generation',
      '1-click simulated OTP verification dispatch',
      'Honest disclosure: SMTP email is not E2EE',
    ],
    isE2EE: false,
    icon: Mail,
  },
  {
    name: 'Trim Link',
    path: '/links',
    category: 'Ephemeral Transfer',
    badge: 'SSRF Hardened',
    tagline: 'First-party URL shortener with SSRF protection.',
    desc: 'Create ephemeral short links with custom slugs, RFC 1918/IPv6 SSRF validation, and local QR code export.',
    features: [
      'Blocks private IPv4/IPv6 & cloud metadata SSRF',
      'Custom alias or CSPRNG 7-character short code',
      'Automatic expiry reaper up to 96 hours',
    ],
    isE2EE: false,
    icon: Link2,
  },
  {
    name: 'Key Gen',
    path: '/passwords',
    category: 'Client-Side Crypto',
    badge: 'Local CSPRNG',
    tagline: 'High-entropy passwords & diceware passphrases.',
    desc: 'Generate cryptographic keys, passwords, and passphrases locally using window.crypto.getRandomValues() with zero network calls.',
    features: [
      'Browser WebCrypto CSPRNG execution',
      'Real-time Shannon entropy & crack-time math',
      'Zero network transmissions or server storage',
    ],
    isE2EE: true,
    icon: KeyRound,
  },
  {
    name: 'QR Maker',
    path: '/qr',
    category: 'Client-Side Crypto',
    badge: 'Local Render',
    tagline: 'In-browser SVG/PNG QR code studio.',
    desc: 'Render custom QR codes for URLs, Wi-Fi credentials, and text directly on an HTML5 Canvas in browser memory.',
    features: [
      'Rendered locally in browser memory',
      'Custom foreground/background contrast presets',
      'High-DPI PNG download with zero server requests',
    ],
    isE2EE: true,
    icon: QrCode,
  },
  {
    name: 'Secure Meet',
    path: '/meet',
    category: 'Ephemeral Comms',
    badge: 'WebRTC P2P',
    tagline: 'Peer-to-peer WebRTC audio and video rooms.',
    desc: 'Launch ephemeral video/audio briefings with DTLS-SRTP peer streams, screen sharing, and route-scoped camera/mic permissions.',
    features: [
      'WebRTC DTLS-SRTP encrypted peer media streams',
      'Hardware permissions scoped to /meet route',
      'Same-origin signaling with 16-peer room cap',
    ],
    isE2EE: true,
    icon: Video,
  },
  {
    name: 'Whiteboard',
    path: '/board',
    category: 'Ephemeral Comms',
    badge: 'Live Canvas',
    tagline: 'Collaborative vector sketchpad with PNG export.',
    desc: 'Draw diagrams, architecture flows, and wireframes in real time with multi-peer Socket.IO sync or offline local canvas mode.',
    features: [
      'Real-time stroke sync across room participants',
      'Dark & light blueprint paper modes',
      '1-click lossless local PNG snapshot export',
    ],
    isE2EE: false,
    icon: PenTool,
  },
  {
    name: 'Converter',
    path: '/convert',
    category: 'Local Media & Build',
    badge: '100% Browser',
    tagline: 'In-memory Image, PDF, JSON & CSV converter.',
    desc: 'Convert images (PNG/JPEG/WebP/PDF) and transform JSON/CSV datasets locally inside browser RAM without uploading files.',
    features: [
      'Zero server uploads—files stay in browser tab',
      'HTML5 Canvas image & PDF transcoding',
      'Instant JSON/CSV transformation',
    ],
    isE2EE: true,
    icon: FileSpreadsheet,
  },
  {
    name: 'Voice Memo',
    path: '/voice',
    category: 'Local Media & Build',
    badge: 'Local + 96h Share',
    tagline: 'Browser audio recorder with optional temporary share.',
    desc: 'Capture voice notes locally via MediaRecorder with live waveform visualization, local WebM save, or optional 96-hour share link.',
    features: [
      'Route-scoped microphone Permissions-Policy',
      'Download locally or upload 15 MB max stream',
      'Backed by 0x00 zero-fill blob reaper',
    ],
    isE2EE: false,
    icon: Mic,
  },
  {
    name: 'Screen Rec',
    path: '/screen',
    category: 'Local Media & Build',
    badge: 'Display Stream',
    tagline: 'Browser screen & tab recording to WebM.',
    desc: 'Record application windows or browser tabs directly to WebM in browser memory with instant local save or optional 96-hour share link.',
    features: [
      'Native getDisplayMedia capture with system audio',
      'Instant local WebM download',
      'Optional 25 MB ephemeral cloud stream link',
    ],
    isE2EE: false,
    icon: MonitorPlay,
  },
  {
    name: 'Portfolio Maker',
    path: '/portfolio',
    category: 'Local Media & Build',
    badge: 'Local Export',
    tagline: 'Sanitized single-file HTML portfolio builder.',
    desc: 'Build a clean developer portfolio in browser memory and export a standalone XSS-escaped HTML file or JSON backup.',
    features: [
      'Strict HTML entity escaping on all inputs',
      '1-click standalone single-file HTML export',
      'Zero server-hosted user pages',
    ],
    isE2EE: true,
    icon: Briefcase,
  },
  {
    name: 'Settings & Audit',
    path: '/more',
    category: 'Governance',
    badge: 'Crypto Self-Test',
    tagline: 'Verify WebCrypto AES-GCM & manage local storage.',
    desc: 'Run an in-browser AES-256-GCM + W8NZ compression self-test, inspect server resource budget, or clear local browser storage.',
    features: [
      'Live browser Pre-E2EE Gzip + AES-256-GCM self-test',
      'Complete per-tool encryption honesty ledger',
      '1-click wipe of localStorage & IndexedDB',
    ],
    isE2EE: true,
    icon: SlidersHorizontal,
  },
];

const LEGAL_PATHS = [
  '/privacy',
  '/terms',
  '/acceptable-use',
  '/cookies',
  '/retention',
  '/security',
  '/subprocessors',
  '/contact',
  '/about',
];

const ToolLoadingFallback: React.FC = () => (
  <div className="p-8 rounded-2xl bg-w8n-canvas border border-w8n-border animate-pulse space-y-4">
    <div className="h-5 w-48 rounded bg-w8n-elevated" />
    <div className="h-32 w-full rounded-xl bg-w8n-elevated" />
  </div>
);

const AppShell: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { width, height, deviceTier } = useScreen();
  const location = useLocation();
  const navigate = useNavigate();
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [activeAnchor, setActiveAnchor] = useState('services');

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

  const isHome = location.pathname === '/';
  const isLegalPage = LEGAL_PATHS.includes(location.pathname);
  const isAppDashboard = [
    '/app',
    '/app/home',
    '/services',
    '/tools',
    '/app/services',
    '/activity',
    '/alerts',
    '/benchmarks',
  ].includes(location.pathname);

  const activeTool =
    !isLegalPage &&
    (W8N_TOOLS.find(
      (t) =>
        location.pathname === t.path ||
        (t.path === '/notes' &&
          (location.pathname.startsWith('/g/') ||
            location.pathname.startsWith('/ghost/'))) ||
        (t.path === '/files' && location.pathname.startsWith('/d/')) ||
        (t.path === '/paste' &&
          (location.pathname.startsWith('/paste/') ||
            location.pathname.startsWith('/n/'))) ||
        (t.path === '/chat' && location.pathname.startsWith('/chat/')) ||
        (t.path === '/meet' && location.pathname.startsWith('/meet/')) ||
        (t.path === '/more' &&
          ['/more', '/settings'].includes(location.pathname))
    ) ||
      (location.pathname === '/social'
        ? {
            name: 'Social Notice',
            path: '/social',
            category: 'Governance',
            badge: 'Compliance Notice',
            tagline: 'Deprecation notice for third-party media scraping.',
            desc: 'Explains why external social stream downloading is disabled and links to supported local browser utilities.',
            features: ['Platform ToS Compliance', 'First-Party Local Alternatives'],
            isE2EE: false,
            icon: SlidersHorizontal,
          }
        : undefined));

  const activeToolIndex = activeTool
    ? Math.max(
        0,
        W8N_TOOLS.findIndex((t) => t.path === activeTool.path)
      )
    : 0;

  const isSuperAppView = isAppDashboard || (Boolean(activeTool) && !isHome);

  const homeNavPills = [
    { id: 'services', label: 'Tools', href: '/#services' },
    { id: 'workflow', label: 'Data Flow', href: '/#workflow' },
    { id: 'how-it-works', label: 'How It Works', href: '/#how-it-works' },
    { id: 'why-w8n', label: 'Comparison', href: '/#why-w8n' },
    { id: 'ecosystem', label: 'Controls', href: '/#ecosystem' },
    { id: 'faq', label: 'FAQ', href: '/#faq' },
  ];

  const filteredModalTools = W8N_TOOLS.filter(
    (t) =>
      t.name.toLowerCase().includes(quickQuery.toLowerCase()) ||
      t.desc.toLowerCase().includes(quickQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(quickQuery.toLowerCase())
  );

  const handleAnchorClick = (id: string) => {
    setActiveAnchor(id);
    if (!isHome) {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col bg-w8n-canvas text-w8n-fg selection:bg-[#E54858] selection:text-white"
      data-device-tier={deviceTier}
    >
      <a
        href="#w8n-main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#E54858] focus:text-white focus:font-mono focus:text-xs"
      >
        Skip to main workspace
      </a>

      {/* Top Header on Public Landing & Legal Pages */}
      {!isSuperAppView && (
        <div className="sticky top-0 z-40">
          <div className="h-[2px] w-full bg-[#E54858]" />
          <header className="h-15 bg-w8n-surface/95 backdrop-blur-md border-b border-w8n-border px-3.5 sm:px-6 lg:px-10">
            <div className="max-w-[1760px] w-full mx-auto h-14 flex items-center justify-between gap-3">
              <Link
                to="/"
                className="flex items-center gap-3 focus:outline-none group shrink-0"
                aria-label="w8n home"
              >
                <Logo showWordmark />
              </Link>

              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center rounded-xl bg-w8n-elevated border border-w8n-border p-1 gap-0.5"
              >
                {homeNavPills.map((pill) => {
                  const isActive = isHome && activeAnchor === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => handleAnchorClick(pill.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-w8n-surface text-w8n-fg font-semibold border border-w8n-borderStrong'
                          : 'text-w8n-secondary hover:text-w8n-fg'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setQuickOpen(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-w8n-secondary hover:text-[#E54858] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  title="Search tools (Ctrl+K)"
                >
                  <Search size={12} />
                  <span>Search</span>
                  <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-w8n-surface border border-w8n-border text-w8n-muted">
                    ⌘K
                  </kbd>
                </button>
              </nav>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  data-testid="public-screen-badge"
                  className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-w8n-canvas border border-w8n-border text-[10px] font-mono text-w8n-secondary"
                >
                  <Lock size={11} className="text-[#10B981]" />
                  <span className="uppercase font-semibold text-w8n-fg">
                    {deviceTier}
                  </span>
                  <span className="text-w8n-muted">
                    {width}×{height}
                  </span>
                </span>

                <Link
                  to="/app"
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-w8n-fg hover:text-[#E54858] px-3 py-2 rounded-xl bg-w8n-elevated border border-w8n-borderStrong transition-colors whitespace-nowrap"
                >
                  <LayoutGrid size={13} className="text-[#E54858]" />
                  <span>Tools Hub</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setQuickOpen(true)}
                  className="lg:hidden h-9 w-9 rounded-xl bg-w8n-elevated border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg"
                  aria-label="Search tools"
                >
                  <Search size={15} />
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  data-testid="theme-toggle"
                  className="h-9 px-3 rounded-xl bg-w8n-elevated border border-w8n-borderStrong hover:border-[#E54858]/50 text-w8n-fg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  {theme === 'dark' ? (
                    <>
                      <MoonStar size={13} className="text-[#E54858]" />
                      <span className="hidden sm:inline">Dark</span>
                    </>
                  ) : (
                    <>
                      <SunMedium size={13} className="text-[#E54858]" />
                      <span className="hidden sm:inline">Light</span>
                    </>
                  )}
                </button>

                <Link
                  to="/notes"
                  className="h-9 px-3.5 sm:px-4 rounded-xl bg-[#E54858] hover:bg-[#D43848] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span>Ghost Note</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          </header>
        </div>
      )}

      {/* Main Content Canvas */}
      <main
        id="w8n-main-workspace"
        tabIndex={-1}
        className={`flex-1 min-w-0 w-full focus:outline-none ${
          isSuperAppView ? '' : 'pb-16'
        }`}
      >
        {isAppDashboard ? (
          <AppDashboard onOpenSearch={() => setQuickOpen(true)} />
        ) : activeTool && !isHome ? (
          <W8nToolShell
            tool={activeTool}
            toolIndex={activeToolIndex}
            totalTools={W8N_TOOLS.length}
            allTools={W8N_TOOLS}
            onOpenSearch={() => setQuickOpen(true)}
          >
            <Suspense fallback={<ToolLoadingFallback />}>
              <Routes>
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
                <Route path="/portfolio" element={<PortfolioMaker />} />
                <Route path="/social" element={<SocialNotice />} />
                <Route path="/more" element={<More />} />
                <Route path="/settings" element={<More />} />
              </Routes>
            </Suspense>
          </W8nToolShell>
        ) : (
          <div className="max-w-[1760px] w-full mx-auto px-3.5 sm:px-6 lg:px-10 pt-5 sm:pt-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/privacy" element={<LegalPages />} />
              <Route path="/terms" element={<LegalPages />} />
              <Route path="/acceptable-use" element={<LegalPages />} />
              <Route path="/cookies" element={<LegalPages />} />
              <Route path="/retention" element={<LegalPages />} />
              <Route path="/security" element={<LegalPages />} />
              <Route path="/subprocessors" element={<LegalPages />} />
              <Route path="/contact" element={<LegalPages />} />
              <Route path="/about" element={<LegalPages />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        )}
      </main>

      {/* Platform Footer with Phireox Technologies Pvt Ltd Attribution */}
      <footer className="border-t border-w8n-border bg-w8n-surface/70 pt-10 pb-20 md:pb-10 px-3.5 sm:px-6 lg:px-10">
        <div className="max-w-[1760px] w-full mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 pb-10 border-b border-w8n-border">
            <div className="lg:col-span-2 space-y-3">
              <Logo showWordmark />
              <p className="font-display font-bold text-sm text-w8n-fg">
                Practical Privacy & Ephemeral Web Utilities
              </p>
              <p className="text-xs text-w8n-secondary leading-relaxed max-w-sm">
                w8n ("watermelon") is operated by Phireox Technologies Pvt Ltd. Client-side encrypted notes, 6-digit file transfers, passphrase chat rooms, and local browser utilities.
              </p>
              <div className="pt-1 space-y-1 text-xs font-mono text-w8n-muted">
                <div>Domain: https://w8n.pw</div>
                <div>Owner: Phireox Technologies Pvt Ltd</div>
              </div>
            </div>

            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-w8n-fg mb-3.5">
                Encrypted Sharing
              </h4>
              <ul className="space-y-2 text-xs text-w8n-secondary">
                <li>
                  <Link to="/app" className="hover:text-[#E54858] transition-colors font-semibold text-w8n-fg">
                    Tools Hub (/app)
                  </Link>
                </li>
                <li>
                  <Link to="/notes" className="hover:text-[#E54858] transition-colors">
                    Ghost Note (#fragment)
                  </Link>
                </li>
                <li>
                  <Link to="/files" className="hover:text-[#E54858] transition-colors">
                    Warp Share (6-Digit)
                  </Link>
                </li>
                <li>
                  <Link to="/paste" className="hover:text-[#E54858] transition-colors">
                    Text Drop Pastebin
                  </Link>
                </li>
                <li>
                  <Link to="/links" className="hover:text-[#E54858] transition-colors">
                    Trim Link Shortener
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-w8n-fg mb-3.5">
                Collaboration
              </h4>
              <ul className="space-y-2 text-xs text-w8n-secondary">
                <li>
                  <Link to="/chat" className="hover:text-[#E54858] transition-colors">
                    Secret Chat (PBKDF2)
                  </Link>
                </li>
                <li>
                  <Link to="/meet" className="hover:text-[#E54858] transition-colors">
                    Secure Meet (WebRTC)
                  </Link>
                </li>
                <li>
                  <Link to="/board" className="hover:text-[#E54858] transition-colors">
                    Live Whiteboard
                  </Link>
                </li>
                <li>
                  <Link to="/mail" className="hover:text-[#E54858] transition-colors">
                    Burner Mail (Plaintext)
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-w8n-fg mb-3.5">
                Local Browser Studio
              </h4>
              <ul className="space-y-2 text-xs text-w8n-secondary">
                <li>
                  <Link to="/passwords" className="hover:text-[#E54858] transition-colors">
                    CSPRNG Key Gen
                  </Link>
                </li>
                <li>
                  <Link to="/qr" className="hover:text-[#E54858] transition-colors">
                    Local QR Maker
                  </Link>
                </li>
                <li>
                  <Link to="/convert" className="hover:text-[#E54858] transition-colors">
                    File Converter
                  </Link>
                </li>
                <li>
                  <Link to="/portfolio" className="hover:text-[#E54858] transition-colors">
                    Portfolio Maker
                  </Link>
                </li>
                <li>
                  <Link to="/voice" className="hover:text-[#E54858] transition-colors">
                    Voice Memo & Screen Rec
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-w8n-fg mb-3.5">
                Legal & Governance
              </h4>
              <ul className="space-y-2 text-xs text-w8n-secondary">
                <li>
                  <Link to="/privacy" className="hover:text-[#E54858] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#E54858] transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/acceptable-use" className="hover:text-[#E54858] transition-colors">
                    Acceptable Use
                  </Link>
                </li>
                <li>
                  <Link to="/retention" className="hover:text-[#E54858] transition-colors">
                    Data Retention
                  </Link>
                </li>
                <li>
                  <Link to="/security" className="hover:text-[#E54858] transition-colors">
                    Security & Disclosure
                  </Link>
                </li>
                <li>
                  <Link to="/subprocessors" className="hover:text-[#E54858] transition-colors">
                    Subprocessors
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#E54858] transition-colors">
                    Contact & Abuse
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-w8n-muted">
            <p>© 2026 Phireox Technologies Pvt Ltd. All rights reserved.</p>
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <CheckCircle2 size={12} />
                CSP Nonce Active
              </span>
              <span>•</span>
              <span>WebCrypto AES-256-GCM</span>
              <span>•</span>
              <Link to="/about" className="hover:text-w8n-fg">
                About w8n
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Command+K Quick Tool Launcher Modal */}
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
          <div className="relative z-10 w-full max-w-lg bg-w8n-surface border border-w8n-borderStrong rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-w8n-border">
              <Search size={16} className="text-[#E54858]" />
              <input
                type="text"
                autoFocus
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search all w8n tools (e.g., Ghost Note, Warp Share, QR)..."
                className="flex-1 bg-transparent text-sm text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
              />
              <button
                onClick={() => setQuickOpen(false)}
                className="p-1 text-w8n-muted hover:text-w8n-fg"
                aria-label="Close launcher"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-2.5 space-y-1">
              {filteredModalTools.map((tool) => (
                <button
                  key={tool.path}
                  onClick={() => {
                    navigate(tool.path);
                    setQuickOpen(false);
                    setQuickQuery('');
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-w8n-elevated text-left transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#E54858]/15 border border-[#E54858]/25 flex items-center justify-center text-[#E54858] shrink-0 group-hover:bg-[#E54858] group-hover:text-white transition-colors">
                      <tool.icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-w8n-fg group-hover:text-[#E54858] transition-colors">
                        {tool.name}
                      </div>
                      <div className="text-[11px] text-w8n-secondary truncate">
                        {tool.tagline}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-w8n-elevated border border-w8n-border text-w8n-secondary shrink-0 ml-3">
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
        <ScreenProvider>
          <ToastProvider>
            <DialogProvider>
              <BrowserRouter>
                <AppShell />
              </BrowserRouter>
            </DialogProvider>
          </ToastProvider>
        </ScreenProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

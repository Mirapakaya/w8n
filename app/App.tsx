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
import { BlintzyToolShell } from './components/layout/BlintzyToolShell';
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
  ArrowUpRight,
  CheckCircle2,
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
    category: 'Zero-Knowledge & Crypto',
    badge: 'E2EE #fragment',
    tagline: 'Burn-after-read zero-knowledge encrypted notes.',
    desc: 'Plaintext is Gzip-compressed (W8NZ) and encrypted in your browser with AES-256-GCM before upload. The key never leaves your URL #fragment.',
    features: [
      'Pre-E2EE Gzip W8NZ compression (70–90% smaller)',
      '256-bit key isolated strictly in URL #fragment',
      'Atomic burn-on-read + SHA-256 early burn token',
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
    desc: 'Transfer up to 50 MB with optional client-side AES-256-GCM encryption, SHA-256 integrity verification, and zero-fill disk deletion.',
    features: [
      '6-character CSPRNG pickup code & QR handoff',
      'Client-side W8NZ Gzip + AES-256-GCM vault mode',
      'Zero-fill disk overwrite on expiry or burn',
    ],
    isE2EE: true,
    icon: Share2,
  },
  {
    name: 'Text Drop',
    path: '/paste',
    category: 'Ephemeral Transfer',
    badge: 'E2EE / 96h TTL',
    tagline: 'Encrypted code snippets and markdown pastebin.',
    desc: 'Share structured code, logs, or configs with client-side AES-256-GCM encryption, syntax formatting, and optional single-view burn.',
    features: [
      'Client-side AES-256-GCM ciphertext storage',
      'Pre-encryption W8NZ deflate saves 80%+ bandwidth',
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
    tagline: 'RAM-only rooms with client-side passphrase encryption.',
    desc: 'Real-time ephemeral rooms derived from your shared passphrase via PBKDF2-SHA256 (100k iterations). Zero database persistence.',
    features: [
      'PBKDF2-SHA256 + AES-256-GCM in browser memory',
      'Server relays opaque ciphertext packets only',
      'Instant room nuke wipes all connected peers',
    ],
    isE2EE: true,
    icon: MessageSquare,
  },
  {
    name: 'Burner Mail',
    path: '/mail',
    category: 'Ephemeral Comms',
    badge: 'Not E2EE (Plaintext)',
    tagline: 'Disposable inbox with instant OTP simulator.',
    desc: 'Receive verification codes and test emails without exposing your real address. Explicitly disclosed as standard SMTP plaintext.',
    features: [
      'Instant disposable @w8n.io inbox generation',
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
    desc: 'Create clean ephemeral short links with custom slugs, RFC 1918/IPv6 SSRF validation, and local QR code export.',
    features: [
      'Blocks private IPv4/IPv6 & cloud metadata SSRF',
      'Custom alias or CSPRNG 7-character short code',
      'Automatic expiry reaper with zero visitor IP logs',
    ],
    isE2EE: false,
    icon: Link2,
  },
  {
    name: 'Key Gen',
    path: '/passwords',
    category: 'Zero-Knowledge & Crypto',
    badge: 'Local CSPRNG',
    tagline: 'High-entropy passwords & diceware passphrases.',
    desc: 'Generate cryptographic keys, passwords, and memorable passphrases locally using window.crypto.getRandomValues(). Zero network calls.',
    features: [
      '100% browser WebCrypto CSPRNG execution',
      'Real-time Shannon entropy & crack-time math',
      'Zero network transmissions or server storage',
    ],
    isE2EE: true,
    icon: KeyRound,
  },
  {
    name: 'QR Maker',
    path: '/qr',
    category: 'Zero-Knowledge & Crypto',
    badge: 'Local Render',
    tagline: 'Zero-leakage local SVG/PNG QR code studio.',
    desc: 'Render custom QR codes for URLs, Wi-Fi credentials, and secrets directly on an HTML5 Canvas in browser RAM.',
    features: [
      'Rendered 100% locally in browser memory',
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
      'Hardware permissions locked to /meet route only',
      'Ephemeral signaling with 16-peer room cap',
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
    tagline: 'In-memory Image, JSON, CSV, Base64 & Hash studio.',
    desc: 'Convert images (PNG/JPEG/WebP), format JSON/CSV, encode Base64, and compute SHA-256 digests entirely inside browser RAM.',
    features: [
      'Zero server uploads—files never leave your device',
      'HTML5 Canvas image transcoding & compression',
      'Instant JSON/CSV transformation & SHA-256 hashing',
    ],
    isE2EE: true,
    icon: FileSpreadsheet,
  },
  {
    name: 'Voice Memo',
    path: '/voice',
    category: 'Local Media & Build',
    badge: 'Local + 96h Share',
    tagline: 'Browser audio recorder with ephemeral blob sharing.',
    desc: 'Capture voice notes locally via MediaRecorder with live waveform visualization, local WebM save, or 96-hour ephemeral cloud link.',
    features: [
      'Route-scoped microphone Permissions-Policy',
      'Download locally or upload 15 MB max stream',
      'Backed by zero-fill FilesystemBlobStore reaper',
    ],
    isE2EE: false,
    icon: Mic,
  },
  {
    name: 'Screen Rec',
    path: '/screen',
    category: 'Local Media & Build',
    badge: 'Display Stream',
    tagline: 'Zero-install browser screen & tab recording.',
    desc: 'Record application windows or browser tabs at 60fps directly to WebM in browser memory with optional 96-hour share link.',
    features: [
      'Native getDisplayMedia capture with system audio',
      'Instant local WebM download with 0 server CPU',
      'Optional 25 MB ephemeral cloud stream link',
    ],
    isE2EE: false,
    icon: MonitorPlay,
  },
  {
    name: 'Privacy Center',
    path: '/more',
    category: 'Governance',
    badge: 'Live Crypto Audit',
    tagline: 'Verify WebCrypto E2EE, OCI budget & local storage.',
    desc: 'Run an in-browser AES-256-GCM + W8NZ compression self-test, inspect the 5–10% OCI Free-Tier telemetry, or wipe local storage.',
    features: [
      'Live browser Pre-E2EE Gzip + AES-256-GCM self-test',
      '13-tool cryptographic honesty matrix disclosure',
      '1-click nuclear wipe of localStorage & caches',
    ],
    isE2EE: true,
    icon: SlidersHorizontal,
  },
];

const AppShell: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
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

  const activeTool = W8N_TOOLS.find(
    (t) =>
      location.pathname === t.path ||
      (t.path === '/notes' &&
        (location.pathname.startsWith('/g/') || location.pathname.startsWith('/ghost/'))) ||
      (t.path === '/files' && location.pathname.startsWith('/d/')) ||
      (t.path === '/paste' &&
        (location.pathname.startsWith('/paste/') || location.pathname.startsWith('/n/'))) ||
      (t.path === '/chat' && location.pathname.startsWith('/chat/')) ||
      (t.path === '/meet' && location.pathname.startsWith('/meet/')) ||
      (t.path === '/more' &&
        ['/more', '/privacy', '/security', '/settings'].includes(location.pathname))
  );
  const activeToolIndex = activeTool
    ? W8N_TOOLS.findIndex((t) => t.path === activeTool.path)
    : 0;

  const homeNavPills = [
    { id: 'services', label: 'Tools', href: '/#services' },
    { id: 'workflow', label: 'Workflow', href: '/#workflow' },
    { id: 'how-it-works', label: 'How It Works', href: '/#how-it-works' },
    { id: 'why-w8n', label: 'Why w8n', href: '/#why-w8n' },
    { id: 'ecosystem', label: 'Ecosystem', href: '/#ecosystem' },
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
    <div className="min-h-screen flex flex-col bg-w8n-canvas text-w8n-fg selection:bg-[#FF3D5A] selection:text-white">
      <a
        href="#w8n-main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#FF3D5A] focus:text-white focus:font-mono focus:text-xs"
      >
        Skip to main workspace
      </a>

      {/* Blintzy Signature 2px Top Accent Line + Sticky 3-Zone Header */}
      <div className="sticky top-0 z-40">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#FF3D5A] via-[#FB7185] to-[#FF3D5A]" />
        <header className="h-16 bg-w8n-surface/90 backdrop-blur-md border-b border-w8n-border px-4 sm:px-6 lg:px-10">
          <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-4">
            {/* Zone 1: Blintzy-style Brand Lockup */}
            <Link
              to="/"
              className="flex items-center gap-3 focus:outline-none group shrink-0"
              aria-label="w8n home"
            >
              <Logo showWordmark />
            </Link>

            {/* Zone 2: Blintzy Signature Center Segmented Pill Track */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center rounded-full bg-w8n-elevated/90 border border-w8n-border p-1 gap-0.5 shadow-inner"
            >
              {homeNavPills.map((pill) => {
                const isActive = isHome && activeAnchor === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => handleAnchorClick(pill.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-w8n-surface text-w8n-fg font-semibold shadow-sm border border-w8n-borderStrong'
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
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-w8n-secondary hover:text-[#FF3D5A] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                title="Search all 14 tools (Ctrl+K)"
              >
                <Search size={12} />
                <span>All Tools</span>
                <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-w8n-surface border border-w8n-border text-w8n-muted">
                  ⌘K
                </kbd>
              </button>
            </nav>

            {/* Zone 3: Theme Switch, Audit Link & Blintzy Rounded-Full Primary CTA */}
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                to="/more"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-w8n-secondary hover:text-w8n-fg px-3 py-2 rounded-full hover:bg-w8n-elevated transition-colors whitespace-nowrap"
              >
                <ShieldCheck size={14} className="text-[#10B981]" />
                <span>Privacy Audit</span>
              </Link>

              <button
                type="button"
                onClick={() => setQuickOpen(true)}
                className="lg:hidden h-9 w-9 rounded-full bg-w8n-elevated border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg"
                aria-label="Search tools"
              >
                <Search size={15} />
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                data-testid="theme-toggle"
                className="h-9 px-3.5 rounded-full bg-w8n-elevated border border-w8n-borderStrong hover:border-[#FF3D5A]/50 text-w8n-fg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                {theme === 'dark' ? (
                  <>
                    <MoonStar size={13} className="text-[#FF3D5A]" />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                ) : (
                  <>
                    <SunMedium size={13} className="text-[#FF3D5A]" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                )}
              </button>

              <Link
                to="/notes"
                className="h-9 px-3.5 sm:px-5 rounded-full bg-[#FF3D5A] hover:bg-[#FB7185] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm shadow-[#FF3D5A]/25 transition-all whitespace-nowrap"
              >
                <span className="sm:hidden">Encrypt</span>
                <span className="hidden sm:inline">Start Encrypting</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </header>

        {/* Blintzy-Style Sub-Header Tool Switcher Pill Bar when inside any Tool Workspace */}
        {!isHome && (
          <div className="bg-w8n-surface/80 backdrop-blur-md border-b border-w8n-border px-4 sm:px-6 lg:px-10 py-2.5">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <Link
                  to="/"
                  className="text-xs font-semibold text-w8n-secondary hover:text-[#FF3D5A] transition-colors shrink-0"
                >
                  ← Platform Home
                </Link>
                <span className="text-w8n-muted">/</span>
                {activeTool && (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-[#FF3D5A]/15 text-[#FF3D5A] flex items-center justify-center shrink-0">
                      <activeTool.icon size={13} />
                    </span>
                    <span className="font-display font-bold text-xs text-w8n-fg truncate">
                      {activeTool.name}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${
                        activeTool.badge.includes('Not E2EE')
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      }`}
                    >
                      {activeTool.badge}
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Horizontal Tool Pill Switcher */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
                {W8N_TOOLS.map((tool) => (
                  <NavLink
                    key={tool.path}
                    to={tool.path}
                    className={({ isActive }) =>
                      `px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all shrink-0 ${
                        isActive
                          ? 'bg-[#FF3D5A] text-white font-semibold shadow-sm'
                          : 'bg-w8n-elevated/70 text-w8n-secondary hover:text-w8n-fg border border-w8n-border'
                      }`
                    }
                  >
                    {tool.name}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Canvas */}
      <main
        id="w8n-main-workspace"
        tabIndex={-1}
        className="flex-1 min-w-0 pb-24 lg:pb-16 focus:outline-none"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-10">
          {activeTool && !isHome ? (
            <BlintzyToolShell
              tool={activeTool}
              toolIndex={activeToolIndex}
              totalTools={W8N_TOOLS.length}
              allTools={W8N_TOOLS}
            >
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
                <Route path="/more" element={<More />} />
                <Route path="/settings" element={<More />} />
                <Route path="/privacy" element={<More />} />
                <Route path="/security" element={<More />} />
              </Routes>
            </BlintzyToolShell>
          ) : (
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          )}
        </div>
      </main>

      {/* Blintzy-Style 5-Column Platform Footer */}
      <footer className="border-t border-w8n-border bg-w8n-surface/60 pt-14 pb-20 lg:pb-12 px-4 sm:px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12 border-b border-w8n-border">
            <div className="lg:col-span-2 space-y-4">
              <Logo showWordmark />
              <p className="font-display font-bold text-sm text-w8n-fg">
                Your Privacy. One Platform.
              </p>
              <p className="text-xs text-w8n-secondary leading-relaxed max-w-sm">
                Use it. Lose it. Nobody else sees it. From Pre-E2EE Gzip encrypted notes and chunked file transfers to RAM-only chat rooms and local browser media tools.
              </p>
              <div className="pt-1 space-y-1 text-xs font-mono text-w8n-muted">
                <div>Architecture: SQLite WAL + Zero-Fill Blob Reaper</div>
                <div>Footprint: 5–10% OCI Always Free (0.40 OCPU / 640 MB RAM)</div>
              </div>
            </div>

            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-w8n-fg mb-4">
                Zero-Knowledge Vaults
              </h4>
              <ul className="space-y-2.5 text-xs text-w8n-secondary">
                <li>
                  <Link to="/notes" className="hover:text-[#FF3D5A] transition-colors inline-flex items-center gap-2">
                    <span>Ghost Note</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">E2EE</span>
                  </Link>
                </li>
                <li>
                  <Link to="/files" className="hover:text-[#FF3D5A] transition-colors inline-flex items-center gap-2">
                    <span>Warp Share</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">50MB</span>
                  </Link>
                </li>
                <li>
                  <Link to="/paste" className="hover:text-[#FF3D5A] transition-colors">
                    Text Drop Pastebin
                  </Link>
                </li>
                <li>
                  <Link to="/links" className="hover:text-[#FF3D5A] transition-colors">
                    Trim Link Shortener
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-w8n-fg mb-4">
                Live Collaboration
              </h4>
              <ul className="space-y-2.5 text-xs text-w8n-secondary">
                <li>
                  <Link to="/chat" className="hover:text-[#FF3D5A] transition-colors">
                    Secret Chat (PBKDF2)
                  </Link>
                </li>
                <li>
                  <Link to="/meet" className="hover:text-[#FF3D5A] transition-colors">
                    Secure Meet (WebRTC)
                  </Link>
                </li>
                <li>
                  <Link to="/board" className="hover:text-[#FF3D5A] transition-colors">
                    Live Whiteboard
                  </Link>
                </li>
                <li>
                  <Link to="/mail" className="hover:text-[#FF3D5A] transition-colors inline-flex items-center gap-1.5">
                    <span>Burner Mail</span>
                    <span className="text-[10px] font-mono text-amber-400">Plaintext</span>
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-w8n-fg mb-4">
                Local Browser Studio
              </h4>
              <ul className="space-y-2.5 text-xs text-w8n-secondary">
                <li>
                  <Link to="/passwords" className="hover:text-[#FF3D5A] transition-colors">
                    CSPRNG Key Gen
                  </Link>
                </li>
                <li>
                  <Link to="/qr" className="hover:text-[#FF3D5A] transition-colors">
                    Local QR Maker
                  </Link>
                </li>
                <li>
                  <Link to="/convert" className="hover:text-[#FF3D5A] transition-colors">
                    In-RAM Converter
                  </Link>
                </li>
                <li>
                  <Link to="/voice" className="hover:text-[#FF3D5A] transition-colors">
                    Voice Memo & Screen Rec
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-w8n-fg mb-4">
                Trust & Governance
              </h4>
              <ul className="space-y-2.5 text-xs text-w8n-secondary">
                <li>
                  <Link to="/more" className="hover:text-[#FF3D5A] transition-colors">
                    WebCrypto Self-Test
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-[#FF3D5A] transition-colors">
                    Zero-Telemetry Policy
                  </Link>
                </li>
                <li>
                  <Link to="/security" className="hover:text-[#FF3D5A] transition-colors">
                    Cryptographic Honesty Matrix
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleAnchorClick('faq')}
                    className="hover:text-[#FF3D5A] transition-colors text-left"
                  >
                    Platform FAQ
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-w8n-muted">
            <p>© {new Date().getFullYear()} w8n (watermelon) Privacy Suite. Zero tracking, zero cookies, zero third-party CDNs.</p>
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <CheckCircle2 size={12} />
                CSP Nonce Active
              </span>
              <span>•</span>
              <span>AES-256-GCM + W8NZ</span>
              <span>•</span>
              <span>Crafted for Ephemeral Privacy</span>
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
          <div className="relative z-10 w-full max-w-lg bg-w8n-surface border border-w8n-borderStrong rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-w8n-border">
              <Search size={16} className="text-[#FF3D5A]" />
              <input
                type="text"
                autoFocus
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search all 14 w8n tools (e.g., Ghost Note, E2EE, QR, PDF)..."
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
            <div className="max-h-96 overflow-y-auto p-3 space-y-1">
              {filteredModalTools.map((tool) => (
                <button
                  key={tool.path}
                  onClick={() => {
                    navigate(tool.path);
                    setQuickOpen(false);
                    setQuickQuery('');
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-2xl hover:bg-w8n-elevated text-left transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-[#FF3D5A]/10 border border-[#FF3D5A]/20 flex items-center justify-center text-[#FF3D5A] shrink-0 group-hover:bg-[#FF3D5A] group-hover:text-white transition-colors">
                      <tool.icon size={17} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-w8n-fg group-hover:text-[#FF3D5A] transition-colors">
                        {tool.name}
                      </div>
                      <div className="text-[11px] text-w8n-secondary truncate">
                        {tool.tagline}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-w8n-elevated border border-w8n-border text-w8n-secondary shrink-0 ml-3">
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


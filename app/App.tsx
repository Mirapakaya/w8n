import React, { useState, useEffect, Suspense } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { DialogProvider } from './context/DialogContext';
import { ScreenProvider, useScreen } from './context/ScreenContext';
import { AdaptiveSidebar } from './components/layout/AdaptiveSidebar';
import { W8nToolShell } from './components/layout/W8nToolShell';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import {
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
  Search,
  X,
  Briefcase,
} from 'lucide-react';
import { Home } from './pages/Home';
import { AppDashboard } from './pages/AppDashboard';
import { NotFound } from './pages/NotFound';
import { LegalPages } from './pages/LegalPages';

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
  <div className="p-6 rounded-[18px] bg-[var(--button)] animate-pulse space-y-3">
    <div className="h-4 w-44 rounded bg-[var(--button-elevated)]" />
    <div className="h-24 w-full rounded-[11px] bg-[var(--button-elevated)]" />
  </div>
);

/**
 * Exact Cobalt +layout.svelte (#cobalt -> #sidebar + #content)
 * Operated by Phireox Technologies Pvt Ltd
 */
const AppShell: React.FC = () => {
  const { theme } = useTheme();
  const { deviceTier, isMobile } = useScreen();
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

  const filteredModalTools = W8N_TOOLS.filter(
    (t) =>
      t.name.toLowerCase().includes(quickQuery.toLowerCase()) ||
      t.desc.toLowerCase().includes(quickQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(quickQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'contents' }} data-theme={theme} lang="en">
      <div
        id="cobalt"
        className="loaded"
        data-mobile={isMobile}
        data-device-tier={deviceTier}
      >
        <AdaptiveSidebar
          allTools={W8N_TOOLS}
          onOpenSearch={() => setQuickOpen(true)}
        />

        <div id="content">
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
          )}
        </div>
      </div>

      {quickOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4"
          style={{ background: 'var(--dialog-backdrop)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Quick tool launcher"
        >
          <div
            className="fixed inset-0"
            onClick={() => setQuickOpen(false)}
          />
          <div className="popover expanded relative z-10 w-full max-w-lg overflow-hidden">
            <div className="flex items-center gap-3 px-3 py-2.5 border-b border-[var(--button-stroke)]">
              <Search size={15} className="text-[var(--gray)]" />
              <input
                type="text"
                autoFocus
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="jump to utility (e.g., ghost note, warp share, qr)..."
                className="flex-1 bg-transparent text-[13px] text-[var(--secondary)] placeholder:text-[var(--gray)] focus:outline-none lowercase"
              />
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                className="p-1 text-[var(--gray)] hover:text-[var(--secondary)]"
                aria-label="Close launcher"
              >
                <X size={15} />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-1.5 space-y-1">
              {filteredModalTools.map((tool) => (
                <button
                  key={tool.path}
                  type="button"
                  onClick={() => {
                    navigate(tool.path);
                    setQuickOpen(false);
                    setQuickQuery('');
                  }}
                  className="subnav-tab w-full"
                >
                  <div className="subnav-tab-left">
                    <div className="tab-icon">
                      <tool.icon size={16} />
                    </div>
                    <div className="subnav-tab-text lowercase">
                      {tool.name.toLowerCase()}
                    </div>
                  </div>
                  <span className="text-[11px] text-[var(--gray)] lowercase">
                    {tool.badge.toLowerCase()}
                  </span>
                </button>
              ))}
            </div>
            <div className="px-3 py-2 border-t border-[var(--button-stroke)] flex items-center justify-between text-[11px] text-[var(--gray)] lowercase">
              <span>w8n.pw</span>
              <span>Phireox Technologies Pvt Ltd</span>
            </div>
          </div>
        </div>
      )}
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

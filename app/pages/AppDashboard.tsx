import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Lock,
  Share2,
  ShieldCheck,
  Search,
  SunMedium,
  MoonStar,
  ChevronLeft,
  Cpu,
  Bell,
  Activity,
  Trophy,
  Clock,
  LayoutGrid,
  PanelLeftOpen,
  PanelLeftClose,
} from 'lucide-react';
import { W8N_TOOLS } from '../App';
import { useTheme } from '../context/ThemeContext';
import { useScreen } from '../context/ScreenContext';
import { AdaptiveSidebar } from '../components/layout/AdaptiveSidebar';

const HERO_BANNERS = [
  {
    id: 1,
    pill: 'CLIENT-SIDE AES-256-GCM',
    title: 'Ghost Note (#fragment Key)',
    desc: 'Pre-encryption W8NZ Gzip compression + AES-256-GCM encryption in your browser. The key remains in the URL #fragment and is not sent in HTTP requests.',
    ctaLabel: 'Create Ghost Note',
    ctaPath: '/notes',
  },
  {
    id: 2,
    pill: '6-DIGIT PICKUP RELAY',
    title: 'Warp File Share',
    desc: 'Transfer up to 25 MB across devices with a 6-digit pickup code, SHA-256 digest verification, and optional client-side encryption.',
    ctaLabel: 'Send Warp File',
    ctaPath: '/files',
  },
  {
    id: 3,
    pill: 'IN-MEMORY COLLABORATION',
    title: 'PBKDF2 Secret Chat',
    desc: 'Ephemeral real-time rooms encrypted in browser memory with keys derived from your shared passphrase via PBKDF2-SHA256 (100,000 iterations).',
    ctaLabel: 'Open Secret Room',
    ctaPath: '/chat',
  },
  {
    id: 4,
    pill: 'LOCAL BROWSER EXECUTION',
    title: 'Local Converter, QR & Portfolio',
    desc: 'Convert images/PDF/JSON/CSV, generate CSPRNG keys, render QR codes, and build standalone HTML portfolios locally in browser memory.',
    ctaLabel: 'Launch Converter',
    ctaPath: '/convert',
  },
  {
    id: 5,
    pill: 'TRANSPARENT DATA FLOWS',
    title: 'Settings & Crypto Self-Test',
    desc: 'Run an in-browser WebCrypto AES-256-GCM self-test, inspect local storage keys, or review the per-tool encryption ledger.',
    ctaLabel: 'Open Settings',
    ctaPath: '/more',
  },
];

const BENCHMARK_RANKINGS = [
  {
    rank: 1,
    tool: 'Text Drop (W8NZ + AES-GCM)',
    category: 'Structured Logs & JSON',
    compression: '75–85% Saved',
    speed: '< 5 ms',
    badge: 'Gzip + AES-GCM',
    path: '/paste',
  },
  {
    rank: 2,
    tool: 'Ghost Note (#fragment Key)',
    category: 'Secrets & Credentials',
    compression: '70–80% Saved',
    speed: '< 3 ms',
    badge: 'Fragment Key',
    path: '/notes',
  },
  {
    rank: 3,
    tool: 'Warp Share (Encrypted Blob)',
    category: 'Ephemeral File Relay',
    compression: 'Pre-Compressed',
    speed: '< 25 ms',
    badge: 'SHA-256 Digest',
    path: '/files',
  },
  {
    rank: 4,
    tool: 'Key Gen, QR & Portfolio Studio',
    category: 'Local Browser Execution',
    compression: 'Local RAM Only',
    speed: '< 1 ms',
    badge: '0 Server Uploads',
    path: '/passwords',
  },
];

const SECURITY_ALERTS = [
  {
    id: 'a1',
    title: '60-Second Expiration Reaper Active',
    desc: 'Expired notes, pastes, and file blobs are purged on a 60-second schedule (max 96h TTL) and overwritten with 0x00 bytes before local file unlinking.',
    time: 'Background Job',
    badge: 'ACTIVE',
  },
  {
    id: 'a2',
    title: 'RFC 3986 URL #Fragment Key Isolation',
    desc: 'For Ghost Note, encrypted Warp Share, and encrypted Text Drop, the generated key stays after the # hash in the share link.',
    time: 'Browser Standard',
    badge: 'WEBCRYPTO',
  },
  {
    id: 'a3',
    title: 'Per-Request CSP Nonce & Route-Scoped Permissions',
    desc: 'Content-Security-Policy blocks unauthorized scripts, while camera and microphone permissions are restricted to /meet, /voice, and /screen.',
    time: 'Enforced',
    badge: 'CSP HARDENED',
  },
  {
    id: 'a4',
    title: 'Oracle Cloud Bounded Resource Profile',
    desc: 'SQLite WAL metadata + filesystem/object blob store with automatic 85% high-water-mark eviction for micro-VM stability.',
    time: 'Configured',
    badge: 'OCI READY',
  },
];

interface AppDashboardProps {
  onOpenSearch?: () => void;
}

export const AppDashboard: React.FC<AppDashboardProps> = ({ onOpenSearch }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const {
    width,
    height,
    deviceTier,
    isMobile,
    sidebarCollapsed,
    toggleSidebar,
  } = useScreen();

  const isServicesDirectory =
    location.pathname.includes('services') || location.pathname === '/tools';
  const isActivityScreen = location.pathname === '/activity';
  const isAlertsScreen = location.pathname === '/alerts';
  const isBenchmarksScreen = location.pathname === '/benchmarks';
  const isSubScreen =
    isServicesDirectory ||
    isActivityScreen ||
    isAlertsScreen ||
    isBenchmarksScreen;

  const [bannerSlide, setBannerSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activityFilter, setActivityFilter] = useState('All');
  const [warpCode, setWarpCode] = useState('');

  const categories = [
    'All',
    'Client-Side Crypto',
    'Ephemeral Transfer',
    'Ephemeral Comms',
    'Local Media & Build',
    'Governance',
  ];

  const filteredTools = W8N_TOOLS.filter((tool) => {
    const matchesCat =
      selectedCategory === 'All' || tool.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      tool.name.toLowerCase().includes(q) ||
      tool.tagline.toLowerCase().includes(q) ||
      tool.desc.toLowerCase().includes(q) ||
      tool.badge.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const activeBanner = HERO_BANNERS[bannerSlide] || HERO_BANNERS[0];

  const handleWarpPickup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!warpCode.trim()) return;
    navigate(`/files?code=${encodeURIComponent(warpCode.trim())}`);
  };

  const screenTitle = isServicesDirectory
    ? 'Tools Directory'
    : isActivityScreen
    ? 'Local Session Activity'
    : isAlertsScreen
    ? 'System Posture'
    : isBenchmarksScreen
    ? 'Crypto Benchmarks'
    : 'w8n Hub';

  return (
    <div
      className="min-h-[100dvh] w-full bg-w8n-canvas flex"
      data-device-tier={deviceTier}
    >
      {/* Persistent Adaptive Left Navigation Rail / Sidebar on Tablet & Desktop */}
      <AdaptiveSidebar allTools={W8N_TOOLS} onOpenSearch={onOpenSearch} />

      {/* Full-Width Fluid Workspace */}
      <div className="flex-1 min-w-0 w-full flex flex-col pb-20 md:pb-10">
        {/* Compact Sticky App Bar */}
        <header className="sticky top-0 z-20 w-full bg-w8n-surface/95 backdrop-blur-md border-b border-w8n-border">
          <div className="w-full px-3.5 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {!isMobile && (
                <button
                  type="button"
                  onClick={toggleSidebar}
                  className="w-9 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors"
                  aria-label={
                    sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
                  }
                  title={
                    sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
                  }
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen size={16} />
                  ) : (
                    <PanelLeftClose size={16} />
                  )}
                </button>
              )}

              {isSubScreen ? (
                <button
                  type="button"
                  onClick={() => navigate('/app')}
                  className="w-9 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-fg transition-colors"
                  aria-label="Back to App Hub"
                >
                  <ChevronLeft size={18} />
                </button>
              ) : (
                isMobile && (
                  <Link
                    to="/"
                    className="font-display font-bold text-lg tracking-tight text-w8n-fg flex items-center gap-2.5"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#E54858] text-white flex items-center justify-center font-bold text-sm">
                      w
                    </span>
                    <span>w8n</span>
                  </Link>
                )
              )}

              {!isMobile && (
                <span className="font-display font-bold text-sm sm:text-base tracking-tight text-w8n-fg">
                  {screenTitle}
                </span>
              )}
            </div>

            {isMobile && isSubScreen ? (
              <span className="font-display font-bold text-sm sm:text-base tracking-tight text-w8n-fg">
                {screenTitle}
              </span>
            ) : (
              <nav
                aria-label="Dashboard sections"
                className="hidden md:flex items-center gap-1 bg-w8n-elevated border border-w8n-border rounded-xl p-1"
              >
                <Link
                  to="/app"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    !isSubScreen
                      ? 'bg-w8n-surface text-w8n-fg border border-w8n-border'
                      : 'text-w8n-secondary hover:text-w8n-fg'
                  }`}
                >
                  Hub
                </Link>
                <Link
                  to="/services"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    isServicesDirectory
                      ? 'bg-w8n-surface text-w8n-fg border border-w8n-border'
                      : 'text-w8n-secondary hover:text-w8n-fg'
                  }`}
                >
                  All Tools
                </Link>
                <Link
                  to="/activity"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    isActivityScreen
                      ? 'bg-w8n-surface text-w8n-fg border border-w8n-border'
                      : 'text-w8n-secondary hover:text-w8n-fg'
                  }`}
                >
                  Session
                </Link>
                <Link
                  to="/benchmarks"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    isBenchmarksScreen
                      ? 'bg-w8n-surface text-w8n-fg border border-w8n-border'
                      : 'text-w8n-secondary hover:text-w8n-fg'
                  }`}
                >
                  Benchmarks
                </Link>
                <Link
                  to="/alerts"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    isAlertsScreen
                      ? 'bg-w8n-surface text-w8n-fg border border-w8n-border'
                      : 'text-w8n-secondary hover:text-w8n-fg'
                  }`}
                >
                  Posture
                </Link>
              </nav>
            )}

            <div className="flex items-center gap-2">
              <span
                data-testid="header-screen-badge"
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
                to="/alerts"
                className="w-9 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors relative"
                aria-label="System Posture"
                title="System Posture"
              >
                <Bell size={15} />
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                data-testid="theme-toggle"
                className="w-9 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                title="Toggle theme"
              >
                {theme === 'dark' ? (
                  <MoonStar size={15} className="text-[#E54858]" />
                ) : (
                  <SunMedium size={15} className="text-[#E54858]" />
                )}
              </button>
              <Link
                to="/more"
                className="w-9 h-9 rounded-xl bg-w8n-elevated hover:bg-w8n-canvas border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors"
                aria-label="Settings & Privacy Center"
                title="Settings & Privacy Center"
              >
                <ShieldCheck size={16} />
              </Link>
            </div>
          </div>
        </header>

        {/* Full-Width Responsive Content Container */}
        <div className="w-full flex-1 px-3 sm:px-6 lg:px-8 pt-4 sm:pt-5 space-y-6">
          <div className="w-full rounded-2xl bg-w8n-surface border border-w8n-border p-4 sm:p-6 lg:p-7 space-y-6">
            {isServicesDirectory ? (
              /* ===============================================================
                 SCREEN B: `/services` & `/tools` DIRECTORY
              =============================================================== */
              <>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display font-bold text-xl sm:text-2xl text-w8n-fg tracking-tight">
                      w8n Utilities Directory
                    </h1>
                    <p className="text-xs sm:text-sm text-w8n-secondary mt-0.5">
                      Select a utility below. Each card states whether data is encrypted client-side, processed over TLS, or run locally in your browser.
                    </p>
                  </div>
                  <Link
                    to="/app"
                    className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-w8n-elevated border border-w8n-border text-xs font-semibold text-w8n-secondary hover:text-w8n-fg transition-colors"
                  >
                    ← Back to Hub
                  </Link>
                </div>

                {/* Search Input */}
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-w8n-muted"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter tools by name, encryption mode, or format..."
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-w8n-canvas border border-w8n-border focus:border-[#E54858] text-xs sm:text-sm text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
                  />
                </div>

                {/* Category Filter Row */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {categories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 border ${
                          active
                            ? 'bg-[#E54858] border-[#E54858] text-white'
                            : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {/* Auto-Adjusting Service Cards Grid across Mobile / Tablet / Laptop / Desktop / Ultrawide */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 pt-1">
                  {filteredTools.map((tool) => {
                    const isPlaintext = tool.badge.includes('Not E2EE');
                    return (
                      <Link
                        key={tool.path}
                        to={tool.path}
                        className="flex flex-col justify-between rounded-xl bg-w8n-canvas border border-w8n-border hover:border-[#E54858] p-5 transition-colors group"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#E54858]/15 border border-[#E54858]/25 text-[#E54858] flex items-center justify-center shrink-0 group-hover:bg-[#E54858] group-hover:text-white transition-colors">
                              <tool.icon size={18} />
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono font-semibold border ${
                                isPlaintext
                                  ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                  : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              }`}
                            >
                              {tool.badge}
                            </span>
                          </div>
                          <div className="mt-3.5 flex items-center justify-between">
                            <div>
                              <h3 className="font-display font-bold text-base text-w8n-fg group-hover:text-[#E54858] transition-colors">
                                {tool.name}
                              </h3>
                              <p className="text-xs font-semibold text-[#E54858] mt-0.5">
                                {tool.tagline}
                              </p>
                            </div>
                            <ArrowRight
                              size={15}
                              className="text-w8n-muted group-hover:text-[#E54858] shrink-0"
                            />
                          </div>
                          <p className="text-xs text-w8n-secondary mt-2 leading-relaxed">
                            {tool.desc}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-3 border-t border-w8n-border">
                          {tool.features.map((feat, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-md bg-w8n-surface border border-w8n-border text-[10px] font-medium text-w8n-secondary"
                            >
                              {feat.split('(')[0].trim()}
                            </span>
                          ))}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </>
            ) : isActivityScreen ? (
              /* ===============================================================
                 SCREEN C: `/activity` LOCAL SESSION STATE
              =============================================================== */
              <>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display font-bold text-xl sm:text-2xl text-w8n-fg tracking-tight">
                      Local Session State
                    </h1>
                    <p className="text-xs sm:text-sm text-w8n-secondary mt-0.5">
                      w8n does not maintain user accounts or a server-side history of the links you create.
                    </p>
                  </div>
                  <Link
                    to="/more"
                    className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#E54858]/15 border border-[#E54858]/30 text-xs font-semibold text-[#E54858] hover:bg-[#E54858] hover:text-white transition-colors"
                  >
                    Inspect & Wipe Local Storage →
                  </Link>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {[
                    'All',
                    'Encrypted Notes',
                    'Warp Files',
                    'Chat Rooms',
                    'Local Tools',
                  ].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActivityFilter(tab)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors ${
                        activityFilter === tab
                          ? 'bg-[#E54858] border-[#E54858] text-white'
                          : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="rounded-xl bg-w8n-canvas border border-w8n-border p-8 text-center space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#E54858]/15 text-[#E54858] flex items-center justify-center mx-auto">
                    <Activity size={22} />
                  </div>
                  <div className="space-y-1 max-w-md mx-auto">
                    <h2 className="font-display font-bold text-base text-w8n-fg">
                      No Persistent User Activity History ({activityFilter})
                    </h2>
                    <p className="text-xs sm:text-sm text-w8n-secondary leading-relaxed">
                      Because w8n operates without mandatory accounts, share links are delivered directly to you at creation time and are not linked to a central user profile.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Link
                      to="/notes"
                      className="px-4 py-2.5 rounded-xl bg-[#E54858] text-white text-xs font-semibold hover:bg-[#D43848] transition-colors"
                    >
                      Create Ghost Note →
                    </Link>
                    <Link
                      to="/files"
                      className="px-4 py-2.5 rounded-xl bg-w8n-surface border border-w8n-border text-w8n-fg text-xs font-semibold hover:border-[#E54858] transition-colors"
                    >
                      Send Warp File
                    </Link>
                  </div>
                </div>
              </>
            ) : isAlertsScreen ? (
              /* ===============================================================
                 SCREEN D: `/alerts` SYSTEM POSTURE
              =============================================================== */
              <>
                <div>
                  <h1 className="font-display font-bold text-xl sm:text-2xl text-w8n-fg tracking-tight">
                    System & Security Posture
                  </h1>
                  <p className="text-xs sm:text-sm text-w8n-secondary mt-0.5">
                    Active server and browser controls configured on this w8n instance.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {SECURITY_ALERTS.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-w8n-canvas border border-w8n-border p-5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px] font-mono font-semibold uppercase">
                          {item.badge}
                        </span>
                        <span className="text-[11px] font-mono text-w8n-muted inline-flex items-center gap-1">
                          <Clock size={12} />
                          {item.time}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-w8n-fg">
                        {item.title}
                      </h3>
                      <p className="text-xs text-w8n-secondary leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            ) : isBenchmarksScreen ? (
              /* ===============================================================
                 SCREEN E: `/benchmarks` CRYPTO & COMPRESSION PIPELINE
              =============================================================== */
              <>
                <div>
                  <h1 className="font-display font-bold text-xl sm:text-2xl text-w8n-fg tracking-tight">
                    W8NZ Compression & WebCrypto Pipeline
                  </h1>
                  <p className="text-xs sm:text-sm text-w8n-secondary mt-0.5">
                    In-browser Gzip compression and WebCrypto AES-256-GCM characteristics across w8n utilities.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                  {BENCHMARK_RANKINGS.map((row) => (
                    <Link
                      key={row.rank}
                      to={row.path}
                      className="rounded-xl bg-w8n-canvas border border-w8n-border hover:border-[#E54858] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors group"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#E54858]/15 border border-[#E54858]/30 text-[#E54858] font-mono font-bold text-sm flex items-center justify-center shrink-0">
                          #{row.rank}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display font-bold text-sm sm:text-base text-w8n-fg group-hover:text-[#E54858] transition-colors">
                              {row.tool}
                            </h3>
                            <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px] font-mono font-semibold">
                              {row.badge}
                            </span>
                          </div>
                          <p className="text-xs text-w8n-secondary mt-0.5">
                            {row.category}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-5 text-xs font-mono">
                        <div>
                          <div className="text-[10px] text-w8n-muted">
                            Size Reduction
                          </div>
                          <div className="font-semibold text-[#10B981]">
                            {row.compression}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-w8n-muted">
                            Browser Time
                          </div>
                          <div className="font-semibold text-w8n-fg">
                            {row.speed}
                          </div>
                        </div>
                        <ArrowRight
                          size={15}
                          className="text-w8n-muted group-hover:text-[#E54858]"
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              /* ===============================================================
                 SCREEN A: `/app` MAIN TOOLS HUB (AUTO-SCREEN ADAPTIVE)
              =============================================================== */
              <>
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono text-w8n-secondary">
                      w8n Utilities Hub • Instant Browser Access
                    </div>
                    <h1 className="font-display font-bold text-xl sm:text-2xl text-w8n-fg tracking-tight mt-0.5">
                      Ephemeral & Local Web Tools
                    </h1>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/services"
                      className="px-3 py-1.5 rounded-lg bg-w8n-canvas border border-w8n-border text-xs font-semibold text-w8n-secondary hover:text-w8n-fg inline-flex items-center gap-1.5 transition-colors"
                    >
                      <LayoutGrid size={13} className="text-[#E54858]" />
                      <span>All Tools</span>
                    </Link>
                    <Link
                      to="/benchmarks"
                      className="px-3 py-1.5 rounded-lg bg-w8n-canvas border border-w8n-border text-xs font-semibold text-w8n-secondary hover:text-w8n-fg inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Trophy size={13} className="text-amber-400" />
                      <span>Benchmarks</span>
                    </Link>
                    <Link
                      to="/"
                      className="px-3 py-1.5 rounded-lg bg-w8n-canvas border border-w8n-border text-xs font-semibold text-w8n-secondary hover:text-w8n-fg inline-flex items-center gap-1 transition-colors"
                    >
                      <span>Overview</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>

                {/* Top Adaptive Split Grid: Featured Banner + Category/Pickup Controls */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
                  {/* Clean Flat Featured Utility Card + Slide Switcher */}
                  <div className="xl:col-span-7 rounded-xl bg-w8n-elevated border border-w8n-borderStrong p-5 sm:p-6 flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#E54858]/15 border border-[#E54858]/30 text-[#E54858] text-[10px] font-mono font-semibold uppercase tracking-wider">
                        <span>{activeBanner.pill}</span>
                      </div>
                      <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight text-w8n-fg mt-2.5">
                        {activeBanner.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-w8n-secondary mt-1 leading-relaxed max-w-2xl">
                        {activeBanner.desc}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-w8n-border/60 flex flex-wrap items-center justify-between gap-3">
                      <Link
                        to={activeBanner.ctaPath}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E54858] hover:bg-[#D43848] text-white text-xs font-semibold transition-colors"
                      >
                        <span>{activeBanner.ctaLabel}</span>
                        <ArrowRight size={13} />
                      </Link>
                      <div className="flex items-center gap-1.5">
                        {HERO_BANNERS.map((slide, idx) => (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={() => setBannerSlide(idx)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold transition-colors ${
                              idx === bannerSlide
                                ? 'bg-[#E54858] text-white'
                                : 'bg-w8n-surface text-w8n-secondary hover:text-w8n-fg border border-w8n-border'
                            }`}
                          >
                            0{idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: 2-Column Category Cards + 6-Digit Warp Pickup */}
                  <div className="xl:col-span-5 flex flex-col justify-between gap-3.5">
                    <div className="grid grid-cols-2 gap-3.5">
                      <Link
                        to="/notes"
                        className="rounded-xl bg-w8n-canvas border border-w8n-border hover:border-[#E54858] p-4 flex flex-col justify-between transition-colors group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="w-9 h-9 rounded-lg bg-[#E54858]/15 text-[#E54858] flex items-center justify-center">
                            <Lock size={17} />
                          </div>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px] font-mono font-semibold">
                            AES-GCM
                          </span>
                        </div>
                        <div className="mt-3 flex items-end justify-between gap-1">
                          <div>
                            <div className="font-display font-bold text-sm text-w8n-fg">
                              Encrypted Sharing
                            </div>
                            <div className="text-[11px] text-w8n-secondary">
                              Notes, files & pastes
                            </div>
                          </div>
                          <ArrowUpRight
                            size={15}
                            className="text-w8n-muted group-hover:text-[#E54858] shrink-0"
                          />
                        </div>
                      </Link>

                      <Link
                        to="/convert"
                        className="rounded-xl bg-w8n-canvas border border-w8n-border hover:border-[#E54858] p-4 flex flex-col justify-between transition-colors group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="w-9 h-9 rounded-lg bg-w8n-elevated text-[#E54858] flex items-center justify-center">
                            <Cpu size={17} />
                          </div>
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 text-[10px] font-mono font-semibold">
                            LOCAL RAM
                          </span>
                        </div>
                        <div className="mt-3 flex items-end justify-between gap-1">
                          <div>
                            <div className="font-display font-bold text-sm text-w8n-fg">
                              Local Studio
                            </div>
                            <div className="text-[11px] text-w8n-secondary">
                              Converter, QR & keys
                            </div>
                          </div>
                          <ArrowUpRight
                            size={15}
                            className="text-w8n-muted group-hover:text-[#E54858] shrink-0"
                          />
                        </div>
                      </Link>
                    </div>

                    {/* Quick 6-Digit Warp Pickup Form */}
                    <form
                      onSubmit={handleWarpPickup}
                      className="rounded-xl bg-w8n-canvas border border-w8n-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#E54858]/15 text-[#E54858] flex items-center justify-center shrink-0">
                          <Share2 size={16} />
                        </div>
                        <div>
                          <label
                            htmlFor="hub-warp-code"
                            className="text-xs font-bold text-w8n-fg block"
                          >
                            6-Digit Warp Pickup
                          </label>
                          <span className="text-[11px] text-w8n-secondary">
                            Receive encrypted file by pickup code
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          id="hub-warp-code"
                          type="text"
                          maxLength={12}
                          value={warpCode}
                          onChange={(e) => setWarpCode(e.target.value)}
                          placeholder="e.g. 482910"
                          className="w-full sm:w-32 h-9 px-3 rounded-lg bg-w8n-surface border border-w8n-border focus:border-[#E54858] text-xs font-mono text-w8n-fg placeholder:text-w8n-muted focus:outline-none tabular-nums"
                        />
                        <button
                          type="submit"
                          className="h-9 px-3.5 rounded-lg bg-[#E54858] hover:bg-[#D43848] text-white text-xs font-semibold transition-colors shrink-0"
                        >
                          Receive
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Complete Tools Grid (Auto-adjusts from 2-col on mobile to 3/4/5-col on tablet/laptop/desktop/ultrawide) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display font-bold text-sm sm:text-base text-w8n-fg">
                        All Utilities ({W8N_TOOLS.length})
                      </h2>
                      <p className="text-[11px] sm:text-xs text-w8n-secondary">
                        Direct access to every w8n tool with explicit encryption badges.
                      </p>
                    </div>
                    <Link
                      to="/services"
                      className="text-xs font-semibold text-[#E54858] inline-flex items-center gap-1 hover:underline"
                    >
                      <span>Detailed Directory</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                    {W8N_TOOLS.map((tool) => {
                      const isPlaintext = tool.badge.includes('Not E2EE');
                      return (
                        <Link
                          key={tool.path}
                          to={tool.path}
                          className="rounded-xl bg-w8n-canvas border border-w8n-border hover:border-[#E54858] p-3.5 flex flex-col justify-between transition-colors group"
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="w-8 h-8 rounded-lg bg-[#E54858]/15 text-[#E54858] flex items-center justify-center shrink-0 group-hover:bg-[#E54858] group-hover:text-white transition-colors">
                              <tool.icon size={15} />
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded text-[9px] font-mono font-semibold truncate ${
                                isPlaintext
                                  ? 'bg-amber-500/15 text-amber-400'
                                  : 'bg-emerald-500/15 text-emerald-400'
                              }`}
                            >
                              {tool.badge}
                            </span>
                          </div>
                          <div className="mt-3">
                            <div className="font-display font-bold text-xs sm:text-sm text-w8n-fg group-hover:text-[#E54858] transition-colors">
                              {tool.name}
                            </div>
                            <div className="text-[11px] text-w8n-secondary line-clamp-1 mt-0.5">
                              {tool.tagline}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

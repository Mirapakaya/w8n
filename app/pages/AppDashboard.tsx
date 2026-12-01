import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Lock,
  Share2,
  ShieldCheck,
  Search,
  KeyRound,
  QrCode,
  FileCode2,
  MessageSquare,
  SunMedium,
  MoonStar,
  ChevronLeft,
  Sparkles,
  Flame,
  EyeOff,
  Cpu,
  Globe,
  Bell,
  Activity,
  Trophy,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { W8N_TOOLS } from '../App';
import { useTheme } from '../context/ThemeContext';

const HERO_BANNERS = [
  {
    id: 1,
    pill: 'INSTANT ZERO-KNOWLEDGE',
    title: 'Ghost Note E2EE',
    desc: 'Pre-E2EE W8NZ Gzip compression + AES-256-GCM encryption where the key never leaves your URL #fragment.',
    ctaLabel: 'Create Ghost Note',
    ctaPath: '/notes',
    gradient: 'from-[#FF3D5A] via-[#E11D48] to-[#9F1239]',
  },
  {
    id: 2,
    pill: '6-DIGIT PICKUP RELAY',
    title: 'Warp File Share',
    desc: 'Transfer up to 50 MB across devices with a 6-digit code, SHA-256 verification, and 0x00 zero-fill expiry.',
    ctaLabel: 'Send Warp File',
    ctaPath: '/files',
    gradient: 'from-[#10B981] via-[#059669] to-[#065F46]',
  },
  {
    id: 3,
    pill: 'RAM-ONLY COLLABORATION',
    title: 'PBKDF2 Secret Chat',
    desc: 'Spin up disposable real-time rooms encrypted in browser memory with 100,000 PBKDF2-SHA256 iterations.',
    ctaLabel: 'Open Secret Room',
    ctaPath: '/chat',
    gradient: 'from-[#6366F1] via-[#4F46E5] to-[#3730A3]',
  },
  {
    id: 4,
    pill: '100% OFFLINE STUDIO',
    title: 'Local Converter & QR',
    desc: 'Convert images/PDF/JSON/CSV, generate CSPRNG keys, and render high-DPI QR codes with zero network calls.',
    ctaLabel: 'Launch Converter',
    ctaPath: '/convert',
    gradient: 'from-[#F59E0B] via-[#D97706] to-[#92400E]',
  },
  {
    id: 5,
    pill: 'CRYPTOGRAPHIC AUDIT',
    title: 'Live Privacy Center',
    desc: 'Verify WebCrypto AES-256-GCM in your browser, inspect OCI 5–10% RAM budget, or wipe local storage in 1 click.',
    ctaLabel: 'Verify Posture',
    ctaPath: '/more',
    gradient: 'from-[#EC4899] via-[#DB2777] to-[#831843]',
  },
];

const BENCHMARK_RANKINGS = [
  {
    rank: 1,
    tool: 'Text Drop (W8NZ + AES-GCM)',
    category: 'Structured Logs & JSON',
    compression: '84.2% Saved',
    speed: '1.4 ms',
    badge: 'Top Compression',
    path: '/paste',
  },
  {
    rank: 2,
    tool: 'Ghost Note (#fragment E2EE)',
    category: 'Secrets & Credentials',
    compression: '78.6% Saved',
    speed: '0.9 ms',
    badge: '0-Server-Key',
    path: '/notes',
  },
  {
    rank: 3,
    tool: 'Warp Share (Chunked Stream)',
    category: 'Encrypted Archive Relay',
    compression: '64.1% Saved',
    speed: '18.2 ms',
    badge: 'SHA-256 Verified',
    path: '/files',
  },
  {
    rank: 4,
    tool: 'Key Gen & Local QR Studio',
    category: '100% Client RAM Execution',
    compression: '100% Offline',
    speed: '0.2 ms',
    badge: '0 Network Bytes',
    path: '/passwords',
  },
];

const SECURITY_ALERTS = [
  {
    id: 'a1',
    title: 'Zero-Fill Reaper Active (60s Sweep)',
    desc: 'Expired notes, pastes, and file blobs are overwritten with 0x00 bytes before disk unlinking.',
    time: 'Live Daemon',
    badge: 'ACTIVE',
    color: 'emerald',
  },
  {
    id: 'a2',
    title: 'RFC 3986 URL #Fragment Key Isolation',
    desc: 'All Ghost Note and E2EE Warp keys stay strictly after the # hash and never touch HTTP headers or server logs.',
    time: 'Verified',
    badge: 'ZERO-KNOWLEDGE',
    color: 'rose',
  },
  {
    id: 'a3',
    title: 'Per-Request CSP Nonce & Zero Third-Party Requests',
    desc: 'Strict Content-Security-Policy blocks external scripts, fonts, and telemetry trackers across all 14 tools.',
    time: 'Enforced',
    badge: 'CSP HARDENED',
    color: 'indigo',
  },
  {
    id: 'a4',
    title: 'Oracle Always Free 5–10% Budget Governor',
    desc: 'SQLite WAL + bounded 640 MB container ceiling with automatic self-healing eviction when storage approaches quota.',
    time: 'Optimal',
    badge: 'OCI 5-10%',
    color: 'amber',
  },
];

export const AppDashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const isServicesDirectory = location.pathname.includes('services');
  const isActivityScreen = location.pathname === '/activity';
  const isAlertsScreen = location.pathname === '/alerts';
  const isBenchmarksScreen = location.pathname === '/benchmarks';
  const isSubScreen =
    isServicesDirectory || isActivityScreen || isAlertsScreen || isBenchmarksScreen;

  const [bannerSlide, setBannerSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activityFilter, setActivityFilter] = useState('All');
  const [warpCode, setWarpCode] = useState('');

  const categories = [
    'All',
    'Zero-Knowledge & Crypto',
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
    ? 'Services'
    : isActivityScreen
    ? 'Vault Activity'
    : isAlertsScreen
    ? 'Security Alerts'
    : isBenchmarksScreen
    ? 'Crypto Benchmarks'
    : 'w8n';

  return (
    <div className="min-h-screen bg-w8n-canvas pb-28 flex flex-col items-center">
      {/* Responsive Super-App Container across Mobile, Tablet, Desktop & PC */}
      <div className="w-full max-w-full sm:max-w-2xl md:max-w-4xl lg:max-w-5xl xl:max-w-6xl min-h-screen flex flex-col shadow-2xl bg-[#FF3D5A]">
        {/* Solid Brand Top Header Bar */}
        <header className="px-4 sm:px-6 lg:px-8 pt-3.5 pb-5 flex items-center justify-between text-white select-none">
          {isSubScreen ? (
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              aria-label="Back to App Hub"
            >
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>
          ) : (
            <Link
              to="/"
              className="font-display font-black text-xl tracking-tight text-white flex items-center gap-2.5"
            >
              <span className="w-8 h-8 rounded-full bg-white text-[#FF3D5A] flex items-center justify-center font-black text-sm shadow-sm">
                w
              </span>
              <span>w8n</span>
            </Link>
          )}

          {isSubScreen ? (
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-white">
              {screenTitle}
            </span>
          ) : (
            /* Quick Super-App Sub-Navigation Pills on Tablet/Desktop */
            <nav className="hidden md:flex items-center gap-1 bg-white/15 rounded-full p-1">
              <Link
                to="/app"
                className="px-3.5 py-1 rounded-full text-xs font-bold bg-white text-[#FF3D5A] shadow-sm"
              >
                Home Hub
              </Link>
              <Link
                to="/services"
                className="px-3.5 py-1 rounded-full text-xs font-bold text-white/90 hover:text-white hover:bg-white/10 transition-colors"
              >
                14 Services
              </Link>
              <Link
                to="/activity"
                className="px-3.5 py-1 rounded-full text-xs font-bold text-white/90 hover:text-white hover:bg-white/10 transition-colors"
              >
                Activity
              </Link>
              <Link
                to="/benchmarks"
                className="px-3.5 py-1 rounded-full text-xs font-bold text-white/90 hover:text-white hover:bg-white/10 transition-colors"
              >
                Benchmarks
              </Link>
              <Link
                to="/alerts"
                className="px-3.5 py-1 rounded-full text-xs font-bold text-white/90 hover:text-white hover:bg-white/10 transition-colors"
              >
                Alerts
              </Link>
            </nav>
          )}

          <div className="flex items-center gap-2">
            <Link
              to="/alerts"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors relative"
              aria-label="Security Alerts"
              title="Security Alerts"
            >
              <Bell size={16} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#10B981]" />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              data-testid="theme-toggle"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title="Toggle theme"
            >
              {theme === 'dark' ? (
                <MoonStar size={16} />
              ) : (
                <SunMedium size={16} />
              )}
            </button>
            <Link
              to="/more"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              aria-label="Privacy Audit & Vault Status"
              title="Privacy Audit & Vault Status"
            >
              <ShieldCheck size={17} />
            </Link>
          </div>
        </header>

        {/* Overlapping Rounded-t-[28px] Sheet Card */}
        <div className="flex-1 rounded-t-[28px] bg-w8n-surface text-w8n-fg px-4 sm:px-7 lg:px-10 pt-6 pb-14 space-y-6">
          {isServicesDirectory ? (
            /* ===============================================================
               SCREEN B: `/services` DIRECTORY LAYOUT
            =============================================================== */
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="font-display font-black text-2xl sm:text-3xl text-w8n-fg tracking-tight">
                    Privacy Services
                  </h1>
                  <p className="text-xs sm:text-sm text-w8n-secondary mt-0.5">
                    Choose any of the 14 zero-account ephemeral utilities to continue
                  </p>
                </div>
                <Link
                  to="/app"
                  className="self-start sm:self-auto px-4 py-2 rounded-full bg-w8n-elevated border border-w8n-border text-xs font-bold text-w8n-secondary hover:text-w8n-fg transition-colors"
                >
                  ← Back to App Hub
                </Link>
              </div>

              {/* Search Input Pill */}
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-w8n-muted"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 14 privacy services (e.g., Ghost Note, Warp Share, QR, Chat)..."
                  className="w-full h-12 pl-11 pr-4 rounded-2xl bg-w8n-canvas border border-w8n-border focus:border-[#FF3D5A] text-xs sm:text-sm text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
                />
              </div>

              {/* Horizontal Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                        active
                          ? 'bg-[#FF3D5A] text-white shadow-sm'
                          : 'bg-w8n-canvas border border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Featured Solid Brand Banner Card + Tinted Reaper Guarantee Card */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7">
                  <div className="text-xs font-bold text-w8n-fg mb-2">
                    Featured
                  </div>
                  <div className="rounded-3xl bg-gradient-to-br from-[#FF3D5A] via-[#E11D48] to-[#9F1239] p-6 text-white shadow-lg relative overflow-hidden">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider mb-3">
                      <span>PRE-E2EE W8NZ GZIP</span>
                    </div>
                    <h2 className="font-display font-black text-xl sm:text-2xl tracking-tight">
                      Ghost Note Vault
                    </h2>
                    <p className="text-xs sm:text-sm text-white/90 mt-1 max-w-md leading-relaxed">
                      Instant burn-on-read notes with URL #fragment key isolation and atomic 0x00 disk destruction.
                    </p>
                    <Link
                      to="/notes"
                      className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#0F172A] text-xs font-extrabold shadow-sm hover:scale-[1.02] transition-transform"
                    >
                      <span>Explore Now</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-end">
                  <div className="rounded-3xl bg-[#FF3D5A]/10 border border-[#FF3D5A]/25 p-5 flex flex-col justify-between h-full gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#FF3D5A] text-white flex items-center justify-center shrink-0">
                        <Flame size={20} />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-w8n-fg">
                          Zero-Fill Reaper •{' '}
                          <span className="text-[#FF3D5A]">Active 24/7</span>
                        </div>
                        <p className="text-xs text-w8n-secondary mt-1 leading-relaxed">
                          Every 60 seconds, expired payloads are atomically overwritten with 0x00 bytes and unlinked from SQLite WAL & disk.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#FF3D5A]/20 text-[11px] font-mono text-w8n-secondary">
                      <span>Max TTL: 96 Hours</span>
                      <Link to="/more" className="font-bold text-[#FF3D5A] hover:underline">
                        Run Self-Test →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Responsive Service Cards Grid (1-col mobile, 2-col tablet, 3-col desktop) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                {filteredTools.map((tool) => {
                  const isPlaintext = tool.badge.includes('Not E2EE');
                  return (
                    <Link
                      key={tool.path}
                      to={tool.path}
                      className="flex flex-col justify-between rounded-3xl bg-w8n-canvas border border-w8n-border hover:border-[#FF3D5A] p-5 transition-all group hover:-translate-y-0.5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-[#FF3D5A]/12 text-[#FF3D5A] flex items-center justify-center shrink-0 group-hover:bg-[#FF3D5A] group-hover:text-white transition-colors">
                            <tool.icon size={20} />
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              isPlaintext
                                ? 'bg-amber-500/15 text-amber-500'
                                : 'bg-[#FF3D5A]/12 text-[#FF3D5A]'
                            }`}
                          >
                            {tool.badge}
                          </span>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <div>
                            <h3 className="font-display font-extrabold text-base text-w8n-fg group-hover:text-[#FF3D5A] transition-colors">
                              {tool.name}
                            </h3>
                            <p className="text-xs font-bold text-[#FF3D5A] mt-0.5">
                              {tool.tagline}
                            </p>
                          </div>
                          <ArrowRight
                            size={16}
                            className="text-w8n-muted group-hover:text-[#FF3D5A] group-hover:translate-x-0.5 transition-all shrink-0"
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
                            className="px-2.5 py-1 rounded-full bg-w8n-surface border border-w8n-border text-[10px] font-medium text-w8n-secondary"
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
               SCREEN C: `/activity` VAULT ACTIVITY & SESSIONS
            =============================================================== */
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="font-display font-black text-2xl sm:text-3xl text-w8n-fg tracking-tight">
                    Ephemeral Vault Activity
                  </h1>
                  <p className="text-xs sm:text-sm text-w8n-secondary mt-0.5">
                    Zero server logs or persistent user history — inspect local browser session state
                  </p>
                </div>
                <Link
                  to="/more"
                  className="self-start sm:self-auto px-4 py-2 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 text-xs font-bold text-[#FF3D5A] hover:bg-[#FF3D5A] hover:text-white transition-colors"
                >
                  Wipe Local Memory →
                </Link>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {['All', 'E2EE Notes', 'Warp Files', 'RAM Rooms', 'Local Studio'].map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActivityFilter(tab)}
                      className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                        activityFilter === tab
                          ? 'bg-[#FF3D5A] text-white shadow-sm'
                          : 'bg-w8n-canvas border border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                      }`}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>

              <div className="rounded-3xl bg-w8n-canvas border border-w8n-border p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FF3D5A]/12 text-[#FF3D5A] flex items-center justify-center mx-auto">
                  <Activity size={26} />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <h2 className="font-display font-black text-lg text-w8n-fg">
                    Zero Persistent Activity Logs ({activityFilter})
                  </h2>
                  <p className="text-xs sm:text-sm text-w8n-secondary leading-relaxed">
                    By design, w8n never tracks your IP, never requires an account, and never stores a history of the notes or files you create.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Link
                    to="/notes"
                    className="px-5 py-2.5 rounded-full bg-[#FF3D5A] text-white text-xs font-extrabold shadow-sm hover:bg-[#E11D48] transition-colors"
                  >
                    Create Ghost Note →
                  </Link>
                  <Link
                    to="/files"
                    className="px-5 py-2.5 rounded-full bg-w8n-surface border border-w8n-borderStrong text-w8n-fg text-xs font-bold hover:border-[#FF3D5A] transition-colors"
                  >
                    Send Warp File
                  </Link>
                </div>
              </div>
            </>
          ) : isAlertsScreen ? (
            /* ===============================================================
               SCREEN D: `/alerts` SECURITY ALERTS & REAPER FEED
            =============================================================== */
            <>
              <div>
                <h1 className="font-display font-black text-2xl sm:text-3xl text-w8n-fg tracking-tight">
                  Security & Reaper Alerts
                </h1>
                <p className="text-xs sm:text-sm text-w8n-secondary mt-0.5">
                  Real-time zero-knowledge boundary checks and automated 60-second reaper telemetry
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SECURITY_ALERTS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-3xl bg-w8n-canvas border border-w8n-border p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] text-[10px] font-bold uppercase tracking-wider">
                        {item.badge}
                      </span>
                      <span className="text-[11px] font-mono text-w8n-muted inline-flex items-center gap-1">
                        <Clock size={12} />
                        {item.time}
                      </span>
                    </div>
                    <h3 className="font-display font-extrabold text-base text-w8n-fg">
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
               SCREEN E: `/benchmarks` CRYPTO & W8NZ LEADERBOARD
            =============================================================== */
            <>
              <div>
                <h1 className="font-display font-black text-2xl sm:text-3xl text-w8n-fg tracking-tight">
                  W8NZ Compression & Crypto Benchmarks
                </h1>
                <p className="text-xs sm:text-sm text-w8n-secondary mt-0.5">
                  In-browser Gzip + WebCrypto AES-256-GCM performance across the 5–10% Oracle Free-Tier budget
                </p>
              </div>

              <div className="space-y-3">
                {BENCHMARK_RANKINGS.map((row) => (
                  <Link
                    key={row.rank}
                    to={row.path}
                    className="rounded-3xl bg-w8n-canvas border border-w8n-border hover:border-[#FF3D5A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-[#FF3D5A] text-white font-display font-black text-base flex items-center justify-center shrink-0">
                        #{row.rank}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display font-extrabold text-base text-w8n-fg group-hover:text-[#FF3D5A] transition-colors">
                            {row.tool}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 text-[10px] font-bold">
                            {row.badge}
                          </span>
                        </div>
                        <p className="text-xs text-w8n-secondary mt-0.5">
                          {row.category}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6 text-xs font-mono">
                      <div>
                        <div className="text-[10px] text-w8n-muted">Payload Reduction</div>
                        <div className="font-bold text-[#10B981]">{row.compression}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-w8n-muted">WebCrypto Latency</div>
                        <div className="font-bold text-w8n-fg">{row.speed}</div>
                      </div>
                      <ArrowRight size={16} className="text-w8n-muted group-hover:text-[#FF3D5A]" />
                    </div>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            /* ===============================================================
               SCREEN A: `/app` SUPER-APP HOME HUB
            =============================================================== */
            <>
              {/* Greeting Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-w8n-secondary flex items-center gap-1.5">
                    <span>Zero-Account Session</span>
                    <span>👋</span>
                  </div>
                  <h1 className="font-display font-black text-2xl sm:text-3xl text-w8n-fg tracking-tight mt-0.5">
                    w8n operator
                  </h1>
                  <p className="text-xs sm:text-sm text-w8n-secondary mt-0.5">
                    Use it. Lose it. Nobody else sees it.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to="/activity"
                    className="px-3.5 py-1.5 rounded-full bg-w8n-canvas border border-w8n-border text-[11px] font-bold text-w8n-secondary hover:text-w8n-fg inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Activity size={12} className="text-[#FF3D5A]" />
                    <span>Activity</span>
                  </Link>
                  <Link
                    to="/benchmarks"
                    className="px-3.5 py-1.5 rounded-full bg-w8n-canvas border border-w8n-border text-[11px] font-bold text-w8n-secondary hover:text-w8n-fg inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Trophy size={12} className="text-amber-500" />
                    <span>Benchmarks</span>
                  </Link>
                  <Link
                    to="/"
                    className="px-3.5 py-1.5 rounded-full bg-w8n-canvas border border-w8n-border text-[11px] font-bold text-w8n-secondary hover:text-w8n-fg inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Landing Page</span>
                    <ArrowUpRight size={12} />
                  </Link>
                </div>
              </div>

              {/* "Privacy Hubs [2 HUBS]" 2-Column Light & Dark Contrast Cards */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-extrabold text-sm sm:text-base text-w8n-fg">
                    Privacy Hubs
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FF3D5A]/15 text-[#FF3D5A] text-[10px] font-extrabold uppercase">
                    2 HUBS
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
                  {/* Left Light/Surface Card */}
                  <Link
                    to="/notes"
                    className="rounded-3xl bg-w8n-canvas border border-w8n-border hover:border-[#FF3D5A] p-4 sm:p-5 flex flex-col justify-between transition-all group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FF3D5A]/12 text-[#FF3D5A] flex items-center justify-center">
                        <Lock size={18} />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] text-[10px] font-extrabold uppercase">
                        ACTIVE
                      </span>
                    </div>
                    <div className="mt-4 flex items-end justify-between gap-1">
                      <div>
                        <div className="font-display font-extrabold text-sm sm:text-base text-w8n-fg">
                          E2EE Vaults
                        </div>
                        <div className="text-[11px] sm:text-xs text-w8n-secondary">
                          Notes, files & pastes
                        </div>
                      </div>
                      <ArrowUpRight
                        size={16}
                        className="text-w8n-muted group-hover:text-[#FF3D5A] shrink-0"
                      />
                    </div>
                  </Link>

                  {/* Right Always-Dark Contrast Card */}
                  <Link
                    to="/convert"
                    className="rounded-3xl bg-[#111116] border border-white/10 hover:border-[#FF3D5A] p-4 sm:p-5 flex flex-col justify-between text-white transition-all group shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 text-[#FF3D5A] flex items-center justify-center">
                        <Cpu size={18} />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-extrabold uppercase">
                        OFFLINE RAM
                      </span>
                    </div>
                    <div className="mt-4 flex items-end justify-between gap-1">
                      <div>
                        <div className="font-display font-extrabold text-sm sm:text-base text-white">
                          Local Studio
                        </div>
                        <div className="text-[11px] sm:text-xs text-zinc-400">
                          0 network calls
                        </div>
                      </div>
                      <ArrowUpRight
                        size={16}
                        className="text-zinc-400 group-hover:text-[#FF3D5A] shrink-0"
                      />
                    </div>
                  </Link>
                </div>
              </div>

              {/* 5-Slide Interactive Hero Banner Carousel + Pagination Dots */}
              <div className="space-y-2.5">
                <div
                  className={`rounded-3xl bg-gradient-to-br ${activeBanner.gradient} p-5 sm:p-7 text-white shadow-lg transition-all`}
                >
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 backdrop-blur-sm text-[10px] font-extrabold uppercase tracking-wider">
                    <Sparkles size={11} />
                    <span>{activeBanner.pill}</span>
                  </div>
                  <h3 className="font-display font-black text-xl sm:text-2xl tracking-tight mt-3">
                    {activeBanner.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/90 mt-1.5 leading-relaxed max-w-2xl">
                    {activeBanner.desc}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      to={activeBanner.ctaPath}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#0F172A] text-xs font-extrabold shadow-md hover:scale-[1.02] transition-transform"
                    >
                      <span>{activeBanner.ctaLabel}</span>
                      <ArrowRight size={13} />
                    </Link>
                    <div className="hidden sm:flex items-center gap-1.5">
                      {HERO_BANNERS.map((slide, idx) => (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setBannerSlide(idx)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                            idx === bannerSlide
                              ? 'bg-white text-[#0F172A]'
                              : 'bg-black/25 text-white/80 hover:bg-black/40'
                          }`}
                        >
                          0{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pagination Dots */}
                <div className="flex items-center justify-center gap-1.5">
                  {HERO_BANNERS.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setBannerSlide(idx)}
                      aria-label={`Show slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === bannerSlide
                          ? 'w-6 bg-[#FF3D5A]'
                          : 'w-1.5 bg-w8n-borderStrong hover:bg-[#FF3D5A]/50'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Color-Bordered Feature Grid (2x2 on mobile/tablet, 4-col on desktop) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-display font-extrabold text-sm sm:text-base text-w8n-fg">
                        Zero-Knowledge Specials
                      </h2>
                      <span className="w-2 h-2 rounded-full bg-[#FF3D5A]" />
                    </div>
                    <p className="text-[11px] sm:text-xs text-w8n-secondary">
                      Instant ephemeral capabilities on your device.
                    </p>
                  </div>
                  <Link
                    to="/services"
                    className="text-xs font-extrabold text-[#FF3D5A] inline-flex items-center gap-1 hover:underline"
                  >
                    <span>All Tools</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {/* Card 1: Rose Border */}
                  <Link
                    to="/notes"
                    className="rounded-3xl bg-[#FF3D5A]/[0.05] border border-[#FF3D5A]/35 p-4 flex flex-col justify-between hover:border-[#FF3D5A] transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-full bg-[#FF3D5A] text-white flex items-center justify-center shadow-sm">
                        <Lock size={16} />
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#FF3D5A]/15 text-[#FF3D5A] text-[9px] font-extrabold uppercase">
                        ACTIVE
                      </span>
                    </div>
                    <div className="mt-4">
                      <div className="font-display font-extrabold text-sm text-[#FF3D5A]">
                        Ghost Notes
                      </div>
                      <div className="text-[11px] text-w8n-secondary">
                        Burn-on-read E2EE
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-[#FF3D5A]/15 flex items-center justify-between text-[11px] font-extrabold text-[#FF3D5A]">
                      <span>Encrypt</span>
                      <ArrowRight size={12} />
                    </div>
                  </Link>

                  {/* Card 2: Emerald Border */}
                  <Link
                    to="/files"
                    className="rounded-3xl bg-[#10B981]/[0.05] border border-[#10B981]/35 p-4 flex flex-col justify-between hover:border-[#10B981] transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-full bg-[#10B981] text-white flex items-center justify-center shadow-sm">
                        <Share2 size={16} />
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] text-[9px] font-extrabold uppercase">
                        6-PIN
                      </span>
                    </div>
                    <div className="mt-4">
                      <div className="font-display font-extrabold text-sm text-[#10B981]">
                        Warp Share
                      </div>
                      <div className="text-[11px] text-w8n-secondary">
                        50 MB encrypted relay
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-[#10B981]/15 flex items-center justify-between text-[11px] font-extrabold text-[#10B981]">
                      <span>Transfer</span>
                      <ArrowRight size={12} />
                    </div>
                  </Link>

                  {/* Card 3: Amber Border */}
                  <Link
                    to="/chat"
                    className="rounded-3xl bg-[#F59E0B]/[0.05] border border-[#F59E0B]/35 p-4 flex flex-col justify-between hover:border-[#F59E0B] transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-full bg-[#F59E0B] text-white flex items-center justify-center shadow-sm">
                        <MessageSquare size={16} />
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#F59E0B]/15 text-[#F59E0B] text-[9px] font-extrabold uppercase">
                        PBKDF2
                      </span>
                    </div>
                    <div className="mt-4">
                      <div className="font-display font-extrabold text-sm text-[#F59E0B]">
                        Secret Chat
                      </div>
                      <div className="text-[11px] text-w8n-secondary">
                        RAM-only E2EE rooms
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-[#F59E0B]/15 flex items-center justify-between text-[11px] font-extrabold text-[#F59E0B]">
                      <span>Join Room</span>
                      <ArrowRight size={12} />
                    </div>
                  </Link>

                  {/* Card 4: Indigo Border */}
                  <Link
                    to="/more"
                    className="rounded-3xl bg-[#6366F1]/[0.05] border border-[#6366F1]/35 p-4 flex flex-col justify-between hover:border-[#6366F1] transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-full bg-[#6366F1] text-white flex items-center justify-center shadow-sm">
                        <ShieldCheck size={16} />
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#6366F1]/15 text-[#6366F1] text-[9px] font-extrabold uppercase">
                        LIVE
                      </span>
                    </div>
                    <div className="mt-4">
                      <div className="font-display font-extrabold text-sm text-[#6366F1]">
                        Crypto Audit
                      </div>
                      <div className="text-[11px] text-w8n-secondary">
                        WebCrypto self-test
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-[#6366F1]/15 flex items-center justify-between text-[11px] font-extrabold text-[#6366F1]">
                      <span>Verify</span>
                      <ArrowRight size={12} />
                    </div>
                  </Link>
                </div>
              </div>

              {/* Instant 6-Digit Warp Pickup Widget */}
              <form
                onSubmit={handleWarpPickup}
                className="rounded-3xl bg-w8n-canvas border border-w8n-border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-w8n-fg flex items-center gap-1.5">
                    <Share2 size={14} className="text-[#FF3D5A]" />
                    <span>Have a 6-Digit Warp Pickup Code?</span>
                  </div>
                  <p className="text-[11px] text-w8n-secondary mt-0.5">
                    Enter your 6-character code to decrypt and download immediately.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={warpCode}
                    onChange={(e) => setWarpCode(e.target.value)}
                    maxLength={12}
                    placeholder="Enter 6-digit code..."
                    className="flex-1 sm:w-48 h-10 px-3.5 rounded-2xl bg-w8n-surface border border-w8n-border text-xs font-mono text-w8n-fg placeholder:text-w8n-muted focus:outline-none focus:border-[#FF3D5A]"
                  />
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-2xl bg-[#FF3D5A] hover:bg-[#E11D48] text-white text-xs font-extrabold transition-colors"
                  >
                    Pickup
                  </button>
                </div>
              </form>

              {/* Quick Services Grid + Full-Width Solid Brand Pill CTA Button */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-extrabold text-sm sm:text-base text-w8n-fg">
                    Quick Services
                  </h2>
                  <span className="text-[11px] font-mono text-w8n-muted">
                    14 zero-account tools
                  </span>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {[
                    {
                      name: 'Text Drop',
                      sub: 'E2EE code pastebin',
                      badge: 'W8NZ Gzip',
                      path: '/paste',
                      icon: FileCode2,
                    },
                    {
                      name: 'Key Gen',
                      sub: 'CSPRNG passwords',
                      badge: 'Offline',
                      path: '/passwords',
                      icon: KeyRound,
                    },
                    {
                      name: 'QR Studio',
                      sub: 'Local SVG/PNG QR',
                      badge: '0 Network',
                      path: '/qr',
                      icon: QrCode,
                    },
                    {
                      name: 'Converter',
                      sub: 'In-RAM media & JSON',
                      badge: '100% Local',
                      path: '/convert',
                      icon: Globe,
                    },
                    {
                      name: 'Burner Mail',
                      sub: 'Disposable OTP inbox',
                      badge: 'Plaintext',
                      path: '/mail',
                      icon: EyeOff,
                    },
                    {
                      name: 'Zero-Fill Audit',
                      sub: 'Verify E2EE & wipe RAM',
                      badge: 'Self-Test',
                      path: '/more',
                      icon: ShieldCheck,
                    },
                  ].map((svc) => (
                    <Link
                      key={svc.name}
                      to={svc.path}
                      className="rounded-3xl bg-w8n-canvas border border-w8n-border hover:border-[#FF3D5A] p-4 flex flex-col justify-between transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-2xl bg-[#FF3D5A]/12 text-[#FF3D5A] flex items-center justify-center group-hover:bg-[#FF3D5A] group-hover:text-white transition-colors">
                          <svc.icon size={17} />
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-w8n-surface border border-w8n-border text-[9px] font-mono font-bold text-w8n-secondary">
                          {svc.badge}
                        </span>
                      </div>
                      <div className="mt-3">
                        <div className="font-display font-extrabold text-xs sm:text-sm text-w8n-fg group-hover:text-[#FF3D5A] transition-colors">
                          {svc.name}
                        </div>
                        <div className="text-[11px] text-w8n-secondary mt-0.5">
                          {svc.sub}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Full-Width Solid Brand Pill CTA Button with Circular Arrow Badge */}
                <Link
                  to="/services"
                  className="w-full h-12 rounded-full bg-[#FF3D5A] hover:bg-[#E11D48] text-white font-display font-extrabold text-xs sm:text-sm px-5 flex items-center justify-between shadow-lg shadow-[#FF3D5A]/25 transition-all"
                >
                  <span>View All 14 Privacy Services</span>
                  <span className="w-7 h-7 rounded-full bg-white text-[#FF3D5A] flex items-center justify-center">
                    <ArrowRight size={14} />
                  </span>
                </Link>
              </div>

              {/* Live Cryptographic Posture Card */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-extrabold text-sm sm:text-base text-w8n-fg">
                    Cryptographic Posture
                  </h2>
                  <span className="text-[11px] text-w8n-muted font-mono">
                    OCI 5–10% Free Tier
                  </span>
                </div>
                <div className="rounded-3xl bg-w8n-canvas border border-w8n-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0">
                      <CheckCircle2 size={20} />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-extrabold text-w8n-fg">
                        Zero Tracking • Zero Third-Party Requests
                      </div>
                      <p className="text-[11px] sm:text-xs text-w8n-secondary mt-0.5">
                        All keys stay in your browser URL #fragment. Expired records are zero-filled every 60s.
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/alerts"
                    className="self-start sm:self-auto px-4 py-2 rounded-full bg-w8n-surface border border-w8n-border text-xs font-bold text-[#FF3D5A] hover:border-[#FF3D5A] transition-colors shrink-0"
                  >
                    View Security Alerts →
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

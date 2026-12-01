import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Lock,
  Share2,
  ShieldCheck,
  Search,
  KeyRound,
  Check,
  X,
  Sparkles,
  FileCode,
  QrCode,
  MessageSquare,
  Mail,
  ChevronDown,
  Layers,
  Cpu,
  Flame,
  EyeOff,
  ServerCrash,
  Zap,
  Globe,
} from 'lucide-react';
import { W8N_TOOLS } from '../App';

interface WorkflowStep {
  id: number;
  stepLabel: string;
  badge: string;
  title: string;
  desc: string;
  deviceScreen: {
    headerTitle: string;
    headerSub: string;
    metricLabel: string;
    metricValue: string;
    codeSnippet: string;
    statusText: string;
    bullets: string[];
  };
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: 1,
    stepLabel: 'Step 1 • Browser Memory Compression',
    badge: '01',
    title: 'Pre-E2EE W8NZ Gzip Stream',
    desc: 'Before encryption begins, w8n runs native CompressionStream("gzip") in your browser RAM so text, code, and files shrink by up to 80% before touching the cipher.',
    deviceScreen: {
      headerTitle: 'Stage 01 · W8NZ Compressor',
      headerSub: 'In-Browser RAM Pipeline',
      metricLabel: 'Footprint Reduction',
      metricValue: '78.4% Smaller Payload',
      codeSnippet: 'W8NZ_MAGIC [0x57, 0x38, 0x4E, 0x5A, 0x01] -> GzipStream',
      statusText: 'Compressed inside client RAM (0 bytes sent)',
      bullets: [
        'Automatic magic-byte envelope detection',
        'Zero server CPU overhead during compression',
        'Protects 640 MB Oracle Free VM RAM budget',
      ],
    },
  },
  {
    id: 2,
    stepLabel: 'Step 2 • Client-Side WebCrypto Seal',
    badge: '02',
    title: '256-Bit AES-GCM Authenticated Encryption',
    desc: 'Your browser generates a fresh 256-bit cryptographic key and 96-bit IV via window.crypto.subtle, sealing the compressed bytes into an authenticated ciphertext blob.',
    deviceScreen: {
      headerTitle: 'Stage 02 · WebCrypto Seal',
      headerSub: 'AES-256-GCM Hardware Accelerated',
      metricLabel: 'Cipher Strength',
      metricValue: '256-Bit Key + 96-Bit IV',
      codeSnippet: 'crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, w8nz)',
      statusText: '128-bit GCM authentication tag verified',
      bullets: [
        'CSPRNG key generated locally on device',
        'Tamper-evident 128-bit authentication tag',
        'Server never receives plaintext or raw key',
      ],
    },
  },
  {
    id: 3,
    stepLabel: 'Step 3 • URL #Fragment Key Isolation',
    badge: '03',
    title: 'Zero-Transmission Fragment Key Link',
    desc: 'The decryption key is appended after the # hash symbol in your share link. By RFC 3986 browser standard, the #fragment is never transmitted over HTTP to our server.',
    deviceScreen: {
      headerTitle: 'Stage 03 · Fragment Isolation',
      headerSub: 'RFC 3986 Browser Boundary',
      metricLabel: 'Key Sent to Server',
      metricValue: '0 Bits (Never Transmitted)',
      codeSnippet: 'https://w8n.pw/notes/n9x2k#k=8f9aV2mQpL7xR4wZ...',
      statusText: 'HTTP Request stops before #fragment',
      bullets: [
        'Server stores opaque ciphertext blob only',
        'Impossible for host or CDN to decrypt',
        'Optional PBKDF2 passphrase second factor',
      ],
    },
  },
  {
    id: 4,
    stepLabel: 'Step 4 • Atomic Burn & Zero-Fill Reaper',
    badge: '04',
    title: 'Single-Read Destruction & 96h Reaper',
    desc: 'The moment your recipient opens a Burn-on-Read note or the TTL expires, w8n atomically overwrites the disk sectors with 0x00 bytes and unlinks the record forever.',
    deviceScreen: {
      headerTitle: 'Stage 04 · Zero-Fill Reaper',
      headerSub: 'Atomic Destruction Engine',
      metricLabel: 'Forensic Recovery',
      metricValue: '0x00 Zero-Filled & Unlinked',
      codeSnippet: 'DELETE FROM notes WHERE id = ? RETURNING ciphertext -> 0x00',
      statusText: 'Destroyed on first read or <= 96h TTL',
      bullets: [
        'Atomic SQLite DELETE ... RETURNING read',
        'Zero-fill byte overwrite before fs.unlink',
        'No backups, no logs, no recovery possible',
      ],
    },
  },
];

const HOW_IT_WORKS_STAGES = [
  {
    stage: 'Stage 1 of 4',
    num: '1',
    icon: Layers,
    title: 'Pick Your Ephemeral Utility',
    desc: 'Open Ghost Note, Warp Share, Crypt Paste, E2EE Chat, or any of the 14 zero-account privacy tools directly in your browser.',
  },
  {
    stage: 'Stage 2 of 4',
    num: '2',
    icon: Cpu,
    title: 'Compress & Encrypt in Browser',
    desc: 'Your payload is Gzip-compressed and encrypted with WebCrypto AES-256-GCM locally on your device before a single packet leaves.',
  },
  {
    stage: 'Stage 3 of 4',
    num: '3',
    icon: Share2,
    title: 'Share Link or 6-Digit Warp Code',
    desc: 'Send the #fragment link, scan the local SVG QR code, or read out a 6-digit Warp Share code across devices.',
  },
  {
    stage: 'Stage 4 of 4',
    num: '4',
    icon: Flame,
    title: 'Auto-Burn & Zero-Fill Wipe',
    desc: 'Once read or when the countdown hits zero (max 96 hours), the ciphertext is overwritten with zeroes and permanently purged.',
  },
];

const COMPARISON_ROWS = [
  {
    dimension: 'Decryption Key Location',
    legacy: 'Generated or stored on server memory',
    w8n: 'Client-only inside URL #fragment (never sent)',
  },
  {
    dimension: 'Account & Email Verification',
    legacy: 'Mandatory signup, phone, or OAuth tracking',
    w8n: 'Zero accounts — instant ephemeral access',
  },
  {
    dimension: 'Browser & Device Fingerprinting',
    legacy: 'Canvas, WebGL, AudioContext & IP logging',
    w8n: '0 trackers, 0 analytics, 0 IP retention',
  },
  {
    dimension: 'Pre-Encryption Compression',
    legacy: 'Raw bloated uploads consume quota',
    w8n: 'Native W8NZ Gzip stream before AES-256-GCM',
  },
  {
    dimension: 'Post-Expiry Deletion Method',
    legacy: 'Soft-delete database flag (recoverable)',
    w8n: 'Atomic DELETE + 0x00 disk sector zero-fill',
  },
  {
    dimension: 'Third-Party CDN Dependencies',
    legacy: 'Google Fonts, external scripts & trackers',
    w8n: '100% self-contained zero external requests',
  },
];

const ECOSYSTEM_CARDS = [
  {
    icon: Lock,
    title: 'WebCrypto AES-256-GCM Engine',
    desc: 'Hardware-accelerated browser cryptography using native window.crypto.subtle with 256-bit keys and 128-bit authentication tags.',
    capability: 'Client-Side Zero-Knowledge Seal',
  },
  {
    icon: Zap,
    title: 'W8NZ Gzip Stream Pipeline',
    desc: 'Compresses plaintext inside browser RAM prior to encryption, reducing storage and bandwidth footprint by up to 80%.',
    capability: 'Pre-E2EE Stream Compression',
  },
  {
    icon: Flame,
    title: 'Atomic Burn-on-Read & Reaper',
    desc: 'Single-query SQLite WAL atomic retrieval combined with 60-second background sweeping and 0x00 file overwriting.',
    capability: 'Forensic-Resistant Destruction',
  },
  {
    icon: EyeOff,
    title: 'Zero Telemetry & Anti-Fingerprint',
    desc: 'Strict Content-Security-Policy with connect-src self, zero cookies, zero analytics pixels, and zero IP address logging.',
    capability: 'Total Metadata Minimization',
  },
  {
    icon: ServerCrash,
    title: 'SSRF & DoS Hardened Guardrails',
    desc: 'Blocks RFC1918, loopback, and cloud metadata IPs while enforcing strict memory caps tailored for 640 MB micro VMs.',
    capability: 'Edge & Origin Network Defense',
  },
  {
    icon: Globe,
    title: '100% Local Offline-Ready Tools',
    desc: 'CSPRNG Password Generator, SVG QR Builder, Media/JSON Converter, Voice Recorder, and Screen Capture run 100% client-side.',
    capability: 'Zero-Network Local Execution',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Can the w8n server or Cloudflare decrypt my Ghost Notes, Pastes, or E2EE Chat?',
    a: 'No. Your decryption key is generated in your browser and placed after the # hash in the URL. Browsers never send the #fragment over HTTP, meaning neither Cloudflare nor our server ever sees your key.',
  },
  {
    q: 'Why does w8n stand for watermelon?',
    a: 'Like i18n (internationalization) or k8s (kubernetes), w8n is a numeronym: "w" + 8 letters ("atermelo") + "n" = watermelon — always styled lowercase.',
  },
  {
    q: 'Do I ever need to create an account or verify an email?',
    a: 'Never. Every single tool on w8n launches immediately with zero signups, zero email verification, and zero persistent user profiles.',
  },
  {
    q: 'Is Burner Mail end-to-end encrypted like Ghost Notes?',
    a: 'We practice honest cryptography: standard internet SMTP email arrives in plaintext unless the sender uses PGP. We clearly badge Burner Mail as "Not E2EE (Plaintext)" and automatically purge all inbox messages after 15 minutes.',
  },
  {
    q: 'What is the maximum lifetime of any stored payload on w8n?',
    a: 'Every server-backed item has a strict maximum Time-To-Live (TTL) of 96 hours (or instant Burn-on-Read), enforced by an automated 60-second background reaper that zero-fills disk bytes before unlinking.',
  },
];

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [quickCode, setQuickCode] = useState('');
  const [instantNote, setInstantNote] = useState('');
  const [activeStepId, setActiveStepId] = useState<number>(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [activeIsoNode, setActiveIsoNode] = useState<string>('vault');

  const categories = [
    'All',
    ...Array.from(new Set(W8N_TOOLS.map((t) => t.category))),
  ];

  const filteredTools = W8N_TOOLS.filter((tool) => {
    const matchesCategory =
      activeCategory === 'All' || tool.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      tool.name.toLowerCase().includes(q) ||
      tool.desc.toLowerCase().includes(q) ||
      tool.tagline.toLowerCase().includes(q) ||
      tool.badge.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const activeStep =
    WORKFLOW_STEPS.find((s) => s.id === activeStepId) || WORKFLOW_STEPS[0];

  const handleQuickReceive = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickCode.trim();
    if (!cleaned) return;
    navigate(`/files?code=${encodeURIComponent(cleaned)}`);
  };

  const handleQuickGhostDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instantNote.trim()) {
      navigate('/notes');
      return;
    }
    sessionStorage.setItem('w8n_ghost_draft', instantNote);
    navigate('/notes');
  };

  return (
    <div className="space-y-24 pb-12">
      {/* =====================================================================
          SECTION 1: W8N SIGNATURE HERO (2-Column Editorial + Isometric & Floating Device Mockup)
      ===================================================================== */}
      <section className="relative pt-2 sm:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Kicker, Two-Tone Display Headline, Tagline, Status Pills, CTAs, Trust Strip */}
          <div className="lg:col-span-6 space-y-6">
            {/* Pill Kicker */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 text-[#FF3D5A] text-xs font-bold uppercase tracking-wider">
              <Sparkles size={13} />
              <span>W8N • ZERO-KNOWLEDGE PRIVACY PLATFORM</span>
            </div>

            {/* Huge Two-Tone Display Headline */}
            <div className="space-y-2">
              <h1 className="font-display font-black text-4xl sm:text-6xl tracking-tight leading-[1.04] text-w8n-fg">
                Your Privacy.
                <span className="block text-[#FF3D5A]">One Platform.</span>
              </h1>
              <p className="font-display font-bold text-lg sm:text-xl text-w8n-fg/90 pt-1">
                Use it. Lose it. Nobody else sees it.
              </p>
            </div>

            {/* Supporting Paragraph */}
            <p className="text-sm sm:text-base text-w8n-secondary leading-relaxed max-w-xl">
              From burn-after-read encrypted notes and 6-digit Warp file transfers to disposable rooms, burner mail, and local browser utilities —{' '}
              <strong className="text-w8n-fg font-semibold">w8n</strong> (watermelon) brings 14 ephemeral tools into one zero-account, zero-telemetry platform.
            </p>

            {/* Category Availability Pills (w8n Hero Pill Row) */}
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/notes"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-w8n-surface border border-w8n-borderStrong hover:border-[#FF3D5A] text-xs font-semibold text-w8n-fg transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span>Ghost Notes</span>
                <span className="text-[11px] font-mono text-[#10B981]">AES-256-GCM</span>
              </Link>
              <Link
                to="/files"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-w8n-surface border border-w8n-borderStrong hover:border-[#FF3D5A] text-xs font-semibold text-w8n-fg transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-[#FF3D5A]" />
                <span>Warp Share</span>
                <span className="text-[11px] font-mono text-[#FF3D5A]">6-Digit Code</span>
              </Link>
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-w8n-surface border border-w8n-borderStrong hover:border-[#FF3D5A] text-xs font-semibold text-w8n-fg transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span>E2EE Rooms</span>
                <span className="text-[11px] font-mono text-w8n-muted">RAM-Only</span>
              </Link>
              <Link
                to="/convert"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-w8n-surface border border-w8n-borderStrong hover:border-[#FF3D5A] text-xs font-semibold text-w8n-fg transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
                <span>Local Tools</span>
                <span className="text-[11px] font-mono text-w8n-muted">Offline</span>
              </Link>
            </div>

            {/* Primary & Secondary Rounded-2xl Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/app"
                className="h-12 px-6 rounded-2xl bg-[#FF3D5A] hover:bg-[#FF546D] text-white text-sm font-bold inline-flex items-center gap-2.5 transition-all shadow-md shadow-[#FF3D5A]/25"
              >
                <span>Open App Hub</span>
                <ArrowRight size={17} />
              </Link>
              <Link
                to="/notes"
                className="h-12 px-6 rounded-2xl bg-w8n-surface hover:bg-w8n-elevated border border-w8n-borderStrong text-w8n-fg text-sm font-bold inline-flex items-center gap-2 transition-all"
              >
                <span>Start Ghost Note</span>
                <ArrowUpRight size={16} className="text-[#FF3D5A]" />
              </Link>
              <a
                href="#services"
                className="h-12 px-5 rounded-2xl bg-w8n-elevated/70 hover:bg-w8n-elevated border border-w8n-border text-w8n-secondary hover:text-w8n-fg text-sm font-bold inline-flex items-center gap-2 transition-all"
              >
                <span>Explore 14 Tools</span>
              </a>
            </div>

            {/* 3-Feature Trust Strip */}
            <div className="pt-3 border-t border-w8n-border flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-w8n-secondary">
              <div className="inline-flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FF3D5A]/15 text-[#FF3D5A] inline-flex items-center justify-center">
                  <Lock size={12} />
                </span>
                <span>URL #fragment Key Isolation</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#10B981]/15 text-[#10B981] inline-flex items-center justify-center">
                  <ShieldCheck size={12} />
                </span>
                <span>Zero Signups or Verification</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FF3D5A]/15 text-[#FF3D5A] inline-flex items-center justify-center">
                  <Flame size={12} />
                </span>
                <span>Atomic 0x00 Zero-Fill Reaper</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Isometric Zero-Knowledge Map + Floating Dark-Bezel Vault Device Card */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl bg-w8n-surface border border-w8n-borderStrong p-5 sm:p-6 shadow-2xl overflow-hidden">
              {/* Subtle Ambient Watermelon Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#FF3D5A]/10 blur-3xl"
              />

              {/* Top Isometric Architecture Header Bar */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-w8n-secondary">
                    LIVE ZERO-KNOWLEDGE TOPOLOGY
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'vault', label: 'E2EE Vault' },
                    { id: 'warp', label: 'Warp Relay' },
                    { id: 'reaper', label: '96h Reaper' },
                  ].map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveIsoNode(node.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                        activeIsoNode === node.id
                          ? 'bg-[#FF3D5A] text-white'
                          : 'bg-w8n-elevated text-w8n-secondary hover:text-w8n-fg'
                      }`}
                    >
                      {node.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Isometric SVG + Floating Smartphone Vault Card Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                {/* Left Side of Visual: Interactive Isometric Architecture SVG + Quick Warp Code Receiver */}
                <div className="sm:col-span-6 space-y-4">
                  <div className="rounded-2xl bg-w8n-canvas border border-w8n-border p-3.5">
                    <svg
                      viewBox="0 0 280 210"
                      className="w-full h-40 select-none"
                      role="img"
                      aria-label="Isometric w8n zero-knowledge cryptographic architecture"
                    >
                      <defs>
                        <linearGradient id="isoBase" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FF3D5A" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#10B981" stopOpacity="0.08" />
                        </linearGradient>
                      </defs>

                      {/* Isometric Platform Grid Plane */}
                      <polygon
                        points="140,22 262,88 140,154 18,88"
                        fill="url(#isoBase)"
                        stroke="#FF3D5A"
                        strokeWidth="1.2"
                        strokeOpacity="0.45"
                      />
                      <polygon
                        points="140,154 262,88 262,102 140,168 18,102 18,88"
                        fill="#FF3D5A"
                        fillOpacity="0.12"
                      />

                      {/* Isometric Connection Data Paths */}
                      <line
                        x1="82"
                        y1="86"
                        x2="140"
                        y2="60"
                        stroke="#10B981"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                      <line
                        x1="140"
                        y1="60"
                        x2="198"
                        y2="88"
                        stroke="#FF3D5A"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                      <line
                        x1="82"
                        y1="86"
                        x2="140"
                        y2="118"
                        stroke="#FF3D5A"
                        strokeWidth="1.75"
                      />

                      {/* Node 1: Client Browser WebCrypto Cube */}
                      <g
                        onClick={() => setActiveIsoNode('vault')}
                        className="cursor-pointer"
                      >
                        <polygon
                          points="82,58 112,73 82,88 52,73"
                          fill={activeIsoNode === 'vault' ? '#FF3D5A' : '#1E1E26'}
                          stroke="#FF3D5A"
                          strokeWidth="1.5"
                        />
                        <polygon
                          points="52,73 82,88 82,114 52,99"
                          fill="#14141A"
                          stroke="#FF3D5A"
                          strokeWidth="1.2"
                        />
                        <polygon
                          points="112,73 82,88 82,114 112,99"
                          fill="#191922"
                          stroke="#FF3D5A"
                          strokeWidth="1.2"
                        />
                        <text
                          x="82"
                          y="50"
                          textAnchor="middle"
                          fill="#FF3D5A"
                          fontSize="9"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          #FRAGMENT KEY
                        </text>
                      </g>

                      {/* Node 2: Central W8NZ Cipher Relay Hub */}
                      <g
                        onClick={() => setActiveIsoNode('warp')}
                        className="cursor-pointer"
                      >
                        <polygon
                          points="140,32 174,49 140,66 106,49"
                          fill={activeIsoNode === 'warp' ? '#10B981' : '#1E1E26'}
                          stroke="#10B981"
                          strokeWidth="1.5"
                        />
                        <polygon
                          points="106,49 140,66 140,98 106,81"
                          fill="#14141A"
                          stroke="#10B981"
                          strokeWidth="1.2"
                        />
                        <polygon
                          points="174,49 140,66 140,98 174,81"
                          fill="#191922"
                          stroke="#10B981"
                          strokeWidth="1.2"
                        />
                        <text
                          x="140"
                          y="24"
                          textAnchor="middle"
                          fill="#10B981"
                          fontSize="9"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          W8NZ GZIP+GCM
                        </text>
                      </g>

                      {/* Node 3: 0x00 Zero-Fill Reaper Cube */}
                      <g
                        onClick={() => setActiveIsoNode('reaper')}
                        className="cursor-pointer"
                      >
                        <polygon
                          points="198,62 228,77 198,92 168,77"
                          fill={activeIsoNode === 'reaper' ? '#FF3D5A' : '#1E1E26'}
                          stroke="#FF3D5A"
                          strokeWidth="1.5"
                        />
                        <polygon
                          points="168,77 198,92 198,118 168,103"
                          fill="#14141A"
                          stroke="#FF3D5A"
                          strokeWidth="1.2"
                        />
                        <polygon
                          points="228,77 198,92 198,118 228,103"
                          fill="#191922"
                          stroke="#FF3D5A"
                          strokeWidth="1.2"
                        />
                        <text
                          x="198"
                          y="134"
                          textAnchor="middle"
                          fill="#A1A1AA"
                          fontSize="9"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          0x00 REAPER
                        </text>
                      </g>

                      {/* Bottom Legend Pill inside SVG */}
                      <rect
                        x="34"
                        y="176"
                        width="212"
                        height="24"
                        rx="12"
                        fill="#111115"
                        stroke="#2E2E3A"
                      />
                      <circle cx="50" cy="188" r="4" fill="#10B981" />
                      <text
                        x="62"
                        y="191"
                        fill="#F4F4F6"
                        fontSize="9.5"
                        fontFamily="monospace"
                      >
                        {activeIsoNode === 'vault'
                          ? 'Key stays in browser #hash (0B sent)'
                          : activeIsoNode === 'warp'
                          ? 'Gzipped + AES-256-GCM sealed blob'
                          : 'Auto-wiped on read or <= 96h TTL'}
                      </text>
                    </svg>
                  </div>

                  {/* Quick 6-Digit Warp Code Receiver Card */}
                  <form
                    onSubmit={handleQuickReceive}
                    className="rounded-2xl bg-w8n-canvas border border-w8n-border p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="quick-warp-code"
                        className="text-xs font-bold text-w8n-fg flex items-center gap-1.5"
                      >
                        <Share2 size={13} className="text-[#FF3D5A]" />
                        <span>Receive Warp File by Code</span>
                      </label>
                      <span className="text-[10px] font-mono text-[#10B981]">
                        SHA-256 Verified
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        id="quick-warp-code"
                        type="text"
                        maxLength={12}
                        value={quickCode}
                        onChange={(e) => setQuickCode(e.target.value)}
                        placeholder="6-digit code (e.g. 482910)"
                        className="flex-1 h-9 px-3 rounded-xl bg-w8n-surface border border-w8n-borderStrong focus:border-[#FF3D5A] text-xs font-mono text-w8n-fg placeholder:text-w8n-muted focus:outline-none tabular-nums"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 rounded-xl bg-[#FF3D5A] hover:bg-[#FF546D] text-white text-xs font-bold transition-colors"
                      >
                        Receive
                      </button>
                    </div>
                  </form>

                  {/* Instant Ghost Note Staging Card */}
                  <form
                    onSubmit={handleQuickGhostDraft}
                    className="rounded-2xl bg-w8n-canvas border border-w8n-border p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="quick-ghost-input"
                        className="text-xs font-bold text-w8n-fg flex items-center gap-1.5"
                      >
                        <Lock size={13} className="text-[#FF3D5A]" />
                        <span>Quick Ghost Note Seal</span>
                      </label>
                      <span className="text-[10px] font-mono text-w8n-muted">
                        Burn-on-Read
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        id="quick-ghost-input"
                        type="text"
                        value={instantNote}
                        onChange={(e) => setInstantNote(e.target.value)}
                        placeholder="Paste secret or API key..."
                        className="flex-1 h-9 px-3 rounded-xl bg-w8n-surface border border-w8n-borderStrong focus:border-[#FF3D5A] text-xs text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 rounded-xl bg-w8n-elevated hover:bg-[#FF3D5A] hover:text-white border border-w8n-borderStrong text-w8n-fg text-xs font-bold transition-colors shrink-0"
                      >
                        Seal
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right Side of Visual: w8n Signature Floating Dark-Bezel Smartphone Vault Mockup */}
                <div className="sm:col-span-6">
                  <div className="rounded-[28px] bg-[#0B0B0F] border-2 border-[#2A2A36] p-4 text-white shadow-2xl space-y-3.5">
                    {/* Phone Top Status Bar (9:41 + Notch + Battery/Shield) */}
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 px-1">
                      <span className="font-bold text-white">9:41</span>
                      <div className="w-16 h-3.5 rounded-full bg-zinc-900 border border-zinc-800" />
                      <span className="text-[#10B981] font-bold">E2EE ●</span>
                    </div>

                    {/* App Header inside Phone */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                          Zero-Knowledge Session
                        </div>
                        <div className="font-display font-extrabold text-base text-white flex items-center gap-1.5">
                          <span>w8n Vault</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-[#FF3D5A]/20 text-[#FF3D5A] font-mono">
                            v2.4
                          </span>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-[#FF3D5A] flex items-center justify-center font-display font-black text-sm">
                        w
                      </div>
                    </div>

                    {/* 2x2 Mini Service Quick-Launch Grid inside Phone (w8n Phone Pattern) */}
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        to="/notes"
                        className="rounded-2xl bg-[#16161D] hover:bg-[#1E1E28] border border-zinc-800 p-2.5 transition-all group"
                      >
                        <div className="w-7 h-7 rounded-xl bg-[#FF3D5A]/15 text-[#FF3D5A] flex items-center justify-center mb-1.5">
                          <Lock size={14} />
                        </div>
                        <div className="font-display font-bold text-xs text-white group-hover:text-[#FF3D5A]">
                          Ghost Note
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          Burn-on-Read
                        </div>
                      </Link>

                      <Link
                        to="/files"
                        className="rounded-2xl bg-[#16161D] hover:bg-[#1E1E28] border border-zinc-800 p-2.5 transition-all group"
                      >
                        <div className="w-7 h-7 rounded-xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center mb-1.5">
                          <Share2 size={14} />
                        </div>
                        <div className="font-display font-bold text-xs text-white group-hover:text-[#10B981]">
                          Warp Share
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          6-Digit Relay
                        </div>
                      </Link>

                      <Link
                        to="/paste"
                        className="rounded-2xl bg-[#16161D] hover:bg-[#1E1E28] border border-zinc-800 p-2.5 transition-all group"
                      >
                        <div className="w-7 h-7 rounded-xl bg-[#3B82F6]/15 text-[#3B82F6] flex items-center justify-center mb-1.5">
                          <FileCode size={14} />
                        </div>
                        <div className="font-display font-bold text-xs text-white group-hover:text-[#3B82F6]">
                          Crypt Paste
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          W8NZ Gzip+GCM
                        </div>
                      </Link>

                      <Link
                        to="/chat"
                        className="rounded-2xl bg-[#16161D] hover:bg-[#1E1E28] border border-zinc-800 p-2.5 transition-all group"
                      >
                        <div className="w-7 h-7 rounded-xl bg-[#F59E0B]/15 text-[#F59E0B] flex items-center justify-center mb-1.5">
                          <MessageSquare size={14} />
                        </div>
                        <div className="font-display font-bold text-xs text-white group-hover:text-[#F59E0B]">
                          Temp Chat
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          RAM-Only E2EE
                        </div>
                      </Link>
                    </div>

                    {/* Live Cryptographic Status Card inside Phone (w8n Order Status Equivalent) */}
                    <div className="rounded-2xl bg-gradient-to-br from-[#181822] to-[#121218] border border-zinc-800 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#10B981] font-bold">
                          ● ACTIVE CIPHER ENVELOPE
                        </span>
                        <span className="text-[10px] font-mono text-zinc-400">
                          TTL: 96h Max
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white">
                        W8NZ Gzip + AES-256-GCM
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                        <div className="w-4/5 h-full rounded-full bg-[#FF3D5A]" />
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                        <span>Key: #fragment only</span>
                        <span className="text-white font-semibold">0 Logs</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: 4-COLUMN W8N SERVICE DISCOVERY GRID (#services)
      ===================================================================== */}
      <section id="services" className="scroll-mt-24 space-y-8">
        {/* Centered Eyebrow + Two-Tone Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 text-[#FF3D5A] text-xs font-bold uppercase tracking-wider">
            <span>PRIVACY TOOLKIT DISCOVERY</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-w8n-fg leading-[1.08]">
            One Platform.{' '}
            <span className="text-[#FF3D5A]">Every Ephemeral Tool.</span>
          </h2>
          <p className="text-sm sm:text-base text-w8n-secondary">
            14 purpose-built privacy utilities engineered for zero-knowledge sharing, disposable communication, and 100% client-side execution.
          </p>
        </div>

        {/* Category Pill Filter Bar & Search Input */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-w8n-surface border border-w8n-border rounded-2xl p-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  activeCategory === cat
                    ? 'bg-[#FF3D5A] text-white shadow-sm'
                    : 'text-w8n-secondary hover:text-w8n-fg hover:bg-w8n-elevated'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-w8n-muted"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 14 privacy utilities..."
              aria-label="Filter utilities"
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-w8n-canvas border border-w8n-border focus:border-[#FF3D5A] text-xs text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
            />
          </div>
        </div>

        {/* 4-Column Tall Rounded-3xl Cards (w8n Service Card Pattern) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredTools.map((tool) => (
            <div
              key={tool.path}
              className="w8n-card bg-w8n-surface border border-w8n-border hover:border-[#FF3D5A]/60 rounded-3xl p-6 flex flex-col justify-between transition-all hover:-translate-y-0.5"
            >
              <div>
                {/* Card Top Row: Rounded-2xl Icon Box + Status Badge Pill */}
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-[#FF3D5A]/12 border border-[#FF3D5A]/25 flex items-center justify-center text-[#FF3D5A]">
                    <tool.icon size={22} />
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold ${
                      tool.badge.includes('Not E2EE')
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                        : tool.isE2EE
                        ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                        : 'bg-w8n-elevated text-w8n-secondary border border-w8n-border'
                    }`}
                  >
                    {tool.badge}
                  </span>
                </div>

                {/* Title + Brand Accent Subtitle + Description */}
                <h3 className="font-display font-extrabold text-lg text-w8n-fg mb-1">
                  {tool.name}
                </h3>
                <div className="text-xs font-bold text-[#FF3D5A] mb-3">
                  {tool.tagline}
                </div>
                <p className="text-xs text-w8n-secondary leading-relaxed mb-5">
                  {tool.desc}
                </p>

                {/* Divider + Checkmark Capability Bullet List */}
                <div className="pt-4 border-t border-w8n-border space-y-2 mb-6">
                  {tool.features.map((feat) => (
                    <div
                      key={feat}
                      className="flex items-start gap-2 text-xs text-w8n-fg/90"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={10} strokeWidth={3} />
                      </span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Full-Width Bottom Rounded-2xl Action Button */}
              <Link
                to={tool.path}
                className="w-full h-11 rounded-2xl bg-w8n-elevated hover:bg-[#FF3D5A] text-w8n-fg hover:text-white border border-w8n-borderStrong hover:border-[#FF3D5A] text-xs font-bold inline-flex items-center justify-center gap-2 transition-all"
              >
                <span>Launch {tool.name}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: INTERACTIVE 4-STEP PRODUCT EXPERIENCE (#workflow)
      ===================================================================== */}
      <section id="workflow" className="scroll-mt-24 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 text-[#FF3D5A] text-xs font-bold uppercase tracking-wider">
            <span>PRODUCT EXPERIENCE</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-w8n-fg leading-[1.08]">
            Designed for Zero-Knowledge Reality.{' '}
            <span className="text-[#FF3D5A]">Built for Effortless Privacy.</span>
          </h2>
          <p className="text-sm sm:text-base text-w8n-secondary">
            Click any stage below to inspect how w8n compresses, seals, isolates keys, and atomically destroys your ephemeral data.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: 4 Interactive Clickable Step Cards */}
          <div className="lg:col-span-6 space-y-3.5">
            {WORKFLOW_STEPS.map((step) => {
              const isSelected = step.id === activeStep.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStepId(step.id)}
                  className={`w-full text-left rounded-3xl p-5 sm:p-6 border transition-all flex items-start justify-between gap-4 ${
                    isSelected
                      ? 'bg-w8n-surface border-[#FF3D5A] shadow-lg shadow-[#FF3D5A]/10'
                      : 'bg-w8n-surface/60 hover:bg-w8n-surface border-w8n-border'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono font-bold text-[#FF3D5A]">
                      {step.stepLabel}
                    </div>
                    <h3 className="font-display font-extrabold text-base sm:text-lg text-w8n-fg">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-w8n-secondary leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-2xl font-mono font-extrabold text-xs flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#FF3D5A] text-white'
                        : 'bg-w8n-elevated text-w8n-secondary'
                    }`}
                  >
                    {step.badge}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Live Interactive Device Screen Preview */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-3xl bg-w8n-surface border border-w8n-borderStrong p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-w8n-border pb-4">
                  <div>
                    <div className="text-xs font-mono text-[#FF3D5A] font-bold">
                      {activeStep.deviceScreen.headerSub}
                    </div>
                    <h3 className="font-display font-extrabold text-xl text-w8n-fg">
                      {activeStep.deviceScreen.headerTitle}
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#10B981]/15 text-[#10B981] text-xs font-mono font-bold">
                    LIVE STAGE {activeStep.badge}
                  </span>
                </div>

                {/* Highlight Metric Box */}
                <div className="rounded-2xl bg-w8n-canvas border border-w8n-border p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-mono text-w8n-muted">
                      {activeStep.deviceScreen.metricLabel}
                    </div>
                    <div className="font-display font-extrabold text-lg sm:text-xl text-w8n-fg">
                      {activeStep.deviceScreen.metricValue}
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-[#FF3D5A]/15 text-[#FF3D5A] flex items-center justify-center">
                    <ShieldCheck size={22} />
                  </div>
                </div>

                {/* Live Cryptographic Pipeline Code Preview */}
                <div className="rounded-2xl bg-[#0B0B0F] border border-zinc-800 p-4 font-mono text-xs text-zinc-200 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>w8n-crypto-pipeline.ts</span>
                    <span className="text-[#10B981]">
                      ● {activeStep.deviceScreen.statusText}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-900/90 text-[#FF3D5A] overflow-x-auto">
                    <code>{activeStep.deviceScreen.codeSnippet}</code>
                  </div>
                </div>

                {/* Step Verification Checkmarks */}
                <div className="space-y-2.5">
                  {activeStep.deviceScreen.bullets.map((b) => (
                    <div
                      key={b}
                      className="flex items-center gap-2.5 text-xs sm:text-sm text-w8n-fg"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-w8n-border flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono text-w8n-muted">
                  Step {activeStep.id} of 4 • Zero-Knowledge Verified
                </span>
                <Link
                  to="/notes"
                  className="h-10 px-5 rounded-xl bg-[#FF3D5A] hover:bg-[#FF546D] text-white text-xs font-bold inline-flex items-center gap-2 transition-all"
                >
                  <span>Try Live in Ghost Note</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: 4-STAGE "HOW IT WORKS" CARDS (#how-it-works)
      ===================================================================== */}
      <section id="how-it-works" className="scroll-mt-24 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 text-[#FF3D5A] text-xs font-bold uppercase tracking-wider">
            <span>HOW IT WORKS</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-w8n-fg leading-[1.08]">
            Four Simple Steps.{' '}
            <span className="text-[#FF3D5A]">Zero Telemetry.</span>
          </h2>
          <p className="text-sm sm:text-base text-w8n-secondary">
            No accounts, no onboarding forms, and no recovery backdoors.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOW_IT_WORKS_STAGES.map((item) => (
            <div
              key={item.stage}
              className="bg-w8n-surface border border-w8n-border rounded-3xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-[#FF3D5A]/12 border border-[#FF3D5A]/25 text-[#FF3D5A] flex items-center justify-center">
                    <item.icon size={22} />
                  </div>
                  <span className="w-7 h-7 rounded-full bg-[#FF3D5A] text-white font-mono font-bold text-xs flex items-center justify-center">
                    {item.num}
                  </span>
                </div>
                <h3 className="font-display font-extrabold text-lg text-w8n-fg">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-w8n-secondary leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <div className="pt-3 border-t border-w8n-border text-[11px] font-mono text-w8n-muted">
                {item.stage}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: "WHY W8N" 3-COLUMN COMPARISON MATRIX TABLE (#why-w8n)
      ===================================================================== */}
      <section id="why-w8n" className="scroll-mt-24 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 text-[#FF3D5A] text-xs font-bold uppercase tracking-wider">
            <span>WHY W8N • THE SMARTER CHOICE</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-w8n-fg leading-[1.08]">
            Built Different from{' '}
            <span className="text-[#FF3D5A]">Legacy Pastebins & Hosts.</span>
          </h2>
          <p className="text-sm sm:text-base text-w8n-secondary">
            See how w8n compares against traditional cloud pastebins, ad-funded link shorteners, and file transfer portals.
          </p>
        </div>

        <div className="rounded-3xl bg-w8n-surface border border-w8n-borderStrong overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-w8n-border bg-w8n-elevated/60">
                  <th className="py-4 px-6 text-xs font-mono uppercase tracking-wider text-w8n-secondary">
                    Privacy Dimension
                  </th>
                  <th className="py-4 px-6 text-xs font-mono uppercase tracking-wider text-w8n-secondary">
                    Legacy Pastebins & File Hosts
                  </th>
                  <th className="py-4 px-6 text-xs font-mono uppercase tracking-wider text-[#FF3D5A]">
                    w8n Zero-Knowledge Platform
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-w8n-border text-xs sm:text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.dimension}
                    className="hover:bg-w8n-elevated/30 transition-colors"
                  >
                    <td className="py-4 px-6 font-display font-bold text-w8n-fg">
                      {row.dimension}
                    </td>
                    <td className="py-4 px-6 text-w8n-secondary">
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center shrink-0">
                          <X size={12} strokeWidth={3} />
                        </span>
                        <span>{row.legacy}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-semibold text-w8n-fg">
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0">
                          <Check size={12} strokeWidth={3} />
                        </span>
                        <span>{row.w8n}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: CENTRAL ECOSYSTEM HUB + 6 CAPABILITY CARDS (#ecosystem)
      ===================================================================== */}
      <section id="ecosystem" className="scroll-mt-24 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 text-[#FF3D5A] text-xs font-bold uppercase tracking-wider">
            <span>ZERO-KNOWLEDGE ECOSYSTEM</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-w8n-fg leading-[1.08]">
            One Cryptographic Core.{' '}
            <span className="text-[#FF3D5A]">Total Ephemeral Control.</span>
          </h2>
        </div>

        {/* Central Hub Card (w8n Ecosystem Hub Equivalent) */}
        <div className="rounded-3xl bg-w8n-surface border border-w8n-borderStrong p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-3xl bg-[#FF3D5A] text-white flex items-center justify-center font-display font-black text-3xl shadow-lg shadow-[#FF3D5A]/30 shrink-0">
              w
            </div>
            <div className="space-y-1">
              <div className="text-xs font-mono text-[#10B981] font-bold uppercase">
                ● ACTIVE CRYPTOGRAPHIC ENGINE • ORACLE FREE VM READY
              </div>
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-w8n-fg">
                w8n (watermelon) Unified Privacy Core
              </h3>
              <p className="text-xs sm:text-sm text-w8n-secondary max-w-2xl">
                Engineered to run inside 105 MB RAM on an Oracle Cloud Always Free VM while delivering hardware-accelerated browser encryption, SQLite WAL atomic burn-on-read, and zero third-party requests.
              </p>
            </div>
          </div>
          <Link
            to="/more"
            className="h-11 px-5 rounded-2xl bg-w8n-elevated hover:bg-[#FF3D5A] text-w8n-fg hover:text-white border border-w8n-borderStrong text-xs font-bold inline-flex items-center gap-2 shrink-0 transition-all"
          >
            <ShieldCheck size={16} />
            <span>Inspect Privacy Center</span>
          </Link>
        </div>

        {/* 6 Capability Cards with "Capability: ..." Footer Rows */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ECOSYSTEM_CARDS.map((card) => (
            <div
              key={card.title}
              className="bg-w8n-surface border border-w8n-border rounded-3xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FF3D5A]/12 border border-[#FF3D5A]/25 text-[#FF3D5A] flex items-center justify-center">
                  <card.icon size={20} />
                </div>
                <h3 className="font-display font-extrabold text-base text-w8n-fg">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-w8n-secondary leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <div className="pt-3 border-t border-w8n-border text-[11px] font-mono text-w8n-muted">
                Capability:{' '}
                <strong className="text-w8n-fg">{card.capability}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 7: INTERACTIVE FAQ ACCORDION (#faq) & FINAL CTA BANNER
      ===================================================================== */}
      <section id="faq" className="scroll-mt-24 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 text-[#FF3D5A] text-xs font-bold uppercase tracking-wider">
            <span>FREQUENTLY ASKED QUESTIONS</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-w8n-fg leading-[1.08]">
            Honest Answers.{' '}
            <span className="text-[#FF3D5A]">Verifiable Cryptography.</span>
          </h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-w8n-surface border border-w8n-border overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                >
                  <span className="font-display font-bold text-sm sm:text-base text-w8n-fg">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-w8n-secondary shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#FF3D5A]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-xs sm:text-sm text-w8n-secondary leading-relaxed border-t border-w8n-border pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom w8n Signature Full-Width CTA Card */}
        <div className="rounded-3xl bg-w8n-surface border border-w8n-borderStrong p-8 sm:p-10 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#10B981]/15 text-[#10B981] text-xs font-mono font-bold">
            <span>ZERO ACCOUNTS • ZERO TRACKERS • READY NOW</span>
          </div>
          <h3 className="font-display font-black text-2xl sm:text-4xl text-w8n-fg">
            Ready to share without leaving a trace?
          </h3>
          <p className="text-xs sm:text-sm text-w8n-secondary max-w-xl mx-auto">
            Launch any of the 14 ephemeral utilities immediately — no registration, no cookies, and automatic 96-hour destruction.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/notes"
              className="h-11 px-6 rounded-2xl bg-[#FF3D5A] hover:bg-[#FF546D] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all shadow-md shadow-[#FF3D5A]/25"
            >
              <Lock size={15} />
              <span>Create Ghost Note</span>
            </Link>
            <Link
              to="/files"
              className="h-11 px-6 rounded-2xl bg-w8n-elevated hover:border-[#FF3D5A] border border-w8n-borderStrong text-w8n-fg text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all"
            >
              <Share2 size={15} className="text-[#FF3D5A]" />
              <span>Open Warp Share</span>
            </Link>
            <Link
              to="/passwords"
              className="h-11 px-5 rounded-2xl bg-w8n-elevated hover:border-[#FF3D5A] border border-w8n-borderStrong text-w8n-fg text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all"
            >
              <KeyRound size={15} className="text-[#10B981]" />
              <span>CSPRNG Generator</span>
            </Link>
            <Link
              to="/qr"
              className="h-11 px-5 rounded-2xl bg-w8n-elevated hover:border-[#FF3D5A] border border-w8n-borderStrong text-w8n-fg text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all"
            >
              <QrCode size={15} className="text-[#FF3D5A]" />
              <span>Local QR Studio</span>
            </Link>
            <Link
              to="/mail"
              className="h-11 px-5 rounded-2xl bg-w8n-elevated hover:border-[#FF3D5A] border border-w8n-borderStrong text-w8n-fg text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all"
            >
              <Mail size={15} className="text-[#F59E0B]" />
              <span>Burner Mail</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

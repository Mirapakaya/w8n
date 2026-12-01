import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Lock,
  Share2,
  ShieldCheck,
  Search,
  Check,
  FileCode,
  MessageSquare,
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
    title: 'Pre-Encryption W8NZ Gzip Stream',
    desc: 'Before encryption begins, w8n runs native CompressionStream("gzip") in your browser memory so text, code, and files shrink before touching the cipher.',
    deviceScreen: {
      headerTitle: 'Stage 01 · W8NZ Compressor',
      headerSub: 'In-Browser RAM Pipeline',
      metricLabel: 'Typical Text Reduction',
      metricValue: '70–80% Smaller Payload',
      codeSnippet: 'W8NZ_MAGIC [0x57, 0x38, 0x4E, 0x5A, 0x01] -> GzipStream',
      statusText: 'Compressed inside client RAM before encryption',
      bullets: [
        'Automatic magic-byte envelope detection',
        'No server CPU overhead during compression',
        'Fits bounded micro-VM memory budgets',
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
      headerSub: 'AES-256-GCM Authenticated Cipher',
      metricLabel: 'Cipher Specification',
      metricValue: '256-Bit Key + 96-Bit IV',
      codeSnippet: 'crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, w8nz)',
      statusText: '128-bit GCM authentication tag verified',
      bullets: [
        'CSPRNG key generated locally on device',
        'Tamper-evident 128-bit authentication tag',
        'Server receives ciphertext and IV only',
      ],
    },
  },
  {
    id: 3,
    stepLabel: 'Step 3 • URL #Fragment Key Isolation',
    badge: '03',
    title: 'Browser-Isolated Fragment Key Link',
    desc: 'The decryption key is appended after the # hash symbol in your share link. Under RFC 3986, browsers do not send the #fragment in HTTP requests to the server.',
    deviceScreen: {
      headerTitle: 'Stage 03 · Fragment Isolation',
      headerSub: 'RFC 3986 Browser Boundary',
      metricLabel: 'Key in HTTP Request',
      metricValue: 'Omitted by Browser (#fragment)',
      codeSnippet: 'https://w8n.pw/g/N9X2K8#8f9aV2mQpL7xR4wZ...',
      statusText: 'HTTP request path ends before #fragment',
      bullets: [
        'Server stores ciphertext blob and IV only',
        'Reject-on-key-leak guard blocks accidental key fields',
        'Recipient browser decrypts locally on open',
      ],
    },
  },
  {
    id: 4,
    stepLabel: 'Step 4 • Atomic Burn & Expiration Reaper',
    badge: '04',
    title: 'Burn-on-Read & 96h Maximum TTL',
    desc: 'When a recipient opens a burn-on-read note or the TTL expires, w8n deletes the database record and overwrites local blob files with 0x00 bytes before unlinking.',
    deviceScreen: {
      headerTitle: 'Stage 04 · Expiration Reaper',
      headerSub: '60-Second Background Sweep',
      metricLabel: 'Maximum Retention',
      metricValue: '≤ 96 Hours or Burn-on-Read',
      codeSnippet: 'DELETE FROM kv_store WHERE namespace = ? AND key = ?',
      statusText: 'Deleted on read or when TTL expires',
      bullets: [
        'Immediate deletion when maxReads is reached',
        '0x00 byte overwrite before local fs.unlink',
        'SHA-256 burn token allows manual sender deletion',
      ],
    },
  },
];

const HOW_IT_WORKS_STAGES = [
  {
    stage: 'Stage 1 of 4',
    num: '1',
    icon: Layers,
    title: 'Choose Your Utility',
    desc: 'Open Ghost Note, Warp Share, Text Drop, Secret Chat, or any of the local browser tools without creating an account.',
  },
  {
    stage: 'Stage 2 of 4',
    num: '2',
    icon: Cpu,
    title: 'Encrypt or Execute Locally',
    desc: 'Encrypted tools run W8NZ Gzip + WebCrypto AES-256-GCM in your browser before upload; local studio tools never upload at all.',
  },
  {
    stage: 'Stage 3 of 4',
    num: '3',
    icon: Share2,
    title: 'Share Link or 6-Digit Code',
    desc: 'Send the full #fragment link, scan the local QR code, or enter a 6-digit Warp Share pickup code on another device.',
  },
  {
    stage: 'Stage 4 of 4',
    num: '4',
    icon: Flame,
    title: 'Automatic Expiry & Cleanup',
    desc: 'Once read or when the expiration timer reaches zero (maximum 96 hours), the stored record is purged automatically.',
  },
];

const COMPARISON_ROWS = [
  {
    dimension: 'Decryption Key Handling (Encrypted Tools)',
    legacy: 'Generated or escrowed on backend servers',
    w8n: 'Generated in browser; kept in URL #fragment or passphrase',
  },
  {
    dimension: 'Account & Signup Requirement',
    legacy: 'Mandatory signup before accessing basic tools',
    w8n: 'Immediate access without mandatory registration',
  },
  {
    dimension: 'Per-Tool Encryption Transparency',
    legacy: 'Blanket marketing claims across all features',
    w8n: 'Explicit per-tool badges (AES-GCM vs. TLS Plaintext vs. Local)',
  },
  {
    dimension: 'Pre-Encryption Compression',
    legacy: 'Raw text uploads consume unnecessary bandwidth',
    w8n: 'In-browser W8NZ Gzip compression before AES-256-GCM',
  },
  {
    dimension: 'Expiration & Storage Cleanup',
    legacy: 'Indefinite retention by default',
    w8n: 'Burn-after-read or ≤ 96h TTL with 60-second background reaper',
  },
  {
    dimension: 'Third-Party Browser Scripts',
    legacy: 'External font CDNs, ad pixels, and analytics trackers',
    w8n: 'Self-hosted assets with strict per-request CSP nonces',
  },
];

const ECOSYSTEM_CARDS = [
  {
    icon: Lock,
    title: 'WebCrypto AES-256-GCM Engine',
    desc: 'Browser cryptography using native window.crypto.subtle with 256-bit keys, 96-bit IVs, and 128-bit authentication tags.',
    capability: 'Client-Side Authenticated Encryption',
  },
  {
    icon: Zap,
    title: 'W8NZ Gzip Stream Pipeline',
    desc: 'Compresses text and files in browser memory prior to encryption to reduce upload size and storage consumption.',
    capability: 'Pre-Encryption Stream Compression',
  },
  {
    icon: Flame,
    title: 'Burn-on-Read & 60s Reaper',
    desc: 'Deletes single-view items immediately upon retrieval and sweeps expired items every 60 seconds with 0x00 local file overwrite.',
    capability: 'Bounded Ephemeral Retention',
  },
  {
    icon: EyeOff,
    title: 'Strict CSP & Minimal Metadata',
    desc: 'Per-request Content-Security-Policy nonces, zero third-party analytics scripts, and HMAC-bucketed rate limiting.',
    capability: 'Hardened HTTP Headers',
  },
  {
    icon: ServerCrash,
    title: 'SSRF & Upload Guardrails',
    desc: 'Blocks RFC 1918, loopback, and cloud metadata IPs in Trim Link while enforcing strict upload size caps.',
    capability: 'Origin Network Defense',
  },
  {
    icon: Globe,
    title: 'Local Browser Studio Tools',
    desc: 'Key Gen, QR Maker, File Converter, and Portfolio Maker execute locally inside your browser tab.',
    capability: 'Local In-Memory Execution',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How does URL #fragment encryption work in Ghost Note, Warp Share, and Text Drop?',
    a: 'Your browser generates a 256-bit AES-GCM key locally, encrypts your payload, uploads only the ciphertext and IV to the server, and places the key after the # symbol in your share link. Under RFC 3986, browsers do not send the #fragment to the server during HTTP requests.',
  },
  {
    q: 'Why does w8n stand for watermelon?',
    a: 'Like i18n (internationalization) or k8s (kubernetes), w8n is a numeronym: "w" + 8 intermediate letters ("atermelo") + "n" = watermelon — styled as a clean lowercase technical brand operated by Phireox Technologies Pvt Ltd.',
  },
  {
    q: 'Are all tools on w8n end-to-end encrypted?',
    a: 'No, and we label every tool accurately. Ghost Note, Warp Share (default mode), Text Drop (encrypted mode), and Secret Chat use client-side encryption. Key Gen, QR Maker, File Converter, and Portfolio Maker run locally in your browser. Burner Mail, Trim Link, Whiteboard, Voice Memo, and Screen Rec use standard TLS in transit and temporary server storage.',
  },
  {
    q: 'How does Burner Mail work?',
    a: 'Burner Mail provides a disposable inbox viewer and an in-app OTP verification simulator for testing flows, with optional external relay integration when configured. Because standard SMTP email is not end-to-end encrypted, Burner Mail is explicitly badged as "Not E2EE (Plaintext)".',
  },
  {
    q: 'What is the maximum lifetime of any server-stored item on w8n?',
    a: 'Every server-backed item has a maximum Time-To-Live (TTL) of 96 hours (or immediate deletion on read when burn-after-read is enabled), enforced by a 60-second background reaper.',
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
    <div className="space-y-20 pb-12">
      {/* =====================================================================
          SECTION 1: HERO & DIRECT UTILITY LAUNCHER
      ===================================================================== */}
      <section className="pt-2 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Value Proposition & Primary Actions */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#E54858]/15 border border-[#E54858]/30 text-[#E54858] text-xs font-mono font-semibold uppercase tracking-wider">
              <ShieldCheck size={13} />
              <span>w8n • Ephemeral & Local Web Utilities</span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight leading-[1.08] text-w8n-fg">
                Practical Privacy Tools.
                <span className="block text-[#E54858]">Clear Boundaries.</span>
              </h1>
              <p className="font-display font-semibold text-base sm:text-lg text-w8n-fg/90 pt-1">
                Encrypt in your browser, transfer across devices, or run utilities locally.
              </p>
            </div>

            <p className="text-sm sm:text-base text-w8n-secondary leading-relaxed max-w-xl">
              From client-side AES-256-GCM encrypted notes and 6-digit file transfers to passphrase-encrypted chat rooms and local browser utilities —{' '}
              <strong className="text-w8n-fg font-semibold">w8n</strong> (watermelon), operated by{' '}
              <strong className="text-w8n-fg font-semibold">Phireox Technologies Pvt Ltd</strong>, provides transparent ephemeral tools with factual security disclosures.
            </p>

            {/* Quick Tool Links */}
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/notes"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-w8n-surface border border-w8n-border hover:border-[#E54858] text-xs font-semibold text-w8n-fg transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span>Ghost Note</span>
                <span className="text-[11px] font-mono text-[#10B981]">AES-256-GCM</span>
              </Link>
              <Link
                to="/files"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-w8n-surface border border-w8n-border hover:border-[#E54858] text-xs font-semibold text-w8n-fg transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-[#E54858]" />
                <span>Warp Share</span>
                <span className="text-[11px] font-mono text-[#E54858]">6-Digit Code</span>
              </Link>
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-w8n-surface border border-w8n-border hover:border-[#E54858] text-xs font-semibold text-w8n-fg transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span>Secret Chat</span>
                <span className="text-[11px] font-mono text-w8n-muted">PBKDF2</span>
              </Link>
              <Link
                to="/convert"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-w8n-surface border border-w8n-border hover:border-[#E54858] text-xs font-semibold text-w8n-fg transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Converter</span>
                <span className="text-[11px] font-mono text-w8n-muted">Local RAM</span>
              </Link>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/app"
                className="h-11 px-5 rounded-xl bg-[#E54858] hover:bg-[#D43848] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Open Tools Hub</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/notes"
                className="h-11 px-5 rounded-xl bg-w8n-surface hover:bg-w8n-elevated border border-w8n-borderStrong text-w8n-fg text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>New Ghost Note</span>
                <ArrowUpRight size={15} className="text-[#E54858]" />
              </Link>
              <a
                href="#services"
                className="h-11 px-4 rounded-xl bg-w8n-elevated hover:bg-w8n-surface border border-w8n-border text-w8n-secondary hover:text-w8n-fg text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Browse All Tools</span>
              </a>
            </div>

            {/* Factual Guarantees Strip */}
            <div className="pt-3 border-t border-w8n-border flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-w8n-secondary">
              <div className="inline-flex items-center gap-1.5">
                <Lock size={13} className="text-[#E54858]" />
                <span>URL #fragment Key Isolation</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-[#10B981]" />
                <span>Explicit Per-Tool Security Badges</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <Flame size={13} className="text-[#E54858]" />
                <span>≤ 96h Expiration Reaper</span>
              </div>
            </div>
          </div>

          {/* Right Column: Direct Quick-Action Workspace Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-w8n-surface border border-w8n-border p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-w8n-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider text-w8n-fg">
                    Quick Utility Actions
                  </span>
                </div>
                <Link
                  to="/security"
                  className="text-xs font-mono text-[#E54858] hover:underline"
                >
                  Encryption Matrix →
                </Link>
              </div>

              {/* Quick 6-Digit Warp Code Receiver */}
              <form
                onSubmit={handleQuickReceive}
                className="rounded-xl bg-w8n-canvas border border-w8n-border p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="quick-warp-code"
                    className="text-xs font-bold text-w8n-fg flex items-center gap-1.5"
                  >
                    <Share2 size={14} className="text-[#E54858]" />
                    <span>Receive Warp File by 6-Digit Code</span>
                  </label>
                  <span className="text-[10px] font-mono text-[#10B981]">
                    SHA-256 Digest Check
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    id="quick-warp-code"
                    type="text"
                    maxLength={12}
                    value={quickCode}
                    onChange={(e) => setQuickCode(e.target.value)}
                    placeholder="Enter 6-digit pickup code..."
                    className="flex-1 h-10 px-3 rounded-lg bg-w8n-surface border border-w8n-border focus:border-[#E54858] text-xs font-mono text-w8n-fg placeholder:text-w8n-muted focus:outline-none tabular-nums"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg bg-[#E54858] hover:bg-[#D43848] text-white text-xs font-semibold transition-colors"
                  >
                    Receive
                  </button>
                </div>
              </form>

              {/* Quick Ghost Note Draft */}
              <form
                onSubmit={handleQuickGhostDraft}
                className="rounded-xl bg-w8n-canvas border border-w8n-border p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="quick-ghost-input"
                    className="text-xs font-bold text-w8n-fg flex items-center gap-1.5"
                  >
                    <Lock size={14} className="text-[#E54858]" />
                    <span>Stage a Burn-After-Read Ghost Note</span>
                  </label>
                  <span className="text-[10px] font-mono text-w8n-muted">
                    Client-Side AES-256-GCM
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    id="quick-ghost-input"
                    type="text"
                    value={instantNote}
                    onChange={(e) => setInstantNote(e.target.value)}
                    placeholder="Type or paste text to encrypt in browser..."
                    className="flex-1 h-10 px-3 rounded-lg bg-w8n-surface border border-w8n-border focus:border-[#E54858] text-xs text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg bg-w8n-elevated hover:bg-[#E54858] hover:text-white border border-w8n-borderStrong text-w8n-fg text-xs font-semibold transition-colors shrink-0"
                  >
                    Continue
                  </button>
                </div>
              </form>

              {/* 2x2 Core Tool Shortcuts */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <Link
                  to="/notes"
                  className="rounded-xl bg-w8n-canvas hover:border-[#E54858] border border-w8n-border p-3 transition-colors group"
                >
                  <Lock size={15} className="text-[#E54858] mb-1.5" />
                  <div className="font-display font-bold text-xs text-w8n-fg group-hover:text-[#E54858]">
                    Ghost Note
                  </div>
                  <div className="text-[10px] text-w8n-secondary">
                    #fragment key
                  </div>
                </Link>

                <Link
                  to="/files"
                  className="rounded-xl bg-w8n-canvas hover:border-[#E54858] border border-w8n-border p-3 transition-colors group"
                >
                  <Share2 size={15} className="text-[#10B981] mb-1.5" />
                  <div className="font-display font-bold text-xs text-w8n-fg group-hover:text-[#10B981]">
                    Warp Share
                  </div>
                  <div className="text-[10px] text-w8n-secondary">
                    6-digit pickup
                  </div>
                </Link>

                <Link
                  to="/paste"
                  className="rounded-xl bg-w8n-canvas hover:border-[#E54858] border border-w8n-border p-3 transition-colors group"
                >
                  <FileCode size={15} className="text-[#E54858] mb-1.5" />
                  <div className="font-display font-bold text-xs text-w8n-fg group-hover:text-[#E54858]">
                    Text Drop
                  </div>
                  <div className="text-[10px] text-w8n-secondary">
                    Encrypted paste
                  </div>
                </Link>

                <Link
                  to="/chat"
                  className="rounded-xl bg-w8n-canvas hover:border-[#E54858] border border-w8n-border p-3 transition-colors group"
                >
                  <MessageSquare size={15} className="text-amber-400 mb-1.5" />
                  <div className="font-display font-bold text-xs text-w8n-fg group-hover:text-amber-400">
                    Secret Chat
                  </div>
                  <div className="text-[10px] text-w8n-secondary">
                    PBKDF2 rooms
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: UTILITIES DISCOVERY GRID (#services)
      ===================================================================== */}
      <section id="services" className="scroll-mt-24 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#E54858]">
              Complete Utility Suite
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-w8n-fg mt-1">
              Every Tool & Its Exact Security Mode
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-w8n-secondary max-w-md">
            Filter by category or search below. Every utility clearly states what runs in your browser and what touches the server.
          </p>
        </div>

        {/* Category Filter & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-w8n-surface border border-w8n-border rounded-xl p-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? 'bg-[#E54858] text-white'
                    : 'text-w8n-secondary hover:text-w8n-fg hover:bg-w8n-elevated'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-w8n-muted"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools..."
              aria-label="Filter utilities"
              className="w-full h-9 pl-8 pr-3 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#E54858] text-xs text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
            />
          </div>
        </div>

        {/* Auto-Scaling Tool Cards Across Mobile / Tablet / Laptop / Desktop / Ultrawide */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {filteredTools.map((tool) => (
            <div
              key={tool.path}
              className="w8n-card bg-w8n-surface border border-w8n-border hover:border-[#E54858]/60 rounded-xl p-5 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#E54858]/15 border border-[#E54858]/25 flex items-center justify-center text-[#E54858]">
                    <tool.icon size={19} />
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono font-semibold border ${
                      tool.badge.includes('Not E2EE')
                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                        : tool.isE2EE
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-w8n-elevated text-w8n-secondary border-w8n-border'
                    }`}
                  >
                    {tool.badge}
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-w8n-fg mb-1">
                  {tool.name}
                </h3>
                <div className="text-xs font-semibold text-[#E54858] mb-2">
                  {tool.tagline}
                </div>
                <p className="text-xs text-w8n-secondary leading-relaxed mb-4">
                  {tool.desc}
                </p>

                <div className="pt-3 border-t border-w8n-border space-y-1.5 mb-5">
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

              <Link
                to={tool.path}
                className="w-full h-10 rounded-xl bg-w8n-elevated hover:bg-[#E54858] text-w8n-fg hover:text-white border border-w8n-borderStrong hover:border-[#E54858] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Open {tool.name}</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: 4-STEP CLIENT-SIDE ENCRYPTION PIPELINE (#workflow)
      ===================================================================== */}
      <section id="workflow" className="scroll-mt-24 space-y-8">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#E54858]">
            Cryptographic Data Flow
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-w8n-fg">
            How Browser-Encrypted Tools Process Data
          </h2>
          <p className="text-xs sm:text-sm text-w8n-secondary">
            Step-by-step lifecycle for Ghost Note, encrypted Warp Share, and encrypted Text Drop payloads.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-3">
            {WORKFLOW_STEPS.map((step) => {
              const isSelected = step.id === activeStep.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStepId(step.id)}
                  className={`text-left rounded-xl p-4 border transition-colors ${
                    isSelected
                      ? 'bg-w8n-surface border-[#E54858]'
                      : 'bg-w8n-surface/60 border-w8n-border hover:border-w8n-borderStrong'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#E54858] text-white'
                          : 'bg-w8n-elevated text-w8n-secondary'
                      }`}
                    >
                      {step.badge}
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[#E54858]">
                        {step.stepLabel}
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-w8n-fg">
                        {step.title}
                      </h3>
                      <p className="text-xs text-w8n-secondary leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6">
            <div className="h-full rounded-2xl bg-w8n-surface border border-w8n-border p-6 flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between border-b border-w8n-border pb-4">
                <div>
                  <span className="text-xs font-mono text-[#10B981]">
                    Step {activeStep.id} of 4 • Browser Pipeline Inspection
                  </span>
                  <h3 className="font-display font-bold text-lg text-w8n-fg mt-0.5">
                    {activeStep.deviceScreen.headerTitle}
                  </h3>
                  <p className="text-xs text-w8n-secondary">
                    {activeStep.deviceScreen.headerSub}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-w8n-elevated border border-w8n-border text-xs font-mono text-w8n-fg">
                  Stage 0{activeStep.id}
                </span>
              </div>

              <div className="rounded-xl bg-w8n-canvas border border-w8n-border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-w8n-secondary">
                    {activeStep.deviceScreen.metricLabel}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#10B981]">
                    {activeStep.deviceScreen.metricValue}
                  </span>
                </div>
                <div className="rounded-lg bg-w8n-surface border border-w8n-border p-3 font-mono text-xs text-w8n-fg overflow-x-auto">
                  {activeStep.deviceScreen.codeSnippet}
                </div>
                <div className="space-y-1.5 pt-1">
                  {activeStep.deviceScreen.bullets.map((b) => (
                    <div
                      key={b}
                      className="flex items-center gap-2 text-xs text-w8n-secondary"
                    >
                      <Check size={12} className="text-[#10B981] shrink-0" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-w8n-muted pt-2 border-t border-w8n-border">
                <span>{activeStep.deviceScreen.statusText}</span>
                <Link to="/more" className="text-[#E54858] hover:underline">
                  Run Live Self-Test →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: 4-STAGE WORKFLOW SUMMARY (#how-it-works)
      ===================================================================== */}
      <section id="how-it-works" className="scroll-mt-24 space-y-6">
        <div>
          <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#E54858]">
            Workflow Summary
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-w8n-fg mt-1">
            Four Steps From Creation to Expiration
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HOW_IT_WORKS_STAGES.map((item) => (
            <div
              key={item.num}
              className="rounded-xl bg-w8n-surface border border-w8n-border p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-w8n-elevated border border-w8n-border text-[11px] font-mono text-w8n-secondary">
                  {item.stage}
                </span>
                <div className="w-8 h-8 rounded-lg bg-[#E54858]/15 text-[#E54858] flex items-center justify-center">
                  <item.icon size={16} />
                </div>
              </div>
              <h3 className="font-display font-bold text-base text-w8n-fg">
                {item.title}
              </h3>
              <p className="text-xs text-w8n-secondary leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: ARCHITECTURE COMPARISON TABLE (#why-w8n)
      ===================================================================== */}
      <section id="why-w8n" className="scroll-mt-24 space-y-6">
        <div>
          <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#E54858]">
            Architectural Comparison
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-w8n-fg mt-1">
            How w8n Differs From Conventional Utility Sites
          </h2>
        </div>

        <div className="rounded-2xl bg-w8n-surface border border-w8n-border overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 bg-w8n-elevated border-b border-w8n-border px-5 py-3.5 text-xs font-mono font-semibold text-w8n-secondary">
            <div className="md:col-span-4">Design Dimension</div>
            <div className="md:col-span-4">Conventional Utility Sites</div>
            <div className="md:col-span-4 text-w8n-fg">w8n Architecture</div>
          </div>

          <div className="divide-y divide-w8n-border">
            {COMPARISON_ROWS.map((row) => (
              <div
                key={row.dimension}
                className="grid grid-cols-1 md:grid-cols-12 px-5 py-3.5 gap-2 md:gap-4 items-center text-xs"
              >
                <div className="md:col-span-4 font-semibold text-w8n-fg">
                  {row.dimension}
                </div>
                <div className="md:col-span-4 text-w8n-secondary">
                  {row.legacy}
                </div>
                <div className="md:col-span-4 text-w8n-fg font-medium flex items-center gap-2">
                  <Check size={13} className="text-[#10B981] shrink-0" />
                  <span>{row.w8n}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: TECHNICAL CAPABILITIES (#ecosystem)
      ===================================================================== */}
      <section id="ecosystem" className="scroll-mt-24 space-y-6">
        <div>
          <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#E54858]">
            Core Engineering Controls
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-w8n-fg mt-1">
            Built for Verifiable Privacy & Low Resource Overhead
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ECOSYSTEM_CARDS.map((card) => (
            <div
              key={card.title}
              className="rounded-xl bg-w8n-surface border border-w8n-border p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#E54858]/15 border border-[#E54858]/25 flex items-center justify-center text-[#E54858]">
                  <card.icon size={19} />
                </div>
                <h3 className="font-display font-bold text-base text-w8n-fg">
                  {card.title}
                </h3>
                <p className="text-xs text-w8n-secondary leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <div className="pt-3 border-t border-w8n-border text-[11px] font-mono text-[#10B981]">
                {card.capability}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 7: FAQ (#faq)
      ===================================================================== */}
      <section id="faq" className="scroll-mt-24 max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#E54858]">
            Frequently Asked Questions
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-w8n-fg">
            Encryption, Retention & Data Flows
          </h2>
        </div>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-xl bg-w8n-surface border border-w8n-border overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                >
                  <span className="font-display font-bold text-sm text-w8n-fg">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`text-w8n-secondary shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#E54858]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-w8n-secondary leading-relaxed border-t border-w8n-border pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

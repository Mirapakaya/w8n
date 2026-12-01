import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Lock,
  Share2,
  ShieldCheck,
  Search,
  KeyRound,
  Terminal,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { W8N_TOOLS } from '../App';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [quickCode, setQuickCode] = useState('');
  const [instantNote, setInstantNote] = useState('');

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
      tool.badge.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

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
    <div className="space-y-8">
      {/* Split Command Hero (Blintzy-translated high-contrast precision) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono text-w8n-secondary mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-[#F43F5E] font-semibold">w8n · watermelon</span>
              <span>·</span>
              <span className="text-[#10B981]">WebCrypto AES-256-GCM</span>
              <span>·</span>
              <span>Zero Covert Telemetry</span>
              <span>·</span>
              <span className="tabular-nums">96h Max TTL</span>
            </div>

            <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-w8n-fg leading-[1.12] mb-4">
              Zero-knowledge utilities and ephemeral collaboration.
            </h1>

            <p className="text-sm sm:text-base text-w8n-secondary leading-relaxed max-w-2xl mb-6">
              Encrypt burn-after-read notes where the 256-bit key never leaves your URL{' '}
              <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-w8n-elevated text-w8n-fg">
                #fragment
              </code>
              , transfer files with SHA-256 integrity checks, spin up passphrase-encrypted rooms, or convert media locally in browser memory.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/notes"
              className="h-10 px-5 rounded-lg bg-[#F43F5E] hover:bg-[#FB7185] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
            >
              <Lock size={15} />
              <span>Create Ghost Note</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/files"
              className="h-10 px-4 rounded-lg bg-w8n-elevated border border-w8n-borderStrong hover:border-[#F43F5E]/50 text-w8n-fg text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <Share2 size={15} className="text-[#F43F5E]" />
              <span>Warp Share File</span>
            </Link>
            <Link
              to="/more"
              className="h-10 px-3.5 rounded-lg text-w8n-secondary hover:text-w8n-fg hover:bg-w8n-elevated text-xs font-mono inline-flex items-center gap-1.5 transition-colors"
            >
              <ShieldCheck size={15} className="text-[#10B981]" />
              <span>Verify Privacy Posture</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Interactive Quick-Launch & Warp Code Receiver */}
        <div className="lg:col-span-5 bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-w8n-secondary flex items-center gap-1.5">
                <Terminal size={13} className="text-[#F43F5E]" />
                Quick Dispatch Console
              </span>
              <span className="text-[11px] font-mono text-[#10B981]">
                Client-first execution
              </span>
            </div>

            {/* Instant Receive by Warp Code */}
            <form onSubmit={handleQuickReceive} className="mb-4">
              <label
                htmlFor="quick-warp-code"
                className="block text-xs font-medium text-w8n-secondary mb-1.5"
              >
                Receive Warp Share by 6-digit code
              </label>
              <div className="flex gap-2">
                <input
                  id="quick-warp-code"
                  type="text"
                  maxLength={12}
                  value={quickCode}
                  onChange={(e) => setQuickCode(e.target.value)}
                  placeholder="Enter 6-digit code (e.g. 482910)"
                  className="flex-1 h-9 px-3 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] text-xs font-mono text-w8n-fg placeholder:text-w8n-muted focus:outline-none tabular-nums"
                />
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-lg bg-w8n-elevated border border-w8n-borderStrong hover:border-[#F43F5E] text-xs font-medium text-w8n-fg transition-colors"
                >
                  Fetch
                </button>
              </div>
            </form>

            {/* Instant Ghost Note Staging */}
            <form onSubmit={handleQuickGhostDraft}>
              <label
                htmlFor="quick-ghost-input"
                className="block text-xs font-medium text-w8n-secondary mb-1.5"
              >
                Stage zero-knowledge Ghost Note
              </label>
              <div className="flex gap-2">
                <input
                  id="quick-ghost-input"
                  type="text"
                  value={instantNote}
                  onChange={(e) => setInstantNote(e.target.value)}
                  placeholder="Paste secret credential or API key to encrypt..."
                  className="flex-1 h-9 px-3 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] text-xs text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-lg bg-[#F43F5E] hover:bg-[#FB7185] text-white text-xs font-semibold transition-colors shrink-0"
                >
                  Encrypt
                </button>
              </div>
            </form>
          </div>

          <div className="pt-3 border-t border-w8n-border grid grid-cols-3 gap-2 text-left">
            <div>
              <div className="text-[11px] font-mono text-w8n-muted">Key Scope</div>
              <div className="text-xs font-mono font-semibold text-w8n-fg">
                URL #fragment
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-w8n-muted">Tracking</div>
              <div className="text-xs font-mono font-semibold text-[#10B981]">
                0 Fingerprints
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-w8n-muted">Auto-Reaper</div>
              <div className="text-xs font-mono font-semibold text-w8n-fg tabular-nums">
                &le; 96 Hours
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar & Search */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-w8n-border pb-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? 'bg-[#F43F5E] text-white'
                    : 'bg-w8n-surface text-w8n-secondary hover:text-w8n-fg border border-w8n-border'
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
              placeholder="Filter 16 utilities..."
              aria-label="Filter utilities"
              className="w-full h-9 pl-8 pr-3 rounded-lg bg-w8n-surface border border-w8n-border focus:border-[#F43F5E] text-xs text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
            />
          </div>
        </div>

        {/* 16-Tool Precision Grid (Max 3 data points per card: Title+Icon, 1-line Description, Execution Scope metadata) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTools.map((tool) => (
            <Link
              key={tool.path}
              to={tool.path}
              className="group bg-w8n-surface border border-w8n-border hover:border-[#F43F5E]/50 rounded-xl p-5 flex flex-col justify-between transition-all hover:bg-w8n-elevated/40"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-w8n-elevated border border-w8n-border flex items-center justify-center text-[#F43F5E] group-hover:bg-[#F43F5E] group-hover:text-white transition-colors">
                      <tool.icon size={16} />
                    </div>
                    <h2 className="font-display font-bold text-sm text-w8n-fg group-hover:text-[#F43F5E] transition-colors">
                      {tool.name}
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-w8n-muted">
                    {tool.badge}
                  </span>
                </div>
                <p className="text-xs text-w8n-secondary leading-relaxed">
                  {tool.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-w8n-border flex items-center justify-between text-[11px] font-mono text-w8n-muted">
                <span>{tool.category}</span>
                <span className="text-w8n-fg group-hover:text-[#F43F5E] inline-flex items-center gap-1 transition-colors">
                  Open <ArrowRight size={11} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Honest Cryptographic & Privacy Architecture Footer Panel */}
      <section className="bg-w8n-surface border border-w8n-border rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[#10B981] flex items-center gap-1.5">
            <CheckCircle2 size={14} />
            <span>Verifiable Security & Data Minimization Guarantee</span>
          </div>
          <p className="text-xs text-w8n-secondary max-w-3xl leading-relaxed">
            Unlike legacy utilities that proxy user data to unencrypted chat channels or harvest canvas/audio/battery fingerprints,{' '}
            <strong className="text-w8n-fg font-semibold">w8n</strong> enforces strict URL{' '}
            <code className="font-mono">#fragment</code> key isolation, SSRF private-network blocking, and automatic 96-hour storage reaping.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/passwords"
            className="h-8 px-3 rounded-lg bg-w8n-elevated border border-w8n-borderStrong hover:border-[#F43F5E] text-xs font-medium text-w8n-fg inline-flex items-center gap-1.5 transition-colors"
          >
            <KeyRound size={13} className="text-[#F43F5E]" />
            <span>CSPRNG Key Gen</span>
          </Link>
          <Link
            to="/convert"
            className="h-8 px-3 rounded-lg bg-w8n-elevated border border-w8n-borderStrong hover:border-[#F43F5E] text-xs font-medium text-w8n-fg inline-flex items-center gap-1.5 transition-colors"
          >
            <Sparkles size={13} className="text-[#10B981]" />
            <span>Local Converter</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;

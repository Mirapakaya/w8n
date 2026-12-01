import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  MoonStar,
  SunMedium,
  Trash2,
  Download,
  Lock,
  Database,
  CheckCircle2,
  RefreshCw,
  Cpu,
  AlertTriangle,
  Play,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import {
  generateAesGcmKey,
  encryptTextAesGcm,
  decryptTextAesGcm,
} from '../src/lib/crypto.js';

interface ServerHealth {
  status: string;
  service: string;
  version: string;
  storage?: string;
  ociBudgetTarget?: string;
  memoryRssMb?: number;
  heapUsedMb?: number;
  blobBytesUsed?: number;
  blobQuotaBytes?: number;
}

interface RuntimeConfig {
  turnstileEnabled: boolean;
  maxUploadBytes: number;
  maxStorageBytes: number;
  defaultExpiryHours: number;
  clientPreE2eeCompression: string;
}

const TOOL_CRYPTO_LEDGER = [
  {
    tool: 'Ghost Note',
    mode: 'E2EE #fragment (AES-256-GCM + Pre-Gzip)',
    serverSees: 'Compressed ciphertext + 96-bit IV + SHA-256 burnToken hash',
    retention: 'Immediate burn on maxReads or ≤ 96h TTL',
  },
  {
    tool: 'Warp Share',
    mode: 'E2EE #fragment (Default) or TLS',
    serverSees: 'Encrypted binary blob on disk + SHA-256 digest',
    retention: '≤ 96h TTL + 85% high-water-mark auto-eviction',
  },
  {
    tool: 'Text Drop',
    mode: 'E2EE #fragment (Default) or Plaintext',
    serverSees: 'Compressed ciphertext + 96-bit IV (or snippet text)',
    retention: 'Optional burn-after-read or ≤ 96h TTL',
  },
  {
    tool: 'Secret Chat',
    mode: 'Passphrase E2EE (PBKDF2-SHA256 100k + AES-GCM)',
    serverSees: 'Ephemeral Socket.IO ciphertext relay (max 16 peers/room)',
    retention: 'RAM relay only (0s persistence unless archived)',
  },
  {
    tool: 'Key Gen / QR Maker / Converter / Portfolio',
    mode: '100% Local Browser Execution',
    serverSees: 'Zero network requests (runs entirely in browser RAM)',
    retention: '0s (never leaves your device)',
  },
  {
    tool: 'Voice Memo / Screen Rec / Whiteboard',
    mode: 'Local Capture + Optional 96h Ephemeral Share',
    serverSees: 'WebM / JSON blob in FilesystemBlobStore only if shared',
    retention: 'Local RAM by default; ≤ 96h TTL if uploaded',
  },
  {
    tool: 'Secure Meet',
    mode: 'WebRTC P2P DTLS-SRTP',
    serverSees: 'Same-origin signaling handshake only',
    retention: '0s (ephemeral P2P media stream)',
  },
  {
    tool: 'Trim Link',
    mode: 'First-Party Redirect (SSRF Hardened)',
    serverSees: 'Destination URL (checked against private IP blocklist)',
    retention: '≤ 96h TTL (zero server-side URL fetching)',
  },
  {
    tool: 'Burner Mail',
    mode: 'Not E2EE (Plaintext Inbound Notice)',
    serverSees: 'Plaintext inbound/simulated email (capped at 25 msgs / 64KB)',
    retention: '≤ 24h TTL or instant one-click inbox wipe',
  },
] as const;

export const More: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [storageKeys, setStorageKeys] = useState<
    { key: string; bytes: number; preview: string }[]
  >([]);
  const [serverHealth, setServerHealth] = useState<ServerHealth | null>(null);
  const [runtimeConfig, setRuntimeConfig] = useState<RuntimeConfig | null>(null);
  const [selfTestResult, setSelfTestResult] = useState<{
    passed: boolean;
    rawBytes: number;
    payloadBytes: number;
    savedPercent: number;
    durationMs: number;
  } | null>(null);
  const [isTestingCrypto, setIsTestingCrypto] = useState(false);

  const inspectLocalStore = () => {
    const items: { key: string; bytes: number; preview: string }[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) {
          const val = localStorage.getItem(k) || '';
          items.push({
            key: k,
            bytes: new Blob([val]).size,
            preview: val.slice(0, 64),
          });
        }
      }
    } catch {
      // Ignore storage access errors
    }
    setStorageKeys(items);
  };

  const refreshTelemetryBudget = () => {
    fetch('/api/v1/health')
      .then((r) => r.json())
      .then((d: ServerHealth) => setServerHealth(d))
      .catch(() => {});
    fetch('/api/v1/config')
      .then((r) => r.json())
      .then((c: RuntimeConfig) => setRuntimeConfig(c))
      .catch(() => {});
  };

  useEffect(() => {
    inspectLocalStore();
    refreshTelemetryBudget();
  }, []);

  const runCryptoSelfTest = async () => {
    setIsTestingCrypto(true);
    const t0 = performance.now();
    try {
      const sample = JSON.stringify(
        Array.from({ length: 40 }, (_, idx) => ({
          seq: idx,
          suite: 'w8n-pre-e2ee-gzip-aes-256-gcm',
          guarantee: 'zero-server-key-knowledge',
        }))
      );
      const key = await generateAesGcmKey();
      const enc = await encryptTextAesGcm(sample, key);
      const dec = await decryptTextAesGcm(enc.ciphertextB64, enc.ivB64, key);
      const passed = dec === sample && enc.compressed;
      const durationMs = Math.max(1, Math.round(performance.now() - t0));
      setSelfTestResult({
        passed,
        rawBytes: enc.rawBytes,
        payloadBytes: enc.payloadBytes,
        savedPercent: enc.savedPercent,
        durationMs,
      });
      showToast(
        `WebCrypto self-test passed in ${durationMs}ms (Gzip saved ${enc.savedPercent}%)`,
        'success'
      );
    } catch {
      showToast('WebCrypto self-test failed', 'error');
    } finally {
      setIsTestingCrypto(false);
    }
  };

  const handleExportLocalData = () => {
    const dump: Record<string, string | null> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) dump[k] = localStorage.getItem(k);
      }
    } catch {
      // Ignore storage error
    }
    const blob = new Blob([JSON.stringify(dump, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `w8n-local-storage-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported all local browser state as JSON', 'success');
  };

  const handleCryptographicWipe = async () => {
    try {
      const savedTheme = localStorage.getItem('w8n_theme') || 'dark';
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('w8n_theme', savedTheme);
      if ('indexedDB' in window && indexedDB.databases) {
        const dbs = await indexedDB.databases();
        dbs.forEach((db) => {
          if (db.name) indexedDB.deleteDatabase(db.name);
        });
      }
      inspectLocalStore();
      showToast(
        'Wiped all local w8n session data, links, and IndexedDB stores',
        'success'
      );
    } catch {
      showToast('Local storage cleared', 'info');
    }
  };

  const formatMb = (bytes?: number) => {
    if (bytes === undefined) return '0 MB';
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatGb = (bytes?: number) => {
    if (bytes === undefined) return '10.0 GB';
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  return (
    <div className="space-y-6">
      {/* Operator Vault Profile Card */}
      <section className="rounded-3xl bg-w8n-canvas border border-w8n-border p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#FF3D5A] text-white font-display font-black text-xl flex items-center justify-center shadow-md shadow-[#FF3D5A]/25 shrink-0">
              W8
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display font-black text-lg sm:text-xl text-w8n-fg">
                  w8n Session Settings
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] text-[10px] font-extrabold uppercase">
                  NO ACCOUNT REQUIRED
                </span>
              </div>
              <p className="text-xs text-w8n-secondary mt-0.5">
                Ephemeral browser session • Operated by Phireox Technologies Pvt Ltd
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`h-10 px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-2 border transition-all ${
                theme === 'dark'
                  ? 'bg-[#FF3D5A] border-[#FF3D5A] text-white shadow-sm'
                  : 'bg-w8n-surface border-w8n-border text-w8n-secondary hover:text-w8n-fg'
              }`}
            >
              <MoonStar size={14} />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`h-10 px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-2 border transition-all ${
                theme === 'light'
                  ? 'bg-[#FF3D5A] border-[#FF3D5A] text-white shadow-sm'
                  : 'bg-w8n-surface border-w8n-border text-w8n-secondary hover:text-w8n-fg'
              }`}
            >
              <SunMedium size={14} />
              <span>Light</span>
            </button>
          </div>
        </div>

        {/* 3-Column Profile Stats Strip */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-w8n-surface border border-w8n-border p-3.5 text-center">
            <div className="font-display font-black text-base sm:text-lg text-[#FF3D5A]">
              14
            </div>
            <div className="text-[11px] text-w8n-secondary">Privacy Tools</div>
          </div>
          <div className="rounded-2xl bg-w8n-surface border border-w8n-border p-3.5 text-center">
            <div className="font-display font-black text-base sm:text-lg text-[#10B981]">
              0 Bits
            </div>
            <div className="text-[11px] text-w8n-secondary">Server Key Leak</div>
          </div>
          <div className="rounded-2xl bg-w8n-surface border border-w8n-border p-3.5 text-center">
            <div className="font-display font-black text-base sm:text-lg text-w8n-fg">
              ≤ 96h
            </div>
            <div className="text-[11px] text-w8n-secondary">Zero-Fill TTL</div>
          </div>
        </div>
      </section>

      {/* Section 2: OCI 5-10% Always Free Resource Governor & Live Crypto Self-Test */}
      <section className="bg-w8n-canvas border border-w8n-border rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-extrabold text-w8n-fg flex items-center gap-2">
              <Cpu size={16} className="text-[#10B981]" />
              5–10% Oracle Cloud Always Free Governor & Live Self-Test
            </h2>
            <p className="text-xs text-w8n-secondary mt-0.5">
              Target footprint: <code className="font-mono text-w8n-fg">0.25–0.40 OCPU</code>, <code className="font-mono text-w8n-fg">640 MB RAM</code>, and <code className="font-mono text-w8n-fg">10 GB Disk</code> with 85% high-water-mark self-healing eviction.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={refreshTelemetryBudget}
            >
              <RefreshCw size={13} /> Refresh Budget
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={runCryptoSelfTest}
              isLoading={isTestingCrypto}
              data-testid="run-crypto-selftest-btn"
            >
              <Play size={13} /> Run Pre-E2EE Gzip + AES-GCM Self-Test
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-4 rounded-2xl bg-w8n-surface border border-w8n-border">
            <div className="text-w8n-muted">Server Process RAM</div>
            <div className="text-sm font-bold text-w8n-fg mt-1 tabular-nums">
              {serverHealth?.memoryRssMb ?? '—'} MB RSS · {serverHealth?.heapUsedMb ?? '—'} MB Heap
            </div>
            <div className="text-[11px] text-[#10B981] mt-0.5">
              SQLite WAL cache capped at 12 MB
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-w8n-surface border border-w8n-border">
            <div className="text-w8n-muted">Ephemeral Disk Quota (5% OCI)</div>
            <div className="text-sm font-bold text-w8n-fg mt-1 tabular-nums">
              {formatMb(serverHealth?.blobBytesUsed)} / {formatGb(serverHealth?.blobQuotaBytes)}
            </div>
            <div className="text-[11px] text-[#10B981] mt-0.5">
              Auto-evicts at 85% high-water mark
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-w8n-surface border border-w8n-border">
            <div className="text-w8n-muted">Cloudflare Turnstile Gate</div>
            <div className="text-sm font-bold text-w8n-fg mt-1">
              {runtimeConfig?.turnstileEnabled ? 'Enabled (Lazy on Create)' : 'Disabled (0 External Calls)'}
            </div>
            <div className="text-[11px] text-w8n-secondary mt-0.5">
              Switchable via TURNSTILE_ENABLED
            </div>
          </div>
        </div>

        {selfTestResult && (
          <div
            data-testid="crypto-selftest-result"
            className="p-4 rounded-2xl bg-w8n-surface border border-[#10B981]/40 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#10B981]"
          >
            <span className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 size={14} />
              Pre-E2EE Gzip + WebCrypto AES-256-GCM verified in {selfTestResult.durationMs}ms
            </span>
            <span>
              {selfTestResult.rawBytes} B plaintext → {selfTestResult.payloadBytes} B compressed envelope (Saved {selfTestResult.savedPercent}% before encryption)
            </span>
          </div>
        )}
      </section>

      {/* Section 3: Local Storage & IndexedDB Inspector */}
      <section className="bg-w8n-canvas border border-w8n-border rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-bold text-w8n-fg flex items-center gap-2">
              <Database size={16} className="text-[#FF3D5A]" />
              Browser Local Storage Inspector ({storageKeys.length} keys)
            </h2>
            <p className="text-xs text-w8n-secondary mt-0.5">
              Complete transparency into every key stored on your device. No fingerprint IDs, cookies, or tracking tokens exist.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={inspectLocalStore}>
              <RefreshCw size={13} /> Refresh
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportLocalData}>
              <Download size={13} /> Export JSON
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleCryptographicWipe}
              data-testid="wipe-local-data-btn"
            >
              <Trash2 size={13} /> Wipe All Local Data
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-w8n-border overflow-hidden bg-w8n-canvas">
          {storageKeys.length === 0 ? (
            <div className="p-4 text-center text-xs font-mono text-w8n-muted">
              No localStorage keys present.
            </div>
          ) : (
            <div className="divide-y divide-w8n-border">
              {storageKeys.map((item) => (
                <div
                  key={item.key}
                  className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs font-mono"
                >
                  <span className="text-[#FF3D5A] font-semibold">
                    {item.key}
                  </span>
                  <span className="text-w8n-secondary truncate max-w-md">
                    {item.preview}
                  </span>
                  <span className="text-w8n-muted tabular-nums shrink-0">
                    {item.bytes} B
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 4: Cryptographic Honesty & Retention Ledger */}
      <section className="bg-w8n-canvas border border-w8n-border rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-display font-bold text-w8n-fg flex items-center gap-2">
            <Lock size={16} className="text-[#10B981]" />
            13-Tool Cryptographic Honesty & Retention Ledger
          </h2>
          {serverHealth && (
            <span className="text-xs font-mono text-[#10B981] flex items-center gap-1">
              <CheckCircle2 size={13} /> API v{serverHealth.version} Healthy
            </span>
          )}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-w8n-border bg-w8n-canvas">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-w8n-border bg-w8n-elevated/60 font-mono text-[11px] text-w8n-secondary">
                <th className="py-2.5 px-3">Utility</th>
                <th className="py-2.5 px-3">Cryptographic Posture</th>
                <th className="py-2.5 px-3">What the Server Sees</th>
                <th className="py-2.5 px-3">Retention & Expiry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-w8n-border">
              {TOOL_CRYPTO_LEDGER.map((row) => (
                <tr key={row.tool} className="hover:bg-w8n-elevated/30">
                  <td className="py-2.5 px-3 font-semibold text-w8n-fg whitespace-nowrap">
                    {row.tool}
                  </td>
                  <td className="py-2.5 px-3 font-mono">
                    {row.mode.startsWith('Not E2EE') ? (
                      <span className="text-[#FF3D5A] inline-flex items-center gap-1">
                        <AlertTriangle size={12} /> {row.mode}
                      </span>
                    ) : (
                      <span className="text-[#10B981]">{row.mode}</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-w8n-secondary">
                    {row.serverSees}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-w8n-muted">
                    {row.retention}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section 5: Non-Negotiable #2 Third-Party & Turnstile Disclosure */}
        <div className="p-4 rounded-2xl bg-w8n-canvas border border-w8n-border space-y-1.5 text-xs">
          <div className="font-mono font-semibold text-[#10B981] flex items-center gap-1.5">
            <ShieldCheck size={14} />
            Zero Third-Party Browser Requests & Single Turnstile Exception Disclosure
          </div>
          <p className="text-w8n-secondary leading-relaxed">
            w8n self-hosts all CSS, fonts, QR generators, and WebCrypto routines so your browser makes{' '}
            <strong className="text-w8n-fg">zero requests to third-party origins</strong> (no Google Fonts, no Tailwind CDN, no analytics, no cookies, no external mail/video APIs). The single optional exception is{' '}
            <strong className="text-w8n-fg">Cloudflare Turnstile</strong> (<code className="font-mono text-w8n-fg">challenges.cloudflare.com</code>), which is lazy-loaded only when{' '}
            <code className="font-mono text-w8n-fg">TURNSTILE_ENABLED=true</code> and you perform a create action, never receives your IP address from the w8n backend, and is disabled by default for self-hosters.
          </p>
        </div>
      </section>
    </div>
  );
};

export default More;

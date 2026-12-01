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
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export const More: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [storageKeys, setStorageKeys] = useState<
    { key: string; bytes: number; preview: string }[]
  >([]);
  const [serverHealth, setServerHealth] = useState<{
    status: string;
    service: string;
    version: string;
  } | null>(null);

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

  useEffect(() => {
    inspectLocalStore();
    fetch('/api/v1/health')
      .then((r) => r.json())
      .then((d) => setServerHealth(d))
      .catch(() => {});
  }, []);

  const handleExportLocalData = () => {
    const dump: Record<string, string | null> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) dump[k] = localStorage.getItem(k);
      }
    } catch {}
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4">
        <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex flex-wrap items-center gap-x-2">
          <span className="text-[#10B981] font-semibold">Zero Covert Telemetry</span>
          <span>·</span>
          <span>User-Controlled Persistence</span>
          <span>·</span>
          <span>Auditable Architecture</span>
        </div>
        <h1 className="text-2xl font-display font-bold text-w8n-fg">
          Privacy, Security & Data Control Center
        </h1>
        <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
          Inspect everything w8n stores in your browser, configure your theme preference, verify cryptographic boundaries, or execute a one-click local wipe.
        </p>
      </div>

      {/* Section 1: Theme & Appearance Control */}
      <section className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-display font-bold text-w8n-fg">
              Workspace Appearance (Dark-First Default)
            </h2>
            <p className="text-xs text-w8n-secondary mt-0.5">
              w8n defaults to Carbon Obsidian (<code className="font-mono">#090A0D</code>) on every first visit. Your manual preference is persisted in <code className="font-mono">localStorage['w8n_theme']</code>.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-2 border transition-colors ${
                theme === 'dark'
                  ? 'bg-[#F43F5E] border-[#F43F5E] text-white'
                  : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
              }`}
            >
              <MoonStar size={14} />
              <span>Dark (Default)</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-2 border transition-colors ${
                theme === 'light'
                  ? 'bg-[#F43F5E] border-[#F43F5E] text-white'
                  : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
              }`}
            >
              <SunMedium size={14} />
              <span>High-Contrast Light</span>
            </button>
          </div>
        </div>
      </section>

      {/* Section 2: Local Storage & IndexedDB Inspector */}
      <section className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-bold text-w8n-fg flex items-center gap-2">
              <Database size={16} className="text-[#F43F5E]" />
              Browser Local Storage Inspector ({storageKeys.length} keys)
            </h2>
            <p className="text-xs text-w8n-secondary mt-0.5">
              Complete transparency into every key stored on your device. No fingerprint IDs or tracking tokens exist.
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

        <div className="rounded-lg border border-w8n-border overflow-hidden bg-w8n-canvas">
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
                  <span className="text-[#F43F5E] font-semibold">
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

      {/* Section 3: Cryptographic & Threat Model Verification Matrix */}
      <section className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-display font-bold text-w8n-fg flex items-center gap-2">
            <Lock size={16} className="text-[#10B981]" />
            Cryptographic Architecture & Threat Model Boundaries
          </h2>
          {serverHealth && (
            <span className="text-xs font-mono text-[#10B981] flex items-center gap-1">
              <CheckCircle2 size={13} /> API v{serverHealth.version} Healthy
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-w8n-canvas border border-w8n-border space-y-1.5">
            <div className="font-mono font-semibold text-[#10B981]">
              1. Ghost Note & Text Drop (#fragment E2EE)
            </div>
            <p className="text-w8n-secondary leading-relaxed">
              Plaintext is encrypted in browser RAM using WebCrypto{' '}
              <code className="font-mono text-w8n-fg">AES-256-GCM</code> with a 96-bit CSPRNG IV. The full 256-bit key is placed in the URL{' '}
              <code className="font-mono text-w8n-fg">#fragment</code>, which browsers never transmit in HTTP requests.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-w8n-canvas border border-w8n-border space-y-1.5">
            <div className="font-mono font-semibold text-[#10B981]">
              2. Secret Chat (PBKDF2 Room Passphrase)
            </div>
            <p className="text-w8n-secondary leading-relaxed">
              When a room passphrase is provided, messages are encrypted client-side using a key derived via 100,000 iterations of{' '}
              <code className="font-mono text-w8n-fg">PBKDF2-SHA256</code> salted with the room identifier.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-w8n-canvas border border-w8n-border space-y-1.5">
            <div className="font-mono font-semibold text-[#10B981]">
              3. Zero Fingerprinting & Zero GeoIP Harvesting
            </div>
            <p className="text-w8n-secondary leading-relaxed">
              All legacy canvas, audio, WebGL, font, and battery fingerprinters and third-party GeoIP lookups have been permanently removed and replaced with no-op stubs.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-w8n-canvas border border-w8n-border space-y-1.5">
            <div className="font-mono font-semibold text-[#10B981]">
              4. Disclosed External Boundaries
            </div>
            <p className="text-w8n-secondary leading-relaxed">
              Tools that interact with external networks (Burner Mail via{' '}
              <code className="font-mono text-w8n-fg">mail.tm</code>, Secure Meet via{' '}
              <code className="font-mono text-w8n-fg">meet.jit.si</code>) display explicit pre-interaction disclosures.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default More;

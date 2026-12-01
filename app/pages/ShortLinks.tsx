import React, { useState, useEffect } from 'react';
import {
  Link2,
  Copy,
  Check,
  RefreshCw,
  Trash2,
  ExternalLink,
  ShieldCheck,
  BarChart3,
} from 'lucide-react';
import QRCode from 'qrcode';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

interface ShortLinkRecord {
  slug: string;
  targetUrl: string;
  shortUrl: string;
  clicks: number;
  createdAt: number;
  qrDataUrl?: string;
}

const STORAGE_KEY = 'w8n_trim_links';

export const ShortLinks: React.FC = () => {
  const { showToast } = useToast();
  const [urlInput, setUrlInput] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [links, setLinks] = useState<ShortLinkRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
    } catch {
      // Ignore quota errors
    }
  }, [links]);

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = urlInput.trim();
    if (!target) {
      showToast('Enter a destination URL (https://...)', 'warning');
      return;
    }
    setIsCreating(true);
    try {
      const res = await fetch('/api/v1/link/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: target,
          customSlug: customSlug.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to shorten URL');
      }

      const firstPartyUrl = `${window.location.origin}/l/${data.slug}`;
      const qrDataUrl = await QRCode.toDataURL(firstPartyUrl, {
        width: 140,
        margin: 1,
        color: { dark: '#F3F5F8', light: '#12151C' },
      });

      const nextRecord: ShortLinkRecord = {
        slug: data.slug,
        targetUrl: data.targetUrl || target,
        shortUrl: firstPartyUrl,
        clicks: data.clicks || 0,
        createdAt: Date.now(),
        qrDataUrl,
      };

      setLinks((prev) => [
        nextRecord,
        ...prev.filter((item) => item.slug !== nextRecord.slug),
      ]);
      setUrlInput('');
      setCustomSlug('');
      showToast(`Created short link /l/${data.slug}`, 'success');
    } catch (err: any) {
      showToast(err?.message || 'URL rejected by SSRF policy', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const refreshStats = async (slug: string) => {
    try {
      const res = await fetch(`/api/v1/link/stats/${encodeURIComponent(slug)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Not found');
      setLinks((prev) =>
        prev.map((item) =>
          item.slug === slug ? { ...item, clicks: data.clicks ?? item.clicks } : item
        )
      );
      showToast(`Updated click count for /l/${slug}`, 'info');
    } catch (err: any) {
      showToast(err?.message || 'Could not refresh stats', 'error');
    }
  };

  const removeLink = (slug: string) => {
    setLinks((prev) => prev.filter((item) => item.slug !== slug));
    showToast(`Removed /l/${slug} from local list`, 'info');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4">
        <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex flex-wrap items-center gap-x-2">
          <span className="text-[#10B981] font-semibold">SSRF & Private IP Hardened</span>
          <span>·</span>
          <span>First-Party /l/:slug Redirect</span>
          <span>·</span>
          <span className="tabular-nums">96h Max TTL</span>
        </div>
        <h1 className="text-2xl font-display font-bold text-w8n-fg">
          Trim Link
        </h1>
        <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
          Create clean first-party short links with aggregate click counters and local QR codes. Private network, loopback, and metadata IPs are strictly blocked.
        </p>
      </div>

      <form
        onSubmit={handleShorten}
        className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="trim-target-url"
              className="block text-xs font-medium text-w8n-secondary mb-1.5"
            >
              Destination URL (HTTPS / HTTP)
            </label>
            <input
              id="trim-target-url"
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/documentation/security-guide"
              className="w-full h-10 px-3.5 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] text-xs sm:text-sm text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="trim-custom-slug"
              className="block text-xs font-medium text-w8n-secondary mb-1.5"
            >
              Custom Slug (Optional)
            </label>
            <input
              id="trim-custom-slug"
              type="text"
              maxLength={32}
              value={customSlug}
              onChange={(e) => setCustomSlug(e.target.value)}
              placeholder="e.g. sec-guide"
              className="w-full h-10 px-3.5 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] font-mono text-xs sm:text-sm text-w8n-fg placeholder:text-w8n-muted focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-[11px] font-mono text-w8n-muted flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-[#10B981]" />
            No visitor IP logging · Aggregate counter only
          </span>
          <Button
            type="submit"
            variant="primary"
            isLoading={isCreating}
            data-testid="shorten-url-btn"
          >
            <Link2 size={15} />
            <span>Create Short Link</span>
          </Button>
        </div>
      </form>

      {/* Active Links Ledger */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-display font-bold text-w8n-fg">
            Your Active Trim Links ({links.length})
          </h2>
          {links.length > 0 && (
            <button
              onClick={() => setLinks([])}
              className="text-xs font-mono text-w8n-muted hover:text-[#F43F5E] transition-colors"
            >
              Clear local history
            </button>
          )}
        </div>

        {links.length === 0 ? (
          <div className="bg-w8n-surface border border-w8n-border rounded-xl p-8 text-center text-xs text-w8n-muted">
            No short links created in this session yet.
          </div>
        ) : (
          <div className="space-y-3">
            {links.map((item) => (
              <div
                key={item.slug}
                className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {item.qrDataUrl && (
                    <img
                      src={item.qrDataUrl}
                      alt={`QR for ${item.slug}`}
                      className="w-14 h-14 rounded-lg border border-w8n-border shrink-0 hidden sm:block"
                    />
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <a
                        href={item.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`short-link-${item.slug}`}
                        className="font-mono font-semibold text-sm text-[#F43F5E] hover:underline truncate inline-flex items-center gap-1"
                      >
                        {item.shortUrl}
                        <ExternalLink size={12} />
                      </a>
                    </div>
                    <div className="text-xs text-w8n-secondary truncate max-w-md">
                      Target: {item.targetUrl}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="px-2.5 py-1.5 rounded-lg bg-w8n-canvas border border-w8n-border text-xs font-mono text-w8n-fg inline-flex items-center gap-1.5 tabular-nums">
                    <BarChart3 size={13} className="text-[#10B981]" />
                    <span>{item.clicks} clicks</span>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => refreshStats(item.slug)}
                    title="Refresh click count"
                  >
                    <RefreshCw size={13} />
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(item.shortUrl);
                      setCopiedSlug(item.slug);
                      showToast('Short link copied', 'success');
                      setTimeout(() => setCopiedSlug(null), 1800);
                    }}
                  >
                    {copiedSlug === item.slug ? (
                      <Check size={13} />
                    ) : (
                      <Copy size={13} />
                    )}
                    <span>Copy</span>
                  </Button>

                  <button
                    onClick={() => removeLink(item.slug)}
                    className="p-2 rounded-lg text-w8n-muted hover:text-[#F43F5E] hover:bg-w8n-elevated transition-colors"
                    aria-label="Remove from list"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShortLinks;

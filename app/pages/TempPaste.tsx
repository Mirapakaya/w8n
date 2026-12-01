import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FileCode2,
  Copy,
  Check,
  Download,
  Lock,
  Flame,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import {
  generateAesGcmKey,
  encryptTextAesGcm,
  decryptTextAesGcm,
} from '../src/lib/crypto.js';

const LANGUAGES = [
  'plaintext',
  'typescript',
  'javascript',
  'python',
  'rust',
  'go',
  'sql',
  'json',
  'bash',
  'markdown',
  'html',
  'css',
];

export const TempPaste: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [language, setLanguage] = useState('typescript');
  const [burnAfterRead, setBurnAfterRead] = useState(false);
  const [enableE2ee, setEnableE2ee] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [compressionStats, setCompressionStats] = useState<{
    rawBytes: number;
    payloadBytes: number;
    compressed: boolean;
    savedPercent: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // View existing paste
  const [loadedPaste, setLoadedPaste] = useState<{
    id: string;
    title: string;
    content: string;
    language: string;
    burnAfterRead: boolean;
    encrypted: boolean;
  } | null>(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!id) {
      setLoadedPaste(null);
      setLoadError('');
      return;
    }
    (async () => {
      try {
        const res = await fetch(`/api/v1/drop/${encodeURIComponent(id)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Snippet not found');
        let finalContent = data.content || data.text || '';
        const hashKey = window.location.hash.replace(/^#/, '');
        if (data.encrypted && data.iv && hashKey) {
          finalContent = await decryptTextAesGcm(finalContent, data.iv, hashKey);
        }
        setLoadedPaste({
          id: data.id,
          title: data.title || 'Untitled Drop',
          content: finalContent,
          language: data.language || 'plaintext',
          burnAfterRead: Boolean(data.burnAfterRead),
          encrypted: Boolean(data.encrypted),
        });
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Snippet expired or already burned';
        setLoadError(msg);
      }
    })();
  }, [id]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      showToast('Paste or write content first', 'warning');
      return;
    }
    setIsSaving(true);
    try {
      let payloadContent = content;
      let iv = '';
      let key = '';
      let stats: {
        rawBytes: number;
        payloadBytes: number;
        compressed: boolean;
        savedPercent: number;
      } | null = null;

      if (enableE2ee) {
        key = await generateAesGcmKey();
        const enc = await encryptTextAesGcm(content, key);
        payloadContent = enc.ciphertextB64;
        iv = enc.ivB64;
        stats = {
          rawBytes: enc.rawBytes,
          payloadBytes: enc.payloadBytes,
          compressed: enc.compressed,
          savedPercent: enc.savedPercent,
        };
      }

      const res = await fetch('/api/v1/drop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || 'Untitled Snippet',
          content: payloadContent,
          language,
          burnAfterRead,
          encrypted: enableE2ee,
          iv: iv || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save snippet');

      const url = enableE2ee
        ? `${window.location.origin}/paste/${data.id}#${key}`
        : `${window.location.origin}/paste/${data.id}`;
      setShareUrl(url);
      setCompressionStats(stats);
      showToast(
        stats?.compressed
          ? `Text Drop published (Pre-E2EE Gzip saved ${stats.savedPercent}%)`
          : 'Text Drop published',
        'success'
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Failed to publish snippet';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const downloadRaw = (textToSave: string, name: string) => {
    const blob = new Blob([textToSave], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.replace(/[^a-z0-9-_]/gi, '_') || 'w8n-drop'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const lineCount = (loadedPaste ? loadedPaste.content : content)
    .split('\n')
    .length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex items-center gap-2">
            <span className="text-[#10B981] font-semibold">
              Pre-E2EE Gzip + #fragment AES-256-GCM
            </span>
            <span>·</span>
            <span>12 Syntax Modes</span>
            <span>·</span>
            <span className="tabular-nums">96h Max TTL</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-w8n-fg">
            Text Drop
          </h1>
          <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
            Share code, logs, or structured markdown with client-side Gzip compression, AES-256-GCM encryption, and optional burn-after-read.
          </p>
        </div>

        {id && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setShareUrl('');
              setCompressionStats(null);
              navigate('/paste');
            }}
          >
            <RotateCcw size={14} /> New Text Drop
          </Button>
        )}
      </div>

      {id ? (
        loadError ? (
          <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-8 text-center space-y-4">
            <div className="text-base font-display font-bold text-w8n-fg">
              Snippet Unavailable
            </div>
            <p className="text-xs text-w8n-secondary">{loadError}</p>
            <Button variant="primary" size="sm" onClick={() => navigate('/paste')}>
              Create New Text Drop
            </Button>
          </div>
        ) : loadedPaste ? (
          <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-w8n-elevated border-b border-w8n-border flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <FileCode2 size={16} className="text-[#F43F5E]" />
                <span className="text-sm font-semibold text-w8n-fg">
                  {loadedPaste.title}
                </span>
                <span className="text-xs font-mono text-w8n-muted">
                  · {loadedPaste.language} · {lineCount} lines
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(loadedPaste.content);
                    showToast('Copied snippet content', 'success');
                  }}
                >
                  <Copy size={13} /> Copy
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => downloadRaw(loadedPaste.content, loadedPaste.title)}
                >
                  <Download size={13} /> Raw
                </Button>
              </div>
            </div>
            <pre className="p-4 font-mono text-xs sm:text-sm text-w8n-fg overflow-x-auto max-h-[65vh] leading-relaxed select-all">
              {loadedPaste.content}
            </pre>
          </div>
        ) : (
          <div className="p-8 text-center text-xs font-mono text-w8n-muted">
            Loading snippet #{id}...
          </div>
        )
      ) : (
        <form
          onSubmit={handlePublish}
          className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-4"
        >
          {shareUrl && (
            <div className="p-4 rounded-lg bg-w8n-canvas border border-[#10B981]/40 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#10B981]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={14} />
                  Snippet published · Share link ready
                </span>
                {compressionStats?.compressed && (
                  <span>
                    Pre-E2EE Gzip saved {compressionStats.savedPercent}% ({compressionStats.rawBytes}B → {compressionStats.payloadBytes}B)
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  onClick={(e) => e.currentTarget.select()}
                  className="flex-1 h-9 px-3 rounded-lg bg-w8n-surface border border-w8n-border font-mono text-xs text-w8n-fg"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    setCopied(true);
                    showToast('Link copied', 'success');
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>Copy</span>
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-w8n-secondary mb-1">
                Snippet Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. nginx-hardened.conf or trace.log"
                className="w-full h-9 px-3 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] text-xs text-w8n-fg focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-w8n-secondary mb-1">
                Syntax Mode
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] text-xs font-mono text-w8n-fg focus:outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-w8n-secondary">
                Content
              </label>
              <span className="text-[11px] font-mono text-w8n-muted tabular-nums">
                {lineCount} lines · {content.length.toLocaleString()} chars
              </span>
            </div>
            <textarea
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste source code, configuration, or markdown..."
              className="w-full p-3.5 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] font-mono text-xs sm:text-sm text-w8n-fg placeholder:text-w8n-muted focus:outline-none resize-y"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-w8n-border">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs text-w8n-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableE2ee}
                  onChange={(e) => setEnableE2ee(e.target.checked)}
                  className="accent-[#F43F5E] rounded"
                />
                <Lock size={13} className="text-[#10B981]" />
                <span>Compress (Gzip) & Encrypt in browser (#fragment key)</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs text-w8n-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={burnAfterRead}
                  onChange={(e) => setBurnAfterRead(e.target.checked)}
                  className="accent-[#F43F5E] rounded"
                />
                <Flame size={13} className="text-[#F43F5E]" />
                <span>Burn after first read</span>
              </label>
            </div>

            <Button type="submit" variant="primary" isLoading={isSaving}>
              <FileCode2 size={15} />
              <span>Publish Text Drop</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default TempPaste;

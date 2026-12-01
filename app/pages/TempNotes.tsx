import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Lock,
  Copy,
  Check,
  Flame,
  ShieldCheck,
  Eye,
  RotateCcw,
  AlertTriangle,
  QrCode,
  KeyRound,
} from 'lucide-react';
import QRCode from 'qrcode';
import { Button } from '../components/ui/Button';
import {
  createGhostNote,
  peekGhostNote,
  readGhostNote,
} from '../src/tools/ghost-note.js';
import { useToast } from '../context/ToastContext';
import { useScreen } from '../context/ScreenContext';

export const TempNotes: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { height: screenH, isMobile } = useScreen();

  // Create state
  const [text, setText] = useState(() => {
    const staged = sessionStorage.getItem('w8n_ghost_draft');
    if (staged) {
      sessionStorage.removeItem('w8n_ghost_draft');
      return staged;
    }
    return '';
  });
  const [ttlHours, setTtlHours] = useState<number>(24);
  const [maxReads, setMaxReads] = useState<number>(1);
  const [isCreating, setIsCreating] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [compressionStats, setCompressionStats] = useState<{
    rawBytes: number;
    payloadBytes: number;
    compressed: boolean;
    savedPercent: number;
  } | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  // Read / Decrypt state
  const [noteMeta, setNoteMeta] = useState<{
    exists: boolean;
    readsLeft?: number;
    maxReads?: number;
    expiresAt?: number;
    checked: boolean;
  }>({ exists: false, checked: false });
  const [manualKey, setManualKey] = useState('');
  const [decryptedText, setDecryptedText] = useState<string | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [readError, setReadError] = useState('');

  useEffect(() => {
    if (id) {
      const hashKey = window.location.hash.replace(/^#/, '');
      if (hashKey) setManualKey(hashKey);
      peekGhostNote(id)
        .then((meta) => {
          setNoteMeta({
            exists: Boolean(meta?.exists),
            readsLeft: meta?.readsLeft,
            maxReads: meta?.maxReads,
            expiresAt: meta?.expiresAt,
            checked: true,
          });
        })
        .catch(() => {
          setNoteMeta({ exists: false, checked: true });
        });
    } else {
      setDecryptedText(null);
      setReadError('');
      setNoteMeta({ exists: false, checked: false });
    }
  }, [id]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      showToast('Enter note text to encrypt', 'warning');
      return;
    }
    setIsCreating(true);
    try {
      const res = await createGhostNote(text, {
        maxReads,
        ttlMs: ttlHours * 60 * 60 * 1000,
      });
      setShareUrl(res.shareUrl);
      setCompressionStats({
        rawBytes: res.rawBytes,
        payloadBytes: res.payloadBytes,
        compressed: res.compressed,
        savedPercent: res.savedPercent,
      });
      try {
        const qr = await QRCode.toDataURL(res.shareUrl, {
          width: 220,
          margin: 1,
          color: { dark: '#F3F5F8', light: '#12151C' },
        });
        setQrDataUrl(qr);
      } catch {
        setQrDataUrl('');
      }
      showToast(
        res.compressed
          ? `Compressed (${res.savedPercent}% saved) & AES-256-GCM encrypted in browser.`
          : 'Encrypted in browser. Full 256-bit key placed in URL #fragment.',
        'success'
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Failed to create Ghost Note';
      showToast(msg, 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDecryptAndBurn = async () => {
    if (!id) return;
    const keyToUse = manualKey.trim() || window.location.hash.replace(/^#/, '');
    if (!keyToUse) {
      setReadError(
        'Decryption key is missing from URL #fragment. Paste the key below.'
      );
      return;
    }
    setIsDecrypting(true);
    setReadError('');
    try {
      const result = await readGhostNote(id, keyToUse);
      setDecryptedText(result.plaintext);
      showToast(
        result.burned
          ? 'Note decrypted and permanently burned from server.'
          : `Note decrypted (${result.readsLeft} reads remaining).`,
        'success'
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Decryption failed. The key may be invalid or the note was already burned.';
      setReadError(msg);
    } finally {
      setIsDecrypting(false);
    }
  };

  const copyText = (val: string, msg = 'Copied to clipboard') => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    showToast(msg, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const resetCreator = () => {
    setText('');
    setShareUrl('');
    setCompressionStats(null);
    setQrDataUrl('');
    navigate('/notes');
  };

  const activeStepNum = id ? 3 : shareUrl ? 3 : text.trim().length > 0 ? 2 : 1;
  const dynamicRows = isMobile
    ? 7
    : Math.max(8, Math.min(18, Math.floor((screenH - 360) / 26)));

  return (
    <div className="space-y-5">
      {/* 3-Step Stepper Bar */}
      <div className="rounded-xl bg-w8n-canvas border border-w8n-border px-4 py-3 flex items-center justify-between gap-2">
        {[
          { num: 1, label: 'Write Secret' },
          { num: 2, label: 'Burn & TTL' },
          { num: 3, label: '#Fragment Link' },
        ].map((step, idx) => {
          const isDoneOrActive = activeStepNum >= step.num;
          return (
            <React.Fragment key={step.num}>
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center transition-colors ${
                    isDoneOrActive
                      ? 'bg-[#E54858] text-white'
                      : 'bg-w8n-surface border border-w8n-border text-w8n-muted'
                  }`}
                >
                  {step.num}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isDoneOrActive ? 'text-w8n-fg' : 'text-w8n-muted'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < 2 && (
                <div
                  className={`flex-1 h-0.5 rounded-full max-w-[100px] ${
                    activeStepNum > step.num ? 'bg-[#E54858]' : 'bg-w8n-border'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Mode A: Reading an existing note (/g/:id or /ghost/:id) */}
      {id ? (
        <div className="bg-w8n-canvas border border-w8n-borderStrong rounded-2xl p-5 sm:p-6 space-y-5">
          {!noteMeta.checked ? (
            <div className="py-10 text-center text-xs font-mono text-w8n-muted">
              Verifying ciphertext record #{id}...
            </div>
          ) : !noteMeta.exists && decryptedText === null ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#E54858]/15 text-[#E54858] flex items-center justify-center mx-auto">
                <Flame size={24} />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-display font-bold text-w8n-fg">
                  Note Burned or Expired
                </h2>
                <p className="text-xs sm:text-sm text-w8n-secondary max-w-md mx-auto">
                  Record <code className="font-mono text-w8n-fg">#{id}</code> does not exist on the server. It was either already read and destroyed or reached its TTL limit.
                </p>
              </div>
              <Button variant="primary" size="sm" onClick={resetCreator}>
                Create a New Ghost Note
              </Button>
            </div>
          ) : decryptedText !== null ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#10B981] flex items-center gap-1.5 font-bold">
                  <ShieldCheck size={15} />
                  Decrypted & decompressed locally via WebCrypto AES-256-GCM
                </span>
                <span className="px-3 py-1 rounded-md bg-[#E54858]/15 text-xs font-mono font-bold text-[#E54858] flex items-center gap-1">
                  <Flame size={13} />
                  {noteMeta.readsLeft && noteMeta.readsLeft > 1
                    ? `${noteMeta.readsLeft - 1} reads remaining`
                    : 'Ciphertext purged from server'}
                </span>
              </div>

              <div className="p-5 rounded-xl bg-w8n-surface border border-w8n-borderStrong font-mono text-xs sm:text-sm text-w8n-fg whitespace-pre-wrap break-words max-h-96 overflow-y-auto select-all">
                {decryptedText}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    copyText(decryptedText, 'Decrypted plaintext copied')
                  }
                >
                  <Copy size={14} /> Copy Plaintext
                </Button>
                <Button variant="primary" size="sm" onClick={resetCreator}>
                  <RotateCcw size={14} /> Create New Ghost Note
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-w8n-surface border border-w8n-border">
                <div className="w-10 h-10 rounded-xl bg-[#E54858]/15 text-[#E54858] flex items-center justify-center shrink-0">
                  <Eye size={18} />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-bold text-w8n-fg">
                    Ready to Decrypt Note #{id}
                  </div>
                  <p className="text-xs text-w8n-secondary leading-relaxed">
                    To protect one-time notes from chat-app link preview bots, w8n requires explicit confirmation before consuming a read count.
                    {noteMeta.readsLeft === 1
                      ? ' This note will burn permanently right after you click Decrypt.'
                      : ` Reads remaining: ${noteMeta.readsLeft}.`}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-w8n-secondary mb-1.5">
                  URL #fragment Decryption Key (256-bit Base64URL)
                </label>
                <div className="flex items-center gap-2">
                  <KeyRound size={15} className="text-[#E54858] shrink-0" />
                  <input
                    type="text"
                    value={manualKey}
                    onChange={(e) => setManualKey(e.target.value)}
                    placeholder="Paste #fragment key if stripped by your browser..."
                    className="w-full h-11 px-4 rounded-xl bg-w8n-surface border border-w8n-border focus:border-[#E54858] font-mono text-xs text-w8n-fg focus:outline-none"
                  />
                </div>
              </div>

              {readError && (
                <div className="p-3.5 rounded-xl bg-[#E54858]/15 border border-[#E54858]/30 text-xs text-[#E54858] flex items-center gap-2">
                  <AlertTriangle size={15} />
                  <span>{readError}</span>
                </div>
              )}

              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  onClick={handleDecryptAndBurn}
                  isLoading={isDecrypting}
                >
                  <Lock size={15} />
                  Decrypt & Reveal Plaintext
                </Button>
                <Button variant="ghost" onClick={resetCreator}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : shareUrl ? (
        /* Mode B: Share Link Generated */
        <div className="bg-w8n-canvas border border-w8n-borderStrong rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#10B981] text-xs font-mono font-bold">
              <ShieldCheck size={16} />
              <span>Ciphertext stored · Secret key isolated in #fragment</span>
            </div>
            <span className="px-3 py-1 rounded-md bg-w8n-surface border border-w8n-border text-xs font-mono text-w8n-secondary tabular-nums">
              Max Reads: {maxReads} · TTL: {ttlHours}h
              {compressionStats?.compressed
                ? ` · Gzip saved ${compressionStats.savedPercent}% (${compressionStats.rawBytes}B → ${compressionStats.payloadBytes}B)`
                : ''}
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-w8n-secondary mb-1.5">
              Encrypted Share URL (key in{' '}
              <code className="font-mono text-[#E54858]">#fragment</code>)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                readOnly
                value={shareUrl}
                data-testid="ghost-share-url"
                onClick={(e) => e.currentTarget.select()}
                className="flex-1 h-11 px-4 rounded-xl bg-w8n-surface border border-w8n-borderStrong font-mono text-xs text-w8n-fg focus:outline-none"
              />
              <Button
                variant="primary"
                onClick={() => copyText(shareUrl, 'Secret link copied')}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </Button>
            </div>
          </div>

          {qrDataUrl && (
            <div className="flex flex-col sm:flex-row items-center gap-5 p-5 rounded-2xl bg-w8n-surface border border-w8n-border">
              <img
                src={qrDataUrl}
                alt="Ghost Note QR Code"
                className="w-32 h-32 rounded-xl border border-w8n-borderStrong shrink-0"
              />
              <div className="space-y-2 text-xs text-w8n-secondary">
                <div className="font-bold text-sm text-w8n-fg flex items-center gap-1.5">
                  <QrCode size={15} className="text-[#E54858]" />
                  Rendered 100% locally in your browser
                </div>
                <p className="leading-relaxed">
                  Scan to open on another device, or test decryption immediately in this tab. Remember: once read {maxReads} time{maxReads > 1 ? 's' : ''}, the server permanently wipes the ciphertext.
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const u = new URL(shareUrl);
                      navigate(`${u.pathname}${u.hash}`);
                    }}
                  >
                    <Eye size={13} /> Open & Test Decrypt
                  </Button>
                  <Button variant="ghost" size="sm" onClick={resetCreator}>
                    Create Another Note
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Mode C: Compose New Ghost Note (Auto-splits side-by-side on wide screens) */
        <form
          onSubmit={handleCreate}
          className="bg-w8n-canvas border border-w8n-border rounded-2xl p-4 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left 8 Cols: Auto-Height Secret Payload Editor */}
            <div className="lg:col-span-8">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="ghost-note-textarea"
                  className="text-xs sm:text-sm font-bold text-w8n-fg"
                >
                  Secret Plaintext Payload
                </label>
                <span className="px-2.5 py-0.5 rounded-md bg-w8n-surface border border-w8n-border text-[11px] font-mono text-w8n-muted tabular-nums">
                  {text.length.toLocaleString()} / 200,000 chars
                </span>
              </div>
              <textarea
                id="ghost-note-textarea"
                rows={dynamicRows}
                maxLength={200000}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste sensitive credentials, recovery seeds, SSH keys, or confidential messages..."
                className="w-full p-4 rounded-xl bg-w8n-surface border border-w8n-border focus:border-[#E54858] font-mono text-xs sm:text-sm text-w8n-fg placeholder:text-w8n-muted focus:outline-none resize-y"
              />
            </div>

            {/* Right 4 Cols: Destruction Policy, Auto-Expire TTL & Pipeline Summary */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-xl bg-w8n-surface border border-w8n-border p-4 space-y-3">
                <label className="block text-xs font-bold text-w8n-fg">
                  Destruction Policy (Max Reads)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '1 Read (Burn)', val: 1 },
                    { label: '3 Reads', val: 3 },
                    { label: '10 Reads', val: 10 },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setMaxReads(opt.val)}
                      className={`h-9 rounded-lg text-xs font-semibold border transition-colors ${
                        maxReads === opt.val
                          ? 'bg-[#E54858] border-[#E54858] text-white'
                          : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-w8n-surface border border-w8n-border p-4 space-y-3">
                <label className="block text-xs font-bold text-w8n-fg">
                  Auto-Expire TTL (Max 96h)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: '1h', val: 1 },
                    { label: '24h', val: 24 },
                    { label: '48h', val: 48 },
                    { label: '96h', val: 96 },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setTtlHours(opt.val)}
                      className={`h-9 rounded-lg text-xs font-semibold border transition-colors ${
                        ttlHours === opt.val
                          ? 'bg-[#E54858] border-[#E54858] text-white'
                          : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-w8n-surface border border-w8n-border p-4 space-y-2 text-xs text-w8n-secondary">
                <div className="font-mono font-bold text-w8n-fg flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-[#10B981]" />
                  <span>Browser Encryption Pipeline</span>
                </div>
                <p className="leading-relaxed">
                  1. Pre-encryption W8NZ Gzip compression in browser RAM.
                </p>
                <p className="leading-relaxed">
                  2. 256-bit AES-GCM seal with 96-bit CSPRNG IV.
                </p>
                <p className="leading-relaxed">
                  3. Key placed in URL <code className="font-mono text-[#E54858]">#fragment</code> (never sent in HTTP requests).
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-w8n-border">
            <div className="text-xs font-mono text-w8n-secondary">
              Pipeline:{' '}
              <span className="text-w8n-fg font-bold">
                W8NZ Gzip → AES-256-GCM
              </span>{' '}
              · 96-bit CSPRNG IV
            </div>
            <Button
              type="submit"
              variant="primary"
              isLoading={isCreating}
              data-testid="encrypt-ghost-btn"
            >
              <Flame size={15} />
              <span>Compress, Encrypt & Generate #fragment Link</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default TempNotes;

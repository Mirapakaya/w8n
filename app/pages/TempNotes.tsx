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

export const TempNotes: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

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
      const msg = err instanceof Error ? err.message : 'Failed to create Ghost Note';
      showToast(msg, 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDecryptAndBurn = async () => {
    if (!id) return;
    const keyToUse = manualKey.trim() || window.location.hash.replace(/^#/, '');
    if (!keyToUse) {
      setReadError('Decryption key is missing from URL #fragment. Paste the key below.');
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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header & Crypto Boundary Bar */}
      <div className="border-b border-w8n-border pb-4">
        <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex flex-wrap items-center gap-x-2">
          <span className="text-[#10B981] font-semibold">
            Pre-E2EE Gzip + WebCrypto AES-256-GCM
          </span>
          <span>·</span>
          <span>256-bit Key in URL #fragment</span>
          <span>·</span>
          <span>Zero Server Key Knowledge</span>
        </div>
        <h1 className="text-2xl font-display font-bold text-w8n-fg">
          Ghost Note
        </h1>
        <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
          Your plaintext is Gzip-compressed and AES-256-GCM encrypted in browser memory before transmission. The server stores only compact ciphertext + IV and destroys it immediately upon reaching the read limit.
        </p>
      </div>

      {/* Mode A: Reading an existing note (/g/:id or /ghost/:id) */}
      {id ? (
        <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-5">
          {!noteMeta.checked ? (
            <div className="py-10 text-center text-xs font-mono text-w8n-muted">
              Verifying ciphertext record #{id}...
            </div>
          ) : !noteMeta.exists && decryptedText === null ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#F43F5E]/15 text-[#F43F5E] flex items-center justify-center mx-auto">
                <Flame size={24} />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-display font-bold text-w8n-fg">
                  Note Burned or Expired
                </h2>
                <p className="text-xs text-w8n-secondary max-w-md mx-auto">
                  Record <code className="font-mono text-w8n-fg">#{id}</code> does not exist on the server. It was either already read and destroyed or reached its TTL limit.
                </p>
              </div>
              <Button variant="primary" size="sm" onClick={resetCreator}>
                Create a New Ghost Note
              </Button>
            </div>
          ) : decryptedText !== null ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#10B981] flex items-center gap-1.5">
                  <ShieldCheck size={15} />
                  Decrypted & decompressed locally via WebCrypto AES-256-GCM
                </span>
                <span className="text-xs font-mono text-[#F43F5E] flex items-center gap-1">
                  <Flame size={13} />
                  {noteMeta.readsLeft && noteMeta.readsLeft > 1
                    ? `${noteMeta.readsLeft - 1} reads remaining`
                    : 'Ciphertext purged from server'}
                </span>
              </div>

              <div className="p-4 rounded-lg bg-w8n-canvas border border-w8n-borderStrong font-mono text-xs sm:text-sm text-w8n-fg whitespace-pre-wrap break-words max-h-96 overflow-y-auto select-all">
                {decryptedText}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copyText(decryptedText, 'Decrypted plaintext copied')}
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
              <div className="flex items-start gap-3 p-4 rounded-lg bg-w8n-elevated border border-w8n-border">
                <Eye size={18} className="text-[#F43F5E] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-w8n-fg">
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
                <label className="block text-xs font-mono text-w8n-secondary mb-1.5">
                  URL #fragment Decryption Key (256-bit Base64URL)
                </label>
                <div className="flex items-center gap-2">
                  <KeyRound size={14} className="text-w8n-muted shrink-0" />
                  <input
                    type="text"
                    value={manualKey}
                    onChange={(e) => setManualKey(e.target.value)}
                    placeholder="Paste #fragment key if stripped by your browser..."
                    className="w-full h-9 px-3 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] font-mono text-xs text-w8n-fg focus:outline-none"
                  />
                </div>
              </div>

              {readError && (
                <div className="p-3 rounded-lg bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-xs text-[#F43F5E] flex items-center gap-2">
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
        <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#10B981] text-xs font-mono">
              <ShieldCheck size={16} />
              <span>Ciphertext stored · Secret key isolated in #fragment</span>
            </div>
            <span className="text-xs font-mono text-w8n-muted tabular-nums">
              Max Reads: {maxReads} · TTL: {ttlHours}h
              {compressionStats?.compressed
                ? ` · Gzip saved ${compressionStats.savedPercent}% (${compressionStats.rawBytes}B → ${compressionStats.payloadBytes}B)`
                : ''}
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-w8n-secondary mb-1.5">
              Zero-Knowledge Share URL (includes <code className="font-mono">#key</code>)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                data-testid="ghost-share-url"
                onClick={(e) => e.currentTarget.select()}
                className="flex-1 h-10 px-3 rounded-lg bg-w8n-canvas border border-w8n-borderStrong font-mono text-xs text-w8n-fg focus:outline-none"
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
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-lg bg-w8n-canvas border border-w8n-border">
              <img
                src={qrDataUrl}
                alt="Ghost Note QR Code"
                className="w-32 h-32 rounded-lg border border-w8n-borderStrong shrink-0"
              />
              <div className="space-y-2 text-xs text-w8n-secondary">
                <div className="font-semibold text-w8n-fg flex items-center gap-1.5">
                  <QrCode size={14} className="text-[#F43F5E]" />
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
        /* Mode C: Compose New Ghost Note */
        <form
          onSubmit={handleCreate}
          className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-5"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="ghost-note-textarea"
                className="text-xs font-medium text-w8n-secondary"
              >
                Secret Plaintext Payload
              </label>
              <span className="text-[11px] font-mono text-w8n-muted tabular-nums">
                {text.length.toLocaleString()} / 200,000 chars
              </span>
            </div>
            <textarea
              id="ghost-note-textarea"
              rows={8}
              maxLength={200000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste sensitive credentials, recovery seeds, SSH keys, or confidential messages..."
              className="w-full p-3.5 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] font-mono text-xs sm:text-sm text-w8n-fg placeholder:text-w8n-muted focus:outline-none resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-w8n-secondary mb-1.5">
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
                    className={`h-9 rounded-lg text-xs font-medium border transition-colors ${
                      maxReads === opt.val
                        ? 'bg-[#F43F5E]/15 border-[#F43F5E] text-[#F43F5E]'
                        : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-w8n-secondary mb-1.5">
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
                    className={`h-9 rounded-lg text-xs font-mono border transition-colors ${
                      ttlHours === opt.val
                        ? 'bg-[#F43F5E]/15 border-[#F43F5E] text-[#F43F5E]'
                        : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-w8n-border">
            <div className="text-[11px] font-mono text-w8n-muted">
              Pipeline: <span className="text-w8n-fg">Gzip → AES-256-GCM</span> · 96-bit CSPRNG IV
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

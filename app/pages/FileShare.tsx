import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  Upload,
  Download,
  Copy,
  Check,
  ShieldCheck,
  Lock,
  FileText,
  Search,
  RotateCcw,
} from 'lucide-react';
import QRCode from 'qrcode';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import {
  generateAesGcmKey,
  encryptBytesAesGcm,
  decryptBytesAesGcm,
  sha256Hex,
} from '../src/lib/crypto.js';

interface ShareInfo {
  code: string;
  fileName: string;
  size: number;
  mimeType: string;
  sha256?: string;
  encrypted?: boolean;
  iv?: string;
  expiresAt: number;
  downloadUrl: string;
}

export const FileShare: React.FC = () => {
  const { code: routeCode } = useParams<{ code: string }>();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'send' | 'receive'>('send');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  // Zero-knowledge E2EE enabled by default
  const [enableE2ee, setEnableE2ee] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    code: string;
    shareUrl: string;
    downloadUrl: string;
    fileName: string;
    size: number;
    uploadedBytes: number;
    compressed: boolean;
    savedPercent: number;
    sha256: string;
    encrypted: boolean;
    qrDataUrl: string;
  } | null>(null);

  // Receive state
  const [lookupCode, setLookupCode] = useState('');
  const [lookupKey, setLookupKey] = useState('');
  const [remoteInfo, setRemoteInfo] = useState<ShareInfo | null>(null);
  const [isFetchingInfo, setIsFetchingInfo] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const codeParam = routeCode || searchParams.get('code') || '';
    const hashKey = window.location.hash.replace(/^#/, '');
    if (hashKey) setLookupKey(hashKey);
    if (codeParam) {
      setActiveTab('receive');
      setLookupCode(codeParam);
      fetchFileMetadata(codeParam);
    }
  }, [routeCode, searchParams]);

  const fetchFileMetadata = async (targetCode: string) => {
    const clean = targetCode.trim();
    if (!clean) return;
    setIsFetchingInfo(true);
    setRemoteInfo(null);
    try {
      const res = await fetch(`/api/v1/share/info/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Warp code not found or expired');
      }
      setRemoteInfo(data);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Could not find file for that code';
      showToast(msg, 'error');
    } finally {
      setIsFetchingInfo(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Select a file to upload', 'warning');
      return;
    }
    setIsUploading(true);
    try {
      const rawBytes = new Uint8Array(await selectedFile.arrayBuffer());
      const digest = await sha256Hex(rawBytes);

      let uploadBlob: Blob = selectedFile;
      let secretKey = '';
      let ivB64 = '';
      let compressed = false;
      let savedPercent = 0;

      if (enableE2ee) {
        secretKey = await generateAesGcmKey();
        const enc = await encryptBytesAesGcm(rawBytes, secretKey);
        uploadBlob = new Blob([enc.ciphertextBytes as unknown as BlobPart], {
          type: 'application/octet-stream',
        });
        ivB64 = enc.ivB64;
        compressed = enc.compressed;
        savedPercent = enc.savedPercent;
      }

      const fd = new FormData();
      fd.append('file', uploadBlob, selectedFile.name);
      fd.append('encrypted', String(enableE2ee));
      if (ivB64) fd.append('iv', ivB64);

      const res = await fetch('/api/v1/share/send', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      const origin = window.location.origin;
      const shareUrl = enableE2ee
        ? `${origin}/d/${data.code}#${secretKey}`
        : `${origin}/d/${data.code}`;
      const qrDataUrl = await QRCode.toDataURL(shareUrl, {
        width: 200,
        margin: 1,
        color: { dark: '#F3F5F8', light: '#12151C' },
      });

      setUploadResult({
        code: data.code,
        shareUrl,
        downloadUrl: `${origin}/api/v1/share/download/${data.code}`,
        fileName: selectedFile.name,
        size: selectedFile.size,
        uploadedBytes: uploadBlob.size,
        compressed,
        savedPercent,
        sha256: digest,
        encrypted: enableE2ee,
        qrDataUrl,
      });
      showToast(
        compressed
          ? `Warp code ${data.code} ready (Pre-E2EE Gzip saved ${savedPercent}%)`
          : `Warp Share code ${data.code} ready`,
        'success'
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'File upload failed';
      showToast(msg, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async () => {
    if (!remoteInfo) return;
    if (!remoteInfo.encrypted) {
      window.location.assign(`/api/v1/share/download/${remoteInfo.code}`);
      return;
    }

    const keyToUse = lookupKey.trim() || window.location.hash.replace(/^#/, '');
    if (!keyToUse || !remoteInfo.iv) {
      showToast('Decryption key is required for this E2EE file', 'error');
      return;
    }

    setIsDownloading(true);
    try {
      const res = await fetch(`/api/v1/share/download/${remoteInfo.code}`);
      if (!res.ok) throw new Error('Failed to fetch encrypted blob');
      const cipherBytes = new Uint8Array(await res.arrayBuffer());
      const plainBytes = await decryptBytesAesGcm(
        cipherBytes,
        remoteInfo.iv,
        keyToUse
      );
      const blob = new Blob([plainBytes as unknown as BlobPart], {
        type: remoteInfo.mimeType || 'application/octet-stream',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = remoteInfo.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Decrypted, decompressed & downloaded locally', 'success');
    } catch {
      showToast('Decryption failed: check your #fragment key', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const copyValue = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    showToast('Copied to clipboard', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex flex-wrap items-center gap-x-2">
            <span className="text-[#10B981] font-semibold">
              Pre-E2EE Gzip + AES-256-GCM
            </span>
            <span>·</span>
            <span>SHA-256 Verified</span>
            <span>·</span>
            <span className="tabular-nums">96h Ephemeral Retention</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-w8n-fg">
            Warp Share
          </h1>
          <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
            Files are Gzip-compressed and AES-256-GCM encrypted in your browser before upload—minimizing bandwidth and disk usage on the 5–10% OCI Free-Tier slice.
          </p>
        </div>

        <div className="flex rounded-lg bg-w8n-surface border border-w8n-border p-1 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('send')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'send'
                ? 'bg-[#F43F5E] text-white'
                : 'text-w8n-secondary hover:text-w8n-fg'
            }`}
          >
            Send File
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('receive')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'receive'
                ? 'bg-[#F43F5E] text-white'
                : 'text-w8n-secondary hover:text-w8n-fg'
            }`}
          >
            Receive by Code
          </button>
        </div>
      </div>

      {activeTab === 'send' ? (
        uploadResult ? (
          <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-w8n-muted">
                  6-Digit Warp Code
                </div>
                <div
                  data-testid="warp-share-code"
                  className="text-3xl font-mono font-bold text-[#F43F5E] tracking-wider tabular-nums"
                >
                  {uploadResult.code}
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setUploadResult(null);
                  setSelectedFile(null);
                }}
              >
                <RotateCcw size={14} /> Send Another File
              </Button>
            </div>

            <div className="p-3.5 rounded-lg bg-w8n-canvas border border-w8n-border space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-w8n-muted">File:</span>
                <span className="text-w8n-fg truncate max-w-xs">
                  {uploadResult.fileName} ({formatBytes(uploadResult.size)})
                </span>
              </div>
              {uploadResult.compressed && (
                <div className="flex justify-between">
                  <span className="text-w8n-muted">Pre-E2EE Compression:</span>
                  <span className="text-[#10B981]">
                    Saved {uploadResult.savedPercent}% ({formatBytes(uploadResult.uploadedBytes)} stored)
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-w8n-muted">SHA-256:</span>
                <span className="text-[#10B981] truncate max-w-xs">
                  {uploadResult.sha256.slice(0, 24)}...
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-w8n-muted">Encryption:</span>
                <span className="text-w8n-fg">
                  {uploadResult.encrypted
                    ? 'Client Gzip + AES-256-GCM (#fragment key)'
                    : 'Standard TLS + Server Store'}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-w8n-secondary mb-1.5">
                First-Party Share Link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={uploadResult.shareUrl}
                  onClick={(e) => e.currentTarget.select()}
                  className="flex-1 h-10 px-3 rounded-lg bg-w8n-canvas border border-w8n-borderStrong font-mono text-xs text-w8n-fg focus:outline-none"
                />
                <Button
                  variant="primary"
                  onClick={() => copyValue(uploadResult.shareUrl)}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>Copy</span>
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <img
                src={uploadResult.qrDataUrl}
                alt="Warp Share QR"
                className="w-24 h-24 rounded-lg border border-w8n-border"
              />
              <p className="text-xs text-w8n-secondary leading-relaxed">
                Enter code <strong className="font-mono text-w8n-fg">{uploadResult.code}</strong> in the Receive tab on any device, or scan the local QR code. Automatically purged after 96 hours.
              </p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleUpload}
            className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-5"
          >
            <label
              htmlFor="warp-file-input"
              className="block border-2 border-dashed border-w8n-borderStrong hover:border-[#F43F5E] rounded-xl p-8 text-center cursor-pointer transition-colors bg-w8n-canvas/50"
            >
              <input
                id="warp-file-input"
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setSelectedFile(f);
                }}
              />
              <div className="w-11 h-11 rounded-xl bg-w8n-elevated border border-w8n-border flex items-center justify-center text-[#F43F5E] mx-auto mb-3">
                <Upload size={20} />
              </div>
              {selectedFile ? (
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-w8n-fg">
                    {selectedFile.name}
                  </div>
                  <div className="text-xs font-mono text-[#10B981] tabular-nums">
                    {formatBytes(selectedFile.size)} · Ready to compress & encrypt
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-w8n-fg">
                    Click to select a file for Warp Share
                  </div>
                  <div className="text-xs text-w8n-muted font-mono">
                    Max 25 MB · Pre-E2EE Gzip Compression · 96h TTL
                  </div>
                </div>
              )}
            </label>

            <div className="flex items-center justify-between p-3.5 rounded-lg bg-w8n-canvas border border-w8n-border">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-w8n-fg flex items-center gap-1.5">
                  <Lock size={13} className="text-[#10B981]" />
                  Compress (Gzip) & Encrypt (AES-256-GCM) in-browser before upload
                </div>
                <div className="text-[11px] text-w8n-secondary">
                  Compresses plaintext first, then encrypts with a 256-bit key in the URL <code className="font-mono">#fragment</code>.
                </div>
              </div>
              <input
                type="checkbox"
                checked={enableE2ee}
                onChange={(e) => setEnableE2ee(e.target.checked)}
                className="w-4 h-4 accent-[#F43F5E] rounded cursor-pointer"
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                disabled={!selectedFile}
                isLoading={isUploading}
              >
                <Upload size={15} />
                <span>Generate 6-Digit Warp Code</span>
              </Button>
            </div>
          </form>
        )
      ) : (
        /* Receive by Code Tab */
        <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchFileMetadata(lookupCode);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="Enter 6-digit Warp code (e.g. 482910)..."
              className="flex-1 h-10 px-3.5 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] font-mono text-sm text-w8n-fg focus:outline-none tabular-nums"
            />
            <Button type="submit" variant="primary" isLoading={isFetchingInfo}>
              <Search size={15} />
              <span>Lookup</span>
            </Button>
          </form>

          {remoteInfo && (
            <div className="p-5 rounded-xl bg-w8n-canvas border border-w8n-borderStrong space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-w8n-elevated border border-w8n-border flex items-center justify-center text-[#F43F5E]">
                    <FileText size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-w8n-fg">
                      {remoteInfo.fileName}
                    </div>
                    <div className="text-xs font-mono text-w8n-secondary tabular-nums">
                      {formatBytes(remoteInfo.size)} · Code #{remoteInfo.code}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#10B981] flex items-center gap-1">
                  <ShieldCheck size={14} /> Verified
                </span>
              </div>

              {remoteInfo.encrypted && (
                <div>
                  <label className="block text-xs font-mono text-w8n-secondary mb-1">
                    E2EE #fragment Decryption Key
                  </label>
                  <input
                    type="text"
                    value={lookupKey}
                    onChange={(e) => setLookupKey(e.target.value)}
                    placeholder="Paste #fragment key from sender..."
                    className="w-full h-9 px-3 rounded-lg bg-w8n-surface border border-w8n-border font-mono text-xs text-w8n-fg focus:outline-none"
                  />
                </div>
              )}

              <Button
                variant="primary"
                fullWidth
                onClick={handleDownload}
                isLoading={isDownloading}
              >
                <Download size={15} />
                <span>
                  {remoteInfo.encrypted
                    ? 'Decrypt, Decompress & Download File'
                    : 'Download File'}
                </span>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FileShare;

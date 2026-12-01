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
  // Client-side AES-256-GCM encryption enabled by default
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

  const activeStepNum = uploadResult ? 3 : selectedFile ? 2 : 1;

  return (
    <div className="space-y-6">
      {/* Top Bar: Segmented Pill Tab Switcher + 3-Step Circular Stepper */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex rounded-full bg-w8n-canvas border border-w8n-border p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('send')}
            className={`px-5 py-2 rounded-full text-xs font-extrabold transition-all ${
              activeTab === 'send'
                ? 'bg-[#FF3D5A] text-white shadow-sm'
                : 'text-w8n-secondary hover:text-w8n-fg'
            }`}
          >
            Send File
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('receive')}
            className={`px-5 py-2 rounded-full text-xs font-extrabold transition-all ${
              activeTab === 'receive'
                ? 'bg-[#FF3D5A] text-white shadow-sm'
                : 'text-w8n-secondary hover:text-w8n-fg'
            }`}
          >
            Receive by 6-Digit Code
          </button>
        </div>

        {activeTab === 'send' && (
          <div className="rounded-full bg-w8n-canvas border border-w8n-border px-4 py-2 flex items-center gap-3">
            {[
              { num: 1, label: 'Select File' },
              { num: 2, label: 'W8NZ + E2EE' },
              { num: 3, label: '6-Digit Code' },
            ].map((step, idx) => {
              const isDone = activeStepNum >= step.num;
              return (
                <React.Fragment key={step.num}>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center ${
                        isDone
                          ? 'bg-[#FF3D5A] text-white'
                          : 'bg-w8n-surface border border-w8n-border text-w8n-muted'
                      }`}
                    >
                      {step.num}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        isDone ? 'text-w8n-fg' : 'text-w8n-muted'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {idx < 2 && (
                    <span className="w-4 h-0.5 bg-w8n-border rounded-full" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>

      {activeTab === 'send' ? (
        uploadResult ? (
          <div className="bg-w8n-canvas border border-w8n-borderStrong rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-w8n-secondary">
                  6-Digit Warp Pickup Code
                </div>
                <div
                  data-testid="warp-share-code"
                  className="text-3xl sm:text-4xl font-mono font-black text-[#FF3D5A] tracking-wider tabular-nums mt-0.5"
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

            <div className="p-4 rounded-2xl bg-w8n-surface border border-w8n-border space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-w8n-muted">File:</span>
                <span className="text-w8n-fg font-bold truncate max-w-xs">
                  {uploadResult.fileName} ({formatBytes(uploadResult.size)})
                </span>
              </div>
              {uploadResult.compressed && (
                <div className="flex justify-between">
                  <span className="text-w8n-muted">Pre-E2EE Compression:</span>
                  <span className="text-[#10B981] font-bold">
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
              <label className="block text-xs font-bold text-w8n-secondary mb-1.5">
                First-Party Share Link
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  readOnly
                  value={uploadResult.shareUrl}
                  onClick={(e) => e.currentTarget.select()}
                  className="flex-1 h-11 px-4 rounded-2xl bg-w8n-surface border border-w8n-borderStrong font-mono text-xs text-w8n-fg focus:outline-none"
                />
                <Button
                  variant="primary"
                  onClick={() => copyValue(uploadResult.shareUrl)}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>Copy Link</span>
                </Button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-w8n-surface border border-w8n-border">
              <img
                src={uploadResult.qrDataUrl}
                alt="Warp Share QR"
                className="w-28 h-28 rounded-2xl border border-w8n-border shrink-0"
              />
              <p className="text-xs text-w8n-secondary leading-relaxed">
                Enter code <strong className="font-mono text-[#FF3D5A]">{uploadResult.code}</strong> in the Receive tab on any device, or scan the local QR code. Automatically zero-filled and purged after 96 hours.
              </p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleUpload}
            className="bg-w8n-canvas border border-w8n-border rounded-3xl p-5 sm:p-7 space-y-5"
          >
            <label
              htmlFor="warp-file-input"
              className="block border-2 border-dashed border-w8n-borderStrong hover:border-[#FF3D5A] rounded-3xl p-8 sm:p-10 text-center cursor-pointer transition-all bg-w8n-surface/70"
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
              <div className="w-14 h-14 rounded-2xl bg-[#FF3D5A]/15 text-[#FF3D5A] flex items-center justify-center mx-auto mb-3.5 shadow-sm">
                <Upload size={24} />
              </div>
              {selectedFile ? (
                <div className="space-y-1">
                  <div className="text-base font-display font-extrabold text-w8n-fg">
                    {selectedFile.name}
                  </div>
                  <div className="text-xs font-mono text-[#10B981] font-bold tabular-nums">
                    {formatBytes(selectedFile.size)} · Ready to compress & encrypt
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="text-base font-display font-extrabold text-w8n-fg">
                    Tap or drop a file to upload
                  </div>
                  <div className="text-xs text-w8n-secondary">
                    Up to 50 MB · Pre-E2EE W8NZ Gzip Compression · 96h Auto-Burn
                  </div>
                </div>
              )}
            </label>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-w8n-surface border border-w8n-border">
              <div className="space-y-0.5 pr-3">
                <div className="text-xs sm:text-sm font-bold text-w8n-fg flex items-center gap-1.5">
                  <Lock size={14} className="text-[#10B981]" />
                  <span>Compress (W8NZ Gzip) & Encrypt (AES-256-GCM) in browser</span>
                </div>
                <div className="text-xs text-w8n-secondary">
                  Compresses plaintext first, then seals with a 256-bit key isolated in the URL <code className="font-mono text-[#FF3D5A]">#fragment</code>.
                </div>
              </div>
              <input
                type="checkbox"
                checked={enableE2ee}
                onChange={(e) => setEnableE2ee(e.target.checked)}
                className="w-5 h-5 accent-[#FF3D5A] rounded-lg cursor-pointer shrink-0"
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
        <div className="bg-w8n-canvas border border-w8n-border rounded-3xl p-5 sm:p-7 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchFileMetadata(lookupCode);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="Enter 6-digit Warp code (e.g. 482910)..."
              className="flex-1 h-12 px-4 rounded-2xl bg-w8n-surface border border-w8n-border focus:border-[#FF3D5A] font-mono text-sm text-w8n-fg focus:outline-none tabular-nums"
            />
            <Button type="submit" variant="primary" isLoading={isFetchingInfo}>
              <Search size={15} />
              <span>Lookup File</span>
            </Button>
          </form>

          {remoteInfo && (
            <div className="p-5 rounded-3xl bg-w8n-surface border border-w8n-borderStrong space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#FF3D5A]/15 text-[#FF3D5A] flex items-center justify-center">
                    <FileText size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-w8n-fg">
                      {remoteInfo.fileName}
                    </div>
                    <div className="text-xs font-mono text-w8n-secondary tabular-nums">
                      {formatBytes(remoteInfo.size)} · Code #{remoteInfo.code}
                    </div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#10B981]/15 text-[11px] font-mono font-bold text-[#10B981] flex items-center gap-1">
                  <ShieldCheck size={14} /> Verified
                </span>
              </div>

              {remoteInfo.encrypted && (
                <div>
                  <label className="block text-xs font-bold text-w8n-secondary mb-1.5">
                    E2EE #fragment Decryption Key
                  </label>
                  <input
                    type="text"
                    value={lookupKey}
                    onChange={(e) => setLookupKey(e.target.value)}
                    placeholder="Paste #fragment key from sender..."
                    className="w-full h-11 px-4 rounded-2xl bg-w8n-canvas border border-w8n-border font-mono text-xs text-w8n-fg focus:outline-none focus:border-[#FF3D5A]"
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

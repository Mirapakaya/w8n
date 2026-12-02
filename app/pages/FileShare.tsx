import React, { useState, useEffect, useRef } from 'react';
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
import { MelonMascot } from '../components/ui/MelonMascot';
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<'send' | 'receive'>('send');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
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
        color: { dark: '#e1e1e1', light: '#131313' },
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
      showToast(`Warp code ${data.code} ready`, 'success');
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
    <div className="flex flex-col items-center gap-4">
      <div className="switcher-parent">
        <div className="switcher" role="listbox">
          <button
            type="button"
            onClick={() => setActiveTab('send')}
            className={`button ${activeTab === 'send' ? 'active' : ''}`}
          >
            send file
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('receive')}
            className={`button ${activeTab === 'receive' ? 'active' : ''}`}
          >
            receive by 6-digit code
          </button>
        </div>
      </div>

      {activeTab === 'send' ? (
        uploadResult ? (
          <div className="w-full p-5 rounded-[18px] bg-[var(--button)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[12px] text-[var(--gray)]">
                  6-digit warp pickup code
                </div>
                <div
                  data-testid="warp-share-code"
                  className="text-3xl font-medium text-[var(--secondary)] tracking-wider tabular-nums"
                >
                  {uploadResult.code}
                </div>
              </div>
              <button
                type="button"
                className="button elevated"
                onClick={() => {
                  setUploadResult(null);
                  setSelectedFile(null);
                }}
              >
                <RotateCcw size={14} /> send another
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={uploadResult.shareUrl}
                onClick={(e) => e.currentTarget.select()}
                className="flex-1 h-10 px-3 rounded-[11px] bg-[var(--primary)] border border-[var(--input-border)] text-[12.5px] text-[var(--secondary)]"
              />
              <button
                type="button"
                className="button active"
                onClick={() => copyValue(uploadResult.shareUrl)}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>copy link</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpload} className="flex flex-col items-center gap-4 w-full">
            {/* Exact Cobalt FileReceiver.svelte */}
            <div className="open-file-container">
              <MelonMascot emotion={selectedFile ? 'fast' : 'question'} />
              <input
                id="warp-file-input"
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setSelectedFile(f);
                }}
              />
              <button
                type="button"
                className="button open-file-button"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="dashed-stroke">
                  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                    <rect width="100%" height="100%" fill="none" rx="24" ry="24" />
                  </svg>
                </div>
                <div className="open-file-icon">
                  <Upload size={28} />
                </div>
                <div className="open-file-text">
                  <div className="open-title">
                    {selectedFile ? selectedFile.name : 'choose a file or drag it here'}
                  </div>
                  <div className="subtext accept-list">
                    {selectedFile
                      ? `${formatBytes(selectedFile.size)} · ready to encrypt`
                      : 'up to 25 mb · client-side w8nz gzip + aes-256-gcm'}
                  </div>
                </div>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                className={`button ${enableE2ee ? 'active' : ''}`}
                onClick={() => setEnableE2ee((prev) => !prev)}
              >
                <Lock size={14} />
                <span>e2ee #fragment: {enableE2ee ? 'on' : 'off'}</span>
              </button>

              <button
                type="submit"
                className="button active"
                disabled={!selectedFile || isUploading}
              >
                <Upload size={14} />
                <span>
                  {isUploading ? 'encrypting...' : 'generate 6-digit warp code'}
                </span>
              </button>
            </div>
          </form>
        )
      ) : (
        <div className="w-full max-w-[560px] space-y-4">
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
              placeholder="enter 6-digit warp code..."
              className="flex-1 h-10 px-3.5 rounded-[11px] bg-[var(--button)] border border-[var(--input-border)] text-[13px] text-[var(--secondary)]"
            />
            <button type="submit" className="button active" disabled={isFetchingInfo}>
              <Search size={14} />
              <span>lookup</span>
            </button>
          </form>

          {remoteInfo && (
            <div className="p-4 rounded-[18px] bg-[var(--button)] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText size={18} />
                  <div>
                    <div className="text-[13.5px] font-medium">
                      {remoteInfo.fileName}
                    </div>
                    <div className="text-[11.5px] text-[var(--gray)]">
                      {formatBytes(remoteInfo.size)} · #{remoteInfo.code}
                    </div>
                  </div>
                </div>
                <span className="service-item">
                  <ShieldCheck size={13} /> verified
                </span>
              </div>

              {remoteInfo.encrypted && (
                <input
                  type="text"
                  value={lookupKey}
                  onChange={(e) => setLookupKey(e.target.value)}
                  placeholder="paste #fragment decryption key..."
                  className="w-full h-10 px-3 rounded-[11px] bg-[var(--primary)] border border-[var(--input-border)] text-[12px]"
                />
              )}

              <button
                type="button"
                className="button active w-full"
                onClick={handleDownload}
                disabled={isDownloading}
              >
                <Download size={14} />
                <span>
                  {remoteInfo.encrypted
                    ? 'decrypt & download file'
                    : 'download file'}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FileShare;

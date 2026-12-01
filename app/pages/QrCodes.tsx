import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Download,
  Share2,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import QRCode from 'qrcode';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

export const QrCodes: React.FC = () => {
  const { showToast } = useToast();
  const [template, setTemplate] = useState<'url' | 'wifi' | 'text'>('url');
  const [textInput, setTextInput] = useState('https://w8n.io/notes');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [errorLevel, setErrorLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [sharedUrl, setSharedUrl] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);

  const effectivePayload =
    template === 'wifi'
      ? `WIFI:T:WPA;S:${wifiSsid || 'w8n-network'};P:${wifiPass};;`
      : textInput || 'w8n';

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(effectivePayload, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: errorLevel,
      color: { dark: '#090A0D', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [effectivePayload, errorLevel]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `w8n-qr-${Date.now()}.png`;
    a.click();
    showToast('QR PNG downloaded locally', 'success');
  };

  const handleServerShare = async () => {
    setIsSharing(true);
    try {
      const res = await fetch('/api/v1/qr/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: effectivePayload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create share link');
      const fullUrl = `${window.location.origin}${data.url || `/api/v1/share/download/${data.code}`}`;
      setSharedUrl(fullUrl);
      showToast('96h share link generated', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Could not publish QR link', 'error');
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4">
        <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex items-center gap-2">
          <span className="text-[#10B981] font-semibold">100% Local Canvas Render</span>
          <span>·</span>
          <span>Zero External QR API Leakage</span>
          <span>·</span>
          <span>Optional 96h Share</span>
        </div>
        <h1 className="text-2xl font-display font-bold text-w8n-fg">
          QR Maker
        </h1>
        <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
          Generate high-contrast QR codes locally in your browser without leaking URLs or Wi-Fi credentials to third-party QR servers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6">
        {/* Left Configuration Column */}
        <div className="md:col-span-7 space-y-4">
          <div className="flex gap-2">
            {[
              { id: 'url', label: 'URL / Link' },
              { id: 'text', label: 'Plain Text' },
              { id: 'wifi', label: 'Wi-Fi Access' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTemplate(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  template === tab.id
                    ? 'bg-[#F43F5E]/15 border-[#F43F5E] text-[#F43F5E]'
                    : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {template === 'wifi' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-w8n-secondary mb-1">
                  Network SSID
                </label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="e.g. w8n-guest-5G"
                  className="w-full h-9 px-3 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] text-xs text-w8n-fg focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-w8n-secondary mb-1">
                  WPA2/WPA3 Password
                </label>
                <input
                  type="password"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  placeholder="Enter Wi-Fi passphrase (stays in browser)"
                  className="w-full h-9 px-3 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] text-xs text-w8n-fg focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <label
                htmlFor="qr-payload-input"
                className="block text-xs font-medium text-w8n-secondary mb-1.5"
              >
                QR Payload
              </label>
              <textarea
                id="qr-payload-input"
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Enter URL, key fingerprint, or text..."
                className="w-full p-3 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#F43F5E] font-mono text-xs text-w8n-fg focus:outline-none resize-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-w8n-secondary mb-1.5">
              Reed-Solomon Error Correction
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['L', 'M', 'Q', 'H'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setErrorLevel(lvl)}
                  className={`h-8 rounded-lg font-mono text-xs border transition-colors ${
                    errorLevel === lvl
                      ? 'bg-[#F43F5E]/15 border-[#F43F5E] text-[#F43F5E]'
                      : 'bg-w8n-canvas border-w8n-border text-w8n-secondary'
                  }`}
                >
                  Level {lvl}
                </button>
              ))}
            </div>
          </div>

          {sharedUrl && (
            <div className="p-3 rounded-lg bg-w8n-canvas border border-[#10B981]/40 space-y-1.5">
              <div className="text-[11px] font-mono text-[#10B981]">
                96-Hour Ephemeral PNG Link
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={sharedUrl}
                  className="flex-1 h-8 px-2.5 rounded bg-w8n-surface border border-w8n-border font-mono text-xs text-w8n-fg"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(sharedUrl);
                    setCopied(true);
                    showToast('QR link copied', 'success');
                    setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right Preview Column */}
        <div className="md:col-span-5 flex flex-col items-center justify-between p-4 rounded-xl bg-w8n-canvas border border-w8n-border">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Generated QR code"
              data-testid="qr-preview-img"
              className="w-48 h-48 rounded-lg border border-w8n-borderStrong shadow-md bg-white p-1"
            />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center text-xs text-w8n-muted">
              Rendering...
            </div>
          )}

          <div className="w-full space-y-2 mt-4">
            <Button variant="primary" fullWidth onClick={handleDownload}>
              <Download size={15} />
              <span>Download PNG Locally</span>
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onClick={handleServerShare}
              isLoading={isSharing}
            >
              <Share2 size={14} />
              <span>Create 96h Share Link</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QrCodes;

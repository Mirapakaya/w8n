import React, { useState, useEffect } from 'react';
import {
  Mail,
  Copy,
  Check,
  RefreshCw,
  Sparkles,
  Trash2,
  Inbox,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

interface MailMessage {
  id: string;
  from: { address: string; name?: string };
  subject: string;
  intro: string;
  text?: string;
  createdAt: string;
}

export const TempMail: React.FC = () => {
  const { showToast } = useToast();
  const [address, setAddress] = useState('');
  const [token, setToken] = useState('');
  const [mode, setMode] = useState<string>('initializing');
  const [messages, setMessages] = useState<MailMessage[]>([]);
  const [selectedMsg, setSelectedMsg] = useState<MailMessage | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [copied, setCopied] = useState(false);

  const initMailbox = async () => {
    setIsLoading(true);
    setSelectedMsg(null);
    try {
      const res = await fetch('/api/v1/mail/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate mailbox');
      setAddress(data.address);
      setToken(data.token);
      setMode(data.mode || 'local-sandbox');
      await fetchInbox(data.token);
    } catch (err: any) {
      showToast(err?.message || 'Mailbox initialization failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInbox = async (activeToken = token) => {
    if (!activeToken) return;
    try {
      const res = await fetch('/api/v1/mail/inbox', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const data = await res.json();
      const list: MailMessage[] = Array.isArray(data.messages)
        ? data.messages
        : [];
      setMessages(list);
      if (list.length > 0 && !selectedMsg) {
        setSelectedMsg(list[0]);
      }
    } catch {
      // Ignore transient poll errors
    }
  };

  const handleSimulateOtp = async () => {
    if (!token) return;
    setIsSimulating(true);
    try {
      const rand = new Uint32Array(1);
      window.crypto.getRandomValues(rand);
      const otpCode = 100000 + (rand[0] % 900000);
      const res = await fetch('/api/v1/mail/simulate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          from: 'auth-verify@w8n.io',
          subject: `Your verification code is ${otpCode}`,
          text: `Hello,\n\nYour one-time verification code for testing your disposable inbox is: ${otpCode}\n\nThis code expires in 10 minutes.\n\n— w8n Automated Verification Sandbox`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Simulation failed');
      await fetchInbox(token);
      if (data.message) setSelectedMsg(data.message);
      showToast(`Simulated OTP email (${otpCode}) delivered`, 'success');
    } catch (err: any) {
      showToast(err?.message || 'Could not simulate email', 'error');
    } finally {
      setIsSimulating(false);
    }
  };

  useEffect(() => {
    initMailbox();
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex flex-wrap items-center gap-x-2">
            <span className="text-[#F43F5E] font-semibold">Disposable Inbox</span>
            <span>·</span>
            <span>
              Provider: {mode === 'mail.tm' ? 'mail.tm Relay + Local Sandbox' : 'Local Ephemeral Sandbox'}
            </span>
            <span>·</span>
            <span>XSS Sanitized Viewer</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-w8n-fg">
            Burner Mail
          </h1>
          <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
            Receive one-time verification emails without exposing your personal address. Do not use disposable inboxes for high-value banking or sensitive recovery accounts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSimulateOtp}
            isLoading={isSimulating}
            data-testid="simulate-otp-btn"
          >
            <Sparkles size={14} className="text-[#10B981]" />
            <span>Simulate OTP Email</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={initMailbox}
            isLoading={isLoading}
          >
            <Trash2 size={14} />
            <span>New Address</span>
          </Button>
        </div>
      </div>

      {/* Active Address Bar */}
      <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-w8n-elevated border border-w8n-border flex items-center justify-center text-[#F43F5E] shrink-0">
            <Mail size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-w8n-muted">
              Active Disposable Address
            </div>
            <div
              data-testid="burner-email-address"
              className="font-mono text-sm sm:text-base font-bold text-w8n-fg truncate select-all"
            >
              {address || 'Allocating mailbox...'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fetchInbox(token)}
          >
            <RefreshCw size={14} /> Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!address}
            onClick={() => {
              navigator.clipboard.writeText(address);
              setCopied(true);
              showToast('Disposable email copied', 'success');
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied' : 'Copy Address'}</span>
          </Button>
        </div>
      </div>

      {/* Split Inbox & Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-w8n-surface border border-w8n-borderStrong rounded-xl overflow-hidden flex flex-col min-h-[340px]">
          <div className="px-4 py-3 bg-w8n-elevated border-b border-w8n-border flex items-center justify-between">
            <span className="text-xs font-semibold text-w8n-fg flex items-center gap-1.5">
              <Inbox size={14} className="text-[#F43F5E]" />
              Inbox ({messages.length})
            </span>
            <span className="text-[11px] font-mono text-w8n-muted">
              24h auto-purge
            </span>
          </div>

          <div className="divide-y divide-w8n-border overflow-y-auto flex-1">
            {messages.map((msg) => {
              const active = selectedMsg?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  onClick={() => setSelectedMsg(msg)}
                  className={`w-full text-left p-4 transition-colors ${
                    active ? 'bg-w8n-elevated' : 'hover:bg-w8n-elevated/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-mono text-[#F43F5E] truncate">
                      {msg.from?.address || 'sender@w8n.io'}
                    </span>
                    <span className="text-[10px] font-mono text-w8n-muted shrink-0">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-w8n-fg truncate">
                    {msg.subject}
                  </div>
                  <div className="text-[11px] text-w8n-secondary truncate mt-0.5">
                    {msg.intro}
                  </div>
                </button>
              );
            })}
            {messages.length === 0 && (
              <div className="p-8 text-center text-xs text-w8n-muted">
                No messages yet. Click "Simulate OTP Email" above to test instant delivery.
              </div>
            )}
          </div>
        </div>

        {/* Message Viewer */}
        <div className="lg:col-span-7 bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 flex flex-col justify-between min-h-[340px]">
          {selectedMsg ? (
            <div className="space-y-4">
              <div className="border-b border-w8n-border pb-3 space-y-1">
                <h2 className="text-base font-display font-bold text-w8n-fg">
                  {selectedMsg.subject}
                </h2>
                <div className="text-xs font-mono text-w8n-secondary flex flex-wrap items-center justify-between gap-2">
                  <span>From: {selectedMsg.from?.address}</span>
                  <span>
                    {new Date(selectedMsg.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-w8n-canvas border border-w8n-border font-mono text-xs sm:text-sm text-w8n-fg whitespace-pre-wrap leading-relaxed">
                {selectedMsg.text || selectedMsg.intro}
              </div>
            </div>
          ) : (
            <div className="m-auto text-center text-xs text-w8n-muted">
              Select a message from the inbox to inspect its plaintext content.
            </div>
          )}

          <div className="mt-6 pt-3 border-t border-w8n-border flex items-center gap-2 text-[11px] font-mono text-w8n-muted">
            <ShieldAlert size={14} className="text-amber-400 shrink-0" />
            <span>
              Remote tracking pixels and external HTML scripts are blocked by default.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TempMail;

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import {
  MessageSquare,
  Send,
  Lock,
  Copy,
  Check,
  Trash2,
  LogOut,
  ShieldCheck,
  KeyRound,
  Paperclip,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import {
  encryptWithPassphrase,
  decryptWithPassphrase,
  csprngCode,
} from '../src/lib/crypto.js';

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  encrypted?: boolean;
  iv?: string;
  timestamp: number;
  fileUrl?: string;
  fileName?: string;
}

export const TempChat: React.FC = () => {
  const { roomId: paramRoom } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [inRoom, setInRoom] = useState(false);
  const [roomCode, setRoomCode] = useState(paramRoom || '');
  const [alias, setAlias] = useState(() => `anon-${csprngCode(4).toLowerCase()}`);
  const [passphrase, setPassphrase] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const passphraseRef = useRef(passphrase);
  const roomRef = useRef(roomCode);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    passphraseRef.current = passphrase;
  }, [passphrase]);

  useEffect(() => {
    roomRef.current = roomCode;
  }, [roomCode]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const joinRoom = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const targetRoom =
      roomCode.trim() || csprngCode(8).toLowerCase();
    setRoomCode(targetRoom);

    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    const s = io(window.location.origin, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = s;

    s.on('connect', () => {
      s.emit('join-room', targetRoom);
      setInRoom(true);
      setMessages([
        {
          id: 'sys-init',
          sender: 'w8n-system',
          text: passphrase.trim()
            ? `Joined room #${targetRoom} with PBKDF2-SHA256 + AES-256-GCM passphrase encryption active.`
            : `Joined ephemeral room #${targetRoom}. Add a shared passphrase in the header to enable client-side E2EE.`,
          timestamp: Date.now(),
        },
      ]);
    });

    s.on('chat-msg', async (payload: any) => {
      let display = payload.text || '';
      if (payload.encrypted && payload.iv) {
        if (passphraseRef.current) {
          try {
            display = await decryptWithPassphrase(
              payload.text,
              payload.iv,
              passphraseRef.current,
              roomRef.current
            );
          } catch {
            display = '[Encrypted message — passphrase mismatch]';
          }
        } else {
          display = '[Encrypted message — enter room passphrase to decrypt]';
        }
      }
      setMessages((prev) => [
        ...prev,
        {
          id: payload.id || `${Date.now()}-${csprngCode(6)}`,
          sender: payload.sender || 'peer',
          text: display,
          encrypted: Boolean(payload.encrypted),
          timestamp: payload.timestamp || Date.now(),
          fileUrl: payload.fileUrl,
          fileName: payload.fileName,
        },
      ]);
    });

    s.on('room-nuked', () => {
      setMessages([]);
      showToast('Room transcript wiped by participant', 'warning');
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !socketRef.current) return;
    const rawText = draft.trim();
    setDraft('');

    const msgId = `${Date.now()}-${csprngCode(6)}`;
    let wireText = rawText;
    let iv = '';
    let isEncrypted = false;

    if (passphrase.trim()) {
      const enc = await encryptWithPassphrase(
        rawText,
        passphrase.trim(),
        roomCode
      );
      wireText = enc.ciphertextB64;
      iv = enc.ivB64;
      isEncrypted = true;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: msgId,
        sender: `${alias} (you)`,
        text: rawText,
        encrypted: isEncrypted,
        timestamp: Date.now(),
      },
    ]);

    socketRef.current.emit('chat-msg', {
      room: roomCode,
      id: msgId,
      sender: alias,
      text: wireText,
      encrypted: isEncrypted,
      iv: iv || undefined,
      timestamp: Date.now(),
    });
  };

  const handleFileShare = async (file: File) => {
    if (!socketRef.current) return;
    setIsUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/v1/share/send', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'File upload failed');

      const canonicalUrl = `/api/v1/share/download/${data.code}`;
      const msgId = `file-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: msgId,
          sender: `${alias} (you)`,
          text: `Shared file: ${file.name} (Warp #${data.code})`,
          fileUrl: canonicalUrl,
          fileName: file.name,
          timestamp: Date.now(),
        },
      ]);
      socketRef.current.emit('chat-msg', {
        room: roomCode,
        id: msgId,
        sender: alias,
        text: `Shared file: ${file.name} (Warp #${data.code})`,
        fileUrl: canonicalUrl,
        fileName: file.name,
        timestamp: Date.now(),
      });
    } catch (err: any) {
      showToast(err?.message || 'File attach failed', 'error');
    } finally {
      setIsUploadingFile(false);
    }
  };

  const handleWipeRoom = () => {
    setMessages([]);
    if (socketRef.current) {
      socketRef.current.emit('nuke-room', roomCode);
    }
    showToast('Room transcript wiped for all connected peers', 'info');
  };

  const handleLeave = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setInRoom(false);
    setMessages([]);
    navigate('/chat');
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-w8n-border pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex flex-wrap items-center gap-x-2">
            <span className="text-[#10B981] font-semibold">
              PBKDF2-SHA256 + AES-256-GCM Room Key
            </span>
            <span>·</span>
            <span>Room Membership Enforced</span>
            <span>·</span>
            <span>Zero Server History</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-w8n-fg">
            Secret Chat
          </h1>
          <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
            Ephemeral real-time rooms. Set an optional shared passphrase so every message is encrypted client-side before traversing the relay.
          </p>
        </div>
      </div>

      {!inRoom ? (
        <form
          onSubmit={joinRoom}
          className="bg-w8n-canvas border border-w8n-border rounded-3xl p-6 space-y-5 max-w-xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-w8n-secondary mb-1.5">
                Room Identifier
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                placeholder="Leave blank to auto-generate..."
                className="w-full h-10 px-3 rounded-2xl bg-w8n-canvas border border-w8n-border focus:border-[#FF3D5A] font-mono text-xs text-w8n-fg focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-w8n-secondary mb-1.5">
                Ephemeral Alias
              </label>
              <input
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl bg-w8n-canvas border border-w8n-border focus:border-[#FF3D5A] font-mono text-xs text-w8n-fg focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-w8n-secondary mb-1.5">
              Client-Side E2EE Passphrase (Optional, Recommended)
            </label>
            <div className="flex items-center gap-2">
              <KeyRound size={15} className="text-[#10B981] shrink-0" />
              <input
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Shared secret passphrase (never sent to server)..."
                className="w-full h-10 px-3 rounded-2xl bg-w8n-canvas border border-w8n-border focus:border-[#FF3D5A] font-mono text-xs text-w8n-fg focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-w8n-muted mt-1.5">
              Derives a 256-bit AES-GCM key via 100,000 PBKDF2-SHA256 iterations bound to the room ID.
            </p>
          </div>

          <Button type="submit" variant="primary" data-testid="join-chat-btn">
            <MessageSquare size={15} />
            <span>Launch Ephemeral Room</span>
          </Button>
        </form>
      ) : (
        <div
          style={{
            height: 'clamp(420px, calc(var(--app-vh, 100dvh) - 250px), 780px)',
          }}
          className="bg-w8n-canvas border border-w8n-border rounded-2xl overflow-hidden flex flex-col"
        >
          {/* Active Room Top Bar */}
          <div className="px-4 py-3 bg-w8n-elevated border-b border-w8n-border flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold text-w8n-fg">
                Room #{roomCode}
              </span>
              {passphrase.trim() ? (
                <span className="text-[11px] font-mono text-[#10B981] flex items-center gap-1">
                  <Lock size={12} /> Passphrase E2EE Active
                </span>
              ) : (
                <span className="text-[11px] font-mono text-amber-400">
                  Relay Mode (No Passphrase)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const invite = `${window.location.origin}/chat/${roomCode}`;
                  navigator.clipboard.writeText(invite);
                  setCopied(true);
                  showToast('Room invite link copied', 'success');
                  setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>Invite</span>
              </Button>
              <Button variant="danger" size="sm" onClick={handleWipeRoom}>
                <Trash2 size={13} /> Wipe
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLeave}>
                <LogOut size={13} />
              </Button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-w8n-canvas/50">
            {messages.map((m) => {
              const isSys = m.sender === 'w8n-system';
              const isMe = m.sender.includes('(you)');
              if (isSys) {
                return (
                  <div
                    key={m.id}
                    className="text-center text-[11px] font-mono text-w8n-muted py-1"
                  >
                    {m.text}
                  </div>
                );
              }
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    isMe ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-w8n-muted mb-1">
                    <span>{m.sender}</span>
                    {m.encrypted && (
                      <ShieldCheck size={11} className="text-[#10B981]" />
                    )}
                  </div>
                  <div
                    className={`max-w-md px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      isMe
                        ? 'bg-[#E54858] text-white'
                        : 'bg-w8n-elevated border border-w8n-borderStrong text-w8n-fg'
                    }`}
                  >
                    <div>{m.text}</div>
                    {m.fileUrl && (
                      <a
                        href={m.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-block font-mono text-xs underline"
                      >
                        Download {m.fileName || 'Attachment'}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Message Input Bar */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-w8n-surface border-t border-w8n-border flex items-center gap-2"
          >
            <label
              className="h-10 w-10 rounded-xl bg-w8n-elevated border border-w8n-border hover:border-[#E54858] flex items-center justify-center text-w8n-secondary hover:text-w8n-fg cursor-pointer shrink-0 transition-colors"
              title="Share file in room"
            >
              <input
                type="file"
                className="hidden"
                disabled={isUploadingFile}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileShare(f);
                }}
              />
              <Paperclip size={15} />
            </label>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                passphrase.trim()
                  ? 'Type message (encrypted with AES-256-GCM)...'
                  : 'Type ephemeral message...'
              }
              className="flex-1 h-10 px-3.5 rounded-xl bg-w8n-canvas border border-w8n-border focus:border-[#E54858] text-xs sm:text-sm text-w8n-fg focus:outline-none"
            />
            <Button type="submit" variant="primary">
              <Send size={15} />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </div>
      )}
    </div>
  );
};

export default TempChat;

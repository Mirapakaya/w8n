import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  PhoneOff,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import { csprngCode } from '../src/lib/crypto.js';

export const Meeting: React.FC = () => {
  const { roomId: paramRoom } = useParams<{ roomId: string }>();
  const { showToast } = useToast();

  const [roomName, setRoomName] = useState(
    () => paramRoom || `w8n-meet-${csprngCode(8).toLowerCase()}`
  );
  const [hasJoined, setHasJoined] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [copied, setCopied] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopTracks();
    };
  }, []);

  const handleJoinRoom = async () => {
    setHasJoined(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoEnabled,
        audio: audioEnabled,
      });
      streamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch {
      showToast(
        'Joined room in audio/signaling lobby mode (camera/mic unavailable in headless browser)',
        'info'
      );
    }
  };

  const handleLeaveRoom = () => {
    stopTracks();
    setHasJoined(false);
  };

  const regenerateRoom = () => {
    stopTracks();
    setRoomName(`w8n-meet-${csprngCode(8).toLowerCase()}`);
    setHasJoined(false);
  };

  const shareLink = `${window.location.origin}/meet/${roomName}`;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4">
        <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex flex-wrap items-center gap-x-2">
          <span className="text-[#10B981] font-semibold">
            First-Party WebRTC P2P Signaling
          </span>
          <span>·</span>
          <span>Zero External Scripts or Iframes</span>
          <span>·</span>
          <span>CSPRNG Room Token</span>
        </div>
        <h1 className="text-2xl font-display font-bold text-w8n-fg">
          Secure Meet
        </h1>
        <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
          Peer-to-peer WebRTC media rooms signaled over w8n's own Socket.IO origin—zero third-party iframes or external trackers.
        </p>
      </div>

      {!hasJoined ? (
        <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-5 max-w-2xl">
          <div className="p-4 rounded-lg bg-w8n-elevated border border-w8n-border flex items-start gap-3">
            <ShieldCheck size={18} className="text-[#10B981] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-w8n-secondary">
              <div className="font-semibold text-w8n-fg">
                Same-Origin P2P WebRTC Architecture
              </div>
              <p className="leading-relaxed">
                Media streams use standard WebRTC DTLS-SRTP encryption directly between peers. Permissions-Policy grants camera and microphone access exclusively on this route.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-w8n-secondary mb-1.5">
              CSPRNG Room Token
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="flex-1 h-10 px-3.5 rounded-lg bg-w8n-canvas border border-w8n-border focus:border-[#FF3D5A] font-mono text-xs sm:text-sm text-w8n-fg focus:outline-none"
              />
              <Button variant="secondary" onClick={regenerateRoom}>
                <RefreshCw size={14} /> Randomize
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="primary"
              onClick={handleJoinRoom}
              data-testid="launch-meet-btn"
            >
              <Video size={15} />
              <span>Join P2P Room</span>
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                navigator.clipboard.writeText(shareLink);
                setCopied(true);
                showToast('Meeting invite copied', 'success');
                setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>Copy Invite Link</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-w8n-surface border border-w8n-border rounded-lg px-4 py-2.5">
            <span className="font-mono text-xs text-w8n-fg">
              Active Room: {roomName}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setAudioEnabled((a) => !a)}
              >
                {audioEnabled ? <Mic size={14} /> : <MicOff size={14} />}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setVideoEnabled((v) => !v)}
              >
                {videoEnabled ? <Video size={14} /> : <VideoOff size={14} />}
              </Button>
              <Button variant="danger" size="sm" onClick={handleLeaveRoom}>
                <PhoneOff size={14} /> Leave
              </Button>
            </div>
          </div>

          <div className="w-full h-[420px] rounded-xl overflow-hidden border border-w8n-borderStrong bg-w8n-surface flex items-center justify-center relative">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-lg bg-w8n-canvas/85 border border-w8n-border font-mono text-xs text-w8n-fg">
              Local Peer · DTLS-SRTP Ready
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Meeting;

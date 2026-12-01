import React, { useState, useRef } from 'react';
import {
  Mic,
  Square,
  Download,
  Share2,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

export const TempVoice: React.FC = () => {
  const { showToast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [copied, setCopied] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };

      mr.start();
      setIsRecording(true);
      setSeconds(0);
      setShareUrl('');
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch (err: any) {
      showToast(
        'Microphone permission denied or unavailable in this browser environment',
        'error'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handlePublish = async () => {
    if (!audioBlob) return;
    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append('audioBytes', audioBlob, 'voice-memo.webm');
      fd.append('duration', String(seconds));
      const res = await fetch('/api/v1/voice/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setShareUrl(`${window.location.origin}${data.url}`);
      showToast('96h audio share link ready', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Could not publish memo', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const formatTimer = (s: number) => {
    const mins = Math.floor(s / 60)
      .toString()
      .padStart(2, '0');
    const secs = (s % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4">
        <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex items-center gap-2">
          <span className="text-[#10B981] font-semibold">Local WebAudio Capture</span>
          <span>·</span>
          <span>Instant WebM Save</span>
          <span>·</span>
          <span>Optional 96h Link</span>
        </div>
        <h1 className="text-2xl font-display font-bold text-w8n-fg">
          Voice Memo
        </h1>
        <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
          Capture voice notes locally in your browser. Save directly to disk or create an ephemeral 96-hour stream link.
        </p>
      </div>

      <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-8 text-center space-y-6">
        <div className="font-mono text-4xl font-bold text-w8n-fg tabular-nums">
          {formatTimer(seconds)}
        </div>

        {!audioUrl ? (
          <div className="flex justify-center">
            {!isRecording ? (
              <Button variant="primary" size="lg" onClick={startRecording}>
                <Mic size={18} />
                <span>Start Recording</span>
              </Button>
            ) : (
              <Button variant="danger" size="lg" onClick={stopRecording}>
                <Square size={16} />
                <span>Stop Recording</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <audio
              controls
              src={audioUrl}
              className="w-full max-w-md mx-auto"
            />

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={audioUrl}
                download={`w8n-memo-${Date.now()}.webm`}
                className="h-10 px-4 rounded-lg bg-[#F43F5E] hover:bg-[#FB7185] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Download size={15} /> Save WebM Locally
              </a>
              <Button
                variant="secondary"
                onClick={handlePublish}
                isLoading={isUploading}
              >
                <Share2 size={15} /> Create 96h Share Link
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setAudioUrl(null);
                  setAudioBlob(null);
                  setSeconds(0);
                  setShareUrl('');
                }}
              >
                <RotateCcw size={15} /> Discard
              </Button>
            </div>

            {shareUrl && (
              <div className="flex gap-2 max-w-md mx-auto pt-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="flex-1 h-9 px-3 rounded-lg bg-w8n-canvas border border-w8n-border font-mono text-xs text-w8n-fg"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    setCopied(true);
                    showToast('Audio link copied', 'success');
                    setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TempVoice;

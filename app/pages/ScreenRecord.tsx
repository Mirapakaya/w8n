import React, { useState, useRef } from 'react';
import {
  MonitorPlay,
  Square,
  Download,
  Share2,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

export const ScreenRecord: React.FC = () => {
  const { showToast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [copied, setCopied] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const startCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      const mr = new MediaRecorder(stream);
      recorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setVideoBlob(blob);
        setVideoUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        setIsRecording(false);
      };

      stream.getVideoTracks()[0].onended = () => {
        if (mr.state !== 'inactive') mr.stop();
      };

      mr.start();
      setIsRecording(true);
      setShareUrl('');
    } catch {
      showToast('Screen capture cancelled or unsupported in this viewport', 'warning');
    }
  };

  const stopCapture = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handlePublish = async () => {
    if (!videoBlob) return;
    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append('videoBytes', videoBlob, 'screen-capture.webm');
      const res = await fetch('/api/v1/screen/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setShareUrl(`${window.location.origin}${data.url}`);
      showToast('96h video share link generated', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to upload screen recording', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4">
        <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex items-center gap-2">
          <span className="text-[#10B981] font-semibold">Native getDisplayMedia</span>
          <span>·</span>
          <span>Local WebM Capture</span>
          <span>·</span>
          <span>Zero Watermarks</span>
        </div>
        <h1 className="text-2xl font-display font-bold text-w8n-fg">
          Screen Rec
        </h1>
        <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
          Record a window, browser tab, or display directly in RAM without extensions. Save locally or create an ephemeral 96-hour playback link.
        </p>
      </div>

      <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-8 text-center space-y-6">
        {!videoUrl ? (
          <div className="py-8 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-w8n-elevated border border-w8n-border flex items-center justify-center text-[#F43F5E] mx-auto">
              <MonitorPlay size={24} />
            </div>
            <p className="text-xs text-w8n-secondary max-w-md mx-auto">
              Click below to choose a tab, application window, or entire monitor to record.
            </p>
            <div>
              {!isRecording ? (
                <Button variant="primary" size="lg" onClick={startCapture}>
                  <MonitorPlay size={17} />
                  <span>Select Screen & Record</span>
                </Button>
              ) : (
                <Button variant="danger" size="lg" onClick={stopCapture}>
                  <Square size={16} />
                  <span>Stop Screen Capture</span>
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <video
              controls
              src={videoUrl}
              className="w-full max-h-[420px] rounded-lg border border-w8n-borderStrong bg-black mx-auto"
            />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={videoUrl}
                download={`w8n-screen-${Date.now()}.webm`}
                className="h-10 px-4 rounded-lg bg-[#F43F5E] hover:bg-[#FB7185] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Download size={15} /> Save WebM Locally
              </a>
              <Button
                variant="secondary"
                onClick={handlePublish}
                isLoading={isUploading}
              >
                <Share2 size={15} /> Create 96h Link
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setVideoUrl(null);
                  setVideoBlob(null);
                  setShareUrl('');
                }}
              >
                <RotateCcw size={15} /> Record Again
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
                    showToast('Video link copied', 'success');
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

export default ScreenRecord;

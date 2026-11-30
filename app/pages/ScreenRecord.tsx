import React, { useState, useRef } from 'react';
import { Monitor, Download, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';

const Sec: React.FC<{ title: string }> = ({ title }) => (
  <div className="px-5 pb-1.5 pt-5 text-[10px] font-[700] text-[#75757e] dark:text-[#818181] uppercase tracking-[0.15em]">{title}</div>
);
const Group: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white dark:bg-[#191919] rounded-[11px] overflow-hidden mx-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">{children}</div>
);

export const ScreenRecord: React.FC = () => {
  const [recording, setRecording] = useState(false);
  const [videoURL, setVideoURL]   = useState('');
  const [stream, setStream]       = useState<MediaStream | null>(null);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks        = useRef<Blob[]>([]);
  const videoRef      = useRef<HTMLVideoElement>(null);

  const startCapture = async () => {
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      setStream(display);
      if (videoRef.current) videoRef.current.srcObject = display;
      mediaRecorder.current = new MediaRecorder(display);
      chunks.current = [];
      mediaRecorder.current.ondataavailable = e => { if (e.data.size > 0) chunks.current.push(e.data); };
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: 'video/webm' });
        setVideoURL(URL.createObjectURL(blob));
        display.getTracks().forEach(t => t.stop());
        setStream(null); setRecording(false);
        const fd = new FormData();
        fd.append('file', blob, `screen-${Date.now()}.webm`);
        api.fetch('/api/screenrec/save', { method: 'POST', body: fd }).catch(() => {});
      };
      display.getVideoTracks()[0].onended = () => {
        if (mediaRecorder.current?.state !== 'inactive') mediaRecorder.current?.stop();
      };
      mediaRecorder.current.start();
      setRecording(true);
    } catch {}
  };

  const stopCapture = () => mediaRecorder.current?.stop();

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="max-w-2xl mx-auto pt-5 pb-8 w-full">
        <div className="mx-5 mb-4">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Screen Rec</h1>
        </div>

        {/* Preview */}
        <div className="mx-4 mb-5">
          <div className="bg-black aspect-video rounded-[11px] overflow-hidden relative shadow-[0_0_0_1px_rgba(0,0,0,0.1)_inset]">
            {!stream && !videoURL && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-[#383838]">
                <Monitor size={36} className="mb-3 opacity-30" strokeWidth={1.5} />
                <p className="text-[12px] font-[500] text-[#818181]">Preview appears here</p>
              </div>
            )}
            {stream    && <video ref={videoRef} autoPlay muted  className="w-full h-full object-contain" />}
            {videoURL  && <video src={videoURL} controls        className="w-full h-full object-contain" />}
            {recording && (
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/70 rounded-full px-3 py-1">
                <div className="w-2 h-2 rounded-full bg-[#ed2236] animate-pulse" />
                <span className="text-[10px] font-[700] text-white uppercase tracking-[0.12em]">REC</span>
              </div>
            )}
          </div>
        </div>

        {!videoURL ? (
          <>
            <Sec title="Controls" />
            <Group>
              {!recording ? (
                <div onClick={startCapture} className="flex items-center justify-between pl-4 pr-4 h-[52px] cursor-pointer active:bg-[rgba(0,0,0,0.03)] dark:active:bg-[rgba(255,255,255,0.03)] transition-colors">
                  <span className="text-[14px] font-[500] text-[#2f8af9] dark:text-[#2a7ce1]">Start Recording</span>
                  <div className="w-5 h-5 rounded-full border-[2px] border-[#adadb7] dark:border-[#383838]" />
                </div>
              ) : (
                <div onClick={stopCapture} className="flex items-center justify-between pl-4 pr-4 h-[52px] cursor-pointer active:bg-[rgba(0,0,0,0.03)] dark:active:bg-[rgba(255,255,255,0.03)] transition-colors">
                  <span className="text-[14px] font-[500] text-[#ed2236]">Stop Recording</span>
                  <div className="w-5 h-5 rounded-full border-[2px] border-[#ed2236] flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-[#ed2236] rounded-[2px]" />
                  </div>
                </div>
              )}
            </Group>
          </>
        ) : (
          <>
            <Sec title="Actions" />
            <Group>
              <a href={videoURL} download={`screen-${Date.now()}.webm`} className="block">
                <div className="flex items-center justify-between pl-4 pr-4 h-[52px] cursor-pointer active:bg-[rgba(0,0,0,0.03)] dark:active:bg-[rgba(255,255,255,0.03)] border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)] transition-colors">
                  <span className="text-[14px] font-[500] text-[#2f8af9] dark:text-[#2a7ce1]">Save to Device</span>
                  <Download size={16} className="text-[#2f8af9] dark:text-[#2a7ce1]" />
                </div>
              </a>
              <div onClick={() => { setVideoURL(''); setStream(null); }} className="flex items-center justify-between pl-4 pr-4 h-[52px] cursor-pointer active:bg-[rgba(0,0,0,0.03)] dark:active:bg-[rgba(255,255,255,0.03)] transition-colors">
                <span className="text-[14px] font-[500] text-[#ed2236]">Delete</span>
                <Trash2 size={16} className="text-[#ed2236]" />
              </div>
            </Group>
          </>
        )}
      </div>
    </div>
  );
};

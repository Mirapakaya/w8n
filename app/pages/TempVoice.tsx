import React, { useState, useRef } from 'react';
import { Button } from '../components/ui/Button';
import { Mic, Download } from 'lucide-react';
import { api } from '../services/api';

export const TempVoice: React.FC = () => {
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL]   = useState('');
  const [duration, setDuration]   = useState(0);
  const [transcript, setTranscript] = useState('');

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks        = useRef<Blob[]>([]);
  const timerRef      = useRef<number | null>(null);
  const canvasRef     = useRef<HTMLCanvasElement>(null);
  const audioCtx      = useRef<AudioContext | null>(null);
  const analyser      = useRef<AnalyserNode | null>(null);
  const dataArr       = useRef<Uint8Array | null>(null);
  const rafId         = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  const drawVisualizer = () => {
    const canvas = canvasRef.current;
    if (!canvas || !analyser.current || !dataArr.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const draw = () => {
      rafId.current = requestAnimationFrame(draw);
      analyser.current!.getByteFrequencyData(dataArr.current!);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barW = 3, gap = 2;
      const totalW = dataArr.current!.length * (barW + gap);
      let x = (canvas.width - totalW) / 2;
      for (let i = 0; i < dataArr.current!.length; i++) {
        const pct = dataArr.current![i] / 255;
        const barH = Math.max(3, canvas.height * pct * 0.75);
        ctx.fillStyle = '#ed2236';
        ctx.beginPath();
        ctx.roundRect(x, (canvas.height - barH) / 2, barW, barH, 1.5);
        ctx.fill();
        x += barW + gap;
      }
    };
    draw();
  };

  const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, sampleRate: 44100 } });
      mediaRecorder.current  = new MediaRecorder(stream);
      chunks.current         = [];
      mediaRecorder.current.ondataavailable = e => chunks.current.push(e.data);
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: 'audio/webm' });
        setAudioURL(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());
        if (rafId.current) cancelAnimationFrame(rafId.current);
        const fd = new FormData();
        fd.append('file', blob, `voice-${Date.now()}.webm`);
        api.fetch('/api/voice/save', { method: 'POST', body: fd })
          .then(r => r.json())
          .then(d => { if (d.transcription) setTranscript(p => p + '\n\n' + d.transcription); })
          .catch(() => {});
      };
      audioCtx.current = new AudioContext();
      const src = audioCtx.current.createMediaStreamSource(stream);
      analyser.current = audioCtx.current.createAnalyser();
      analyser.current.fftSize = 64;
      src.connect(analyser.current);
      dataArr.current = new Uint8Array(analyser.current.frequencyBinCount);
      drawVisualizer();
      mediaRecorder.current.start();
      setRecording(true);
      setDuration(0);
      timerRef.current = window.setInterval(() => setDuration(p => p + 1), 1000);
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SR) {
        const r = new SR();
        r.continuous = true; r.interimResults = true;
        r.onresult = (ev: any) => {
          let final = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            if (ev.results[i].isFinal) final += ev.results[i][0].transcript;
          }
          if (final) setTranscript(p => p + ' ' + final);
        };
        r.start();
        recognitionRef.current = r;
      }
    } catch { toast && toast.error ? toast.error("Microphone","Please allow microphone access in your browser settings, then reload.") : console.error("Microphone denied"); }
  };

  const stopRecording = () => {
    mediaRecorder.current?.stop();
    recognitionRef.current?.stop();
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
        <div className="text-[10px] font-[700] uppercase tracking-[0.2em] text-[#adadb7] dark:text-[#383838] mb-6">
          {recording ? '● REC' : 'READY'}
        </div>

        <div className="text-[64px] font-[200] font-mono tabular-nums tracking-tighter text-[#0f0f0f] dark:text-[#e1e1e1] mb-10 leading-none">
          {fmt(duration)}
        </div>

        <div className="w-full h-24 mb-10 relative flex items-center justify-center">
          <canvas ref={canvasRef} width={280} height={96} className="w-full max-w-[280px]" />
          {!recording && !audioURL && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-full max-w-[280px] h-px bg-[rgba(0,0,0,0.08)] dark:bg-[rgba(255,255,255,0.08)]" />
            </div>
          )}
        </div>

        <div className="flex items-center gap-8">
          {!recording ? (
            <button onClick={startRecording}
              className="w-[72px] h-[72px] rounded-full bg-white dark:bg-[#191919] shadow-[0_0_0_1px_rgba(0,0,0,0.08)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] flex items-center justify-center active:scale-95 transition-all group">
              <div className="w-12 h-12 bg-[#ed2236] rounded-full group-hover:scale-90 transition-transform" />
            </button>
          ) : (
            <button onClick={stopRecording}
              className="w-[72px] h-[72px] rounded-full bg-white dark:bg-[#191919] shadow-[0_0_0_1px_rgba(0,0,0,0.08)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] flex items-center justify-center active:scale-95 transition-all">
              <div className="w-[22px] h-[22px] bg-[#ed2236] rounded-[4px]" />
            </button>
          )}
        </div>
      </div>

      {audioURL && (
        <div className="bg-white dark:bg-[#191919] rounded-t-[20px] shadow-[0_-4px_24px_rgba(0,0,0,0.08)] border-t border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] p-5 pb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-[15px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1]">Recording</h2>
            <span className="text-[11px] text-[#adadb7] font-mono">{fmt(duration)}</span>
          </div>
          <div className="bg-[#f4f4f4] dark:bg-[#0a0a0a] p-3 rounded-[9px] mb-4 shadow-[0_0_0_1px_rgba(0,0,0,0.05)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.05)_inset]">
            <audio src={audioURL} controls className="w-full h-8" />
          </div>
          {transcript && (
            <div className="bg-[#f4f4f4] dark:bg-[#0a0a0a] p-4 rounded-[9px] mb-4 shadow-[0_0_0_1px_rgba(0,0,0,0.05)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.05)_inset]">
              <div className="text-[10px] font-[700] uppercase tracking-[0.12em] text-[#adadb7] mb-2">Transcript</div>
              <p className="text-[13px] text-[#75757e] dark:text-[#818181] leading-relaxed">{transcript}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <a href={audioURL} download={`KAC-VOICE-${Date.now()}.webm`} className="block">
              <Button className="w-full gap-2"><Download size={15} /> Save</Button>
            </a>
            <Button variant="secondary" onClick={() => { setAudioURL(''); setDuration(0); setTranscript(''); }}>
              Discard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

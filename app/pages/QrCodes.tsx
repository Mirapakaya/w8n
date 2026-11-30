import React, { useState } from 'react';
import { QrCode, Download } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';

const Sec: React.FC<{ title: string }> = ({ title }) => (
  <div className="px-5 pb-1.5 pt-5 text-[10px] font-[700] text-[#75757e] dark:text-[#818181] uppercase tracking-[0.15em]">{title}</div>
);

export const QrCodes: React.FC = () => {
  const [text, setText] = useState('');
  const [img, setImg]   = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    const timer = setTimeout(async () => {
      if (!text) { setImg(''); return; }
      setLoading(true);
      try {
        const qrUrl  = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(text)}`;
        const blob   = await (await fetch(qrUrl)).blob();
        const fd     = new FormData();
        fd.append('file', blob, 'qrcode.png');
        fd.append('text', text);
        const res  = await api.fetch('/api/qr/save', { method:'POST', body: fd });
        const data = await res.json();
        if (data.downloadLink) setImg(`${window.location.origin}${data.downloadLink}`);
      } catch {}
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="max-w-2xl mx-auto pt-5 pb-8 w-full">
        <div className="mx-5 mb-4">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">QR Maker</h1>
          <p className="text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mt-0.5">Turn any text into a scannable code.</p>
        </div>

        <Sec title="Input" />
        <div className="mx-4 mb-2">
          <div className="bg-white dark:bg-[#191919] rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] p-4 focus-within:shadow-[0_0_0_2px_#2f8af9_inset] transition-shadow">
            <input
              className="w-full bg-transparent outline-none text-[14px] text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7]"
              placeholder="URL, text, Wi-Fi, contact…"
              value={text}
              onChange={e => setText(e.target.value)}
            />
          </div>
        </div>

        <Sec title="Result" />
        <div className="mx-4">
          <div className="bg-white dark:bg-[#191919] rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] p-8 flex flex-col items-center justify-center min-h-[280px]">
            {loading ? (
              <div className="text-[12.5px] font-[500] text-[#adadb7] animate-pulse">Generating…</div>
            ) : img ? (
              <>
                <img src={img} className="w-48 h-48 mb-6 rounded-[9px] border border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.08)]" alt="QR code" />
                <a href={img} download="KAC-QR.png" className="w-full max-w-[200px]">
                  <Button className="w-full gap-2"><Download size={14}/> Save Image</Button>
                </a>
              </>
            ) : (
              <div className="text-center text-[#adadb7] dark:text-[#383838]">
                <QrCode size={48} strokeWidth={1} className="mx-auto mb-3 opacity-50" />
                <p className="text-[12.5px] font-[500]">Type something above.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

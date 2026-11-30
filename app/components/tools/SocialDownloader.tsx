import React, { useState } from 'react';
import { Download, Globe, Loader2, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { BottomSheet } from '../ui/BottomSheet';

export const SocialDownloader = () => {
  const [url, setUrl]     = useState('');
  const [format, setFormat] = useState('video');
  const [loading, setLoading] = useState(false);
  const [prevLoading, setPrevLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError]   = useState('');
  const [showErr, setShowErr] = useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => {
      if (url && (url.includes('http') || url.includes('www'))) preview();
    }, 800);
    return () => clearTimeout(t);
  }, [url]);

  const preview = async () => {
    setPrevLoading(true);
    try {
      const res  = await api.fetch('/api/social', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action:'preview', url }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult({ ...data, isPreview: true });
    } catch {}
    setPrevLoading(false);
  };

  const download = async () => {
    if (!url) return;
    setLoading(true);
    try {
      const res  = await api.fetch('/api/social', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action:'download', url, format }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      // Server streams file directly, url is already correct
      setResult({ ...data, isPreview: false });
    } catch (e: any) { setError(e.message || 'Download failed. Try a different URL or format.'); setShowErr(true); }
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="p-4 max-w-2xl mx-auto w-full">
        <BottomSheet isOpen={showErr} onClose={() => setShowErr(false)} title="Error">
          <div className="p-4 bg-[#ed2236]/10 text-[#ed2236] rounded-[9px] flex items-center gap-2.5 text-[13px] font-[500]">
            <AlertCircle size={16}/> {error}
          </div>
          <button onClick={() => setShowErr(false)} className="w-full mt-4 py-3 bg-[#f4f4f4] dark:bg-[#282828] rounded-[9px] text-[13px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1]">
            Dismiss
          </button>
        </BottomSheet>

        <div className="mb-5">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Downloader</h1>
          <p className="text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mt-0.5">Instagram, YouTube, X, Facebook.</p>
        </div>

        <div className="flex flex-col gap-3 mb-4">
          <div className="relative">
            <Globe size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#adadb7]" />
            <input type="text" placeholder="Paste link here…"
              className="w-full pl-10 pr-10 h-[44px] rounded-[11px] bg-white dark:bg-[#191919] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] text-[13px] text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7] outline-none focus:shadow-[0_0_0_2px_#2f8af9_inset] transition-shadow"
              value={url} onChange={e => setUrl(e.target.value)} />
            {prevLoading && <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-[#adadb7]" size={14}/>}
          </div>
          <div className="flex gap-2.5">
            <select value={format} onChange={e => setFormat(e.target.value)}
              className="h-[42px] px-3 rounded-[11px] bg-white dark:bg-[#191919] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] text-[13px] font-[500] text-[#0f0f0f] dark:text-[#e1e1e1] outline-none cursor-pointer">
              <option value="video">Video (MP4)</option>
              <option value="audio">Audio (MP3)</option>
              <option value="wav">Audio (WAV)</option>
              <option value="flac">Audio (FLAC)</option>
              <option value="thumbnail">Thumbnail</option>
            </select>
            <button onClick={download} disabled={loading || !url}
              className="flex-1 h-[42px] bg-[#2f8af9] dark:bg-[#2a7ce1] text-white rounded-[11px] font-[600] text-[13px] disabled:opacity-40 flex items-center justify-center gap-2 transition-opacity">
              {loading ? <Loader2 className="animate-spin" size={16}/> : <Download size={16}/>} Download
            </button>
          </div>
        </div>

        {result && (
          <div className="bg-white dark:bg-[#191919] rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] overflow-hidden">
            <div className="aspect-video bg-black relative group">
              {result.type==='video' && <video src={result.url} controls className="w-full h-full object-contain" poster={result.thumbnail} />}
              {result.type==='image' && <img src={result.url} alt={result.title} referrerPolicy="no-referrer" className="w-full h-full object-contain"/>}
              {result.type!=='video' && result.type!=='image' && result.thumbnail && (
                <><img src={result.thumbnail} alt={result.title} referrerPolicy="no-referrer" className="w-full h-full object-cover"/>
                  <a href={result.url} target="_blank" rel="noopener noreferrer" className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Download size={40} className="text-white drop-shadow-lg"/>
                  </a></>
              )}
            </div>
            <div className="p-4">
              <h3 className="font-[600] text-[14px] text-[#0f0f0f] dark:text-[#e1e1e1] mb-3 line-clamp-2">{result.title || 'Media'}</h3>
              <div className="flex items-center justify-between pt-3 border-t border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)]">
                <span className="text-[11px] text-[#adadb7] font-[500] capitalize">{result.source} · {result.type}{result.isPreview ? ' (preview)' : ''}</span>
                {!result.isPreview
                  ? <a href={result.url} download target="_blank" rel="noreferrer" className="text-[#2f8af9] dark:text-[#2a7ce1] text-[12px] font-[600] flex items-center gap-1 hover:underline">Download <Download size={12}/></a>
                  : <button onClick={download} className="text-[#2f8af9] dark:text-[#2a7ce1] text-[12px] font-[600] flex items-center gap-1">Process <Download size={12}/></button>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

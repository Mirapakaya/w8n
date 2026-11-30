import React, { useState } from 'react';
import { FileUp, FileDown, Loader2, RefreshCw } from 'lucide-react';
import { convertFile } from '../../src/tools/converter';
import { useDialog } from '../../context/DialogContext';
import { api } from '../../services/api';

const MODES = [
  { id:'img-to-pdf',    label:'Image→PDF',   accept:'image/*' },
  { id:'pdf-to-img',    label:'PDF→Image',   accept:'.pdf' },
  { id:'img-convert',   label:'Image Format',accept:'image/*' },
  { id:'doc-to-pdf',    label:'Word→PDF',    accept:'.doc,.docx' },
  { id:'pdf-to-doc',    label:'PDF→Word',    accept:'.pdf' },
  { id:'heic-to-jpg',   label:'HEIC→JPG',    accept:'.heic' },
  { id:'video-to-mp4',  label:'Video→MP4',   accept:'video/*' },
  { id:'video-to-gif',  label:'Video→GIF',   accept:'video/*' },
  { id:'audio-to-mp3',  label:'Audio→MP3',   accept:'audio/*,video/*' },
  { id:'audio-to-wav',  label:'Audio→WAV',   accept:'audio/*,video/*' },
];

const extFor = (m: string, tf: string) => m==='img-to-pdf'||m==='doc-to-pdf'?'pdf':m==='pdf-to-img'?'png':m==='pdf-to-doc'?'docx':m==='heic-to-jpg'?'jpg':m==='video-to-mp4'?'mp4':m==='video-to-gif'?'gif':m==='audio-to-mp3'?'mp3':m==='audio-to-wav'?'wav':tf;

export const FileConverter = () => {
  const [file, setFile]         = useState<File|null>(null);
  const [converting, setConverting] = useState(false);
  const [output, setOutput]     = useState<string|null>(null);
  const [mode, setMode]         = useState('img-to-pdf');
  const [targetFmt, setTargetFmt] = useState('png');
  const { showDialog } = useDialog();
  const cur = MODES.find(m2 => m2.id === mode);

  const convert = async () => {
    if (!file) return;
    setConverting(true); setOutput(null);
    try {
      const local = await convertFile(file, mode as any, targetFmt);
      const blob  = await (await fetch(local)).blob();
      const ext   = extFor(mode, targetFmt);
      const fd    = new FormData();
      fd.append('file', blob, file.name.replace(/\.[^/.]+$/, '') + `_converted.${ext}`);
      fd.append('mode', mode); fd.append('targetFormat', targetFmt);
      const up   = await api.fetch('/api/convert/save', { method:'POST', body:fd });
      const data = await up.json();
      setOutput(data.link ? `${window.location.origin}${data.link}` : local);
    } catch { showDialog('Error','Conversion failed.','error'); }
    setConverting(false);
  };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="p-4 max-w-2xl mx-auto w-full">
        <div className="mb-5">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Converter</h1>
          <p className="text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mt-0.5">Convert files in your browser.</p>
        </div>

        {/* Mode pills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {MODES.map(m => (
            <button key={m.id} onClick={() => { setMode(m.id); setFile(null); setOutput(null); }}
              className={`px-3 py-1.5 text-[11.5px] font-[600] rounded-[8px] transition-colors ${mode===m.id ? 'bg-[#0f0f0f] dark:bg-[#e1e1e1] text-white dark:text-black' : 'bg-white dark:bg-[#191919] text-[#75757e] dark:text-[#818181] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] hover:text-[#0f0f0f] dark:hover:text-[#e1e1e1]'}`}>
              {m.label}
            </button>
          ))}
        </div>

        {mode==='img-convert' && (
          <div className="flex gap-2 mb-4">
            {['png','jpeg','webp'].map(f => (
              <button key={f} onClick={() => setTargetFmt(f)}
                className={`px-4 py-2 rounded-[9px] text-[12px] font-[600] border transition-colors ${targetFmt===f ? 'border-[#2f8af9] bg-[#2f8af9]/10 text-[#2f8af9] dark:text-[#2a7ce1]' : 'border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#75757e]'}`}>
                to {f.toUpperCase()}
              </button>
            ))}
          </div>
        )}

        {/* Drop zone */}
        <div className="relative mb-4">
          <input type="file" onChange={e => { if(e.target.files?.[0]) { setFile(e.target.files[0]); setOutput(null); } }} accept={cur?.accept} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
          <div className="border-2 border-dashed border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)] rounded-[11px] p-8 text-center hover:border-[rgba(0,0,0,0.2)] dark:hover:border-[rgba(255,255,255,0.15)] transition-colors bg-white dark:bg-[#191919]">
            <FileUp className="mx-auto mb-2 text-[#adadb7]" size={24}/>
            <p className="text-[13px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1]">{file ? file.name : 'Drop file or click to upload'}</p>
            <p className="text-[11px] text-[#adadb7] mt-1">{cur?.accept.replace(/\./g,'').toUpperCase().replace(/,/g,', ')}</p>
          </div>
        </div>

        <button onClick={convert} disabled={!file||converting}
          className="w-full h-[44px] bg-[#2f8af9] dark:bg-[#2a7ce1] text-white rounded-[11px] font-[600] text-[13px] disabled:opacity-40 flex items-center justify-center gap-2 mb-4 transition-opacity">
          {converting ? <Loader2 className="animate-spin" size={16}/> : <RefreshCw size={16}/>} Convert
        </button>

        {output && (
          <div className="p-4 bg-[#30bd1b]/10 dark:bg-[#37aa42]/10 border border-[#30bd1b]/20 dark:border-[#37aa42]/20 rounded-[11px] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[#30bd1b] dark:text-[#37aa42] font-[600] text-[13px]">Conversion complete</span>
              <a href={output} download={`KAC-CONVERTED.${extFor(mode,targetFmt)}`} className="h-8 px-3 bg-[#30bd1b] dark:bg-[#37aa42] text-white rounded-[8px] text-[12px] font-[600] flex items-center gap-1.5">
                <FileDown size={13}/> Download
              </a>
            </div>
            {['img-convert','pdf-to-img','heic-to-jpg'].includes(mode) && <img src={output} alt="Preview" className="max-h-56 object-contain rounded-[8px]"/>}
            {mode==='video-to-mp4' && <video src={output} controls className="max-h-56 rounded-[8px]"/>}
            {['audio-to-mp3','audio-to-wav'].includes(mode) && <audio src={output} controls className="w-full"/>}
          </div>
        )}
      </div>
    </div>
  );
};

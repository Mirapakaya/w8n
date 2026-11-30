import React, { useState, useEffect, useRef } from 'react';
import { Upload, Cloud, Check, Copy, Loader2 } from 'lucide-react';
import QRCode from 'qrcode';
import { Button } from '../components/ui/Button';
import { generateKacId, formatFileSize, getCanvasFingerprint } from '../services/utils';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

const Sec: React.FC<{ title: string }> = ({ title }) => (
  <div className="px-5 pb-1.5 pt-5 text-[10px] font-[700] text-[#75757e] dark:text-[#818181] uppercase tracking-[0.15em]">{title}</div>
);
const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white dark:bg-[#191919] rounded-[11px] mx-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] p-5">{children}</div>
);

export const FileShare: React.FC = () => {
  const [tab, setTab]     = useState<'send'|'receive'|'cloud'>('send');
  const [file, setFile]   = useState<File|null>(null);
  const [cloudFile, setCloudFile] = useState<File|null>(null);
  const [peerCode, setPeerCode] = useState('');
  const [myCode, setMyCode] = useState('');
  const [status, setStatus] = useState('idle');
  const [cloudUrl, setCloudUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  useEffect(() => { setMyCode(generateKacId()); }, []);

  const sendP2P = async () => {
    if (!file || !peerCode) return;
    setStatus('sending:0');
    const fd = new FormData(); fd.append('file', file); fd.append('code', peerCode.toUpperCase());
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/share/upload', true);
    xhr.setRequestHeader('x-fingerprint', getCanvasFingerprint());
    xhr.upload.onprogress = e => { if (e.lengthComputable) setStatus(`sending:${Math.round((e.loaded/e.total)*100)}`); };
    xhr.onload = () => { if (xhr.status===200) { try { const d = JSON.parse(xhr.responseText); if(d.success) setStatus('sent'); else { setStatus('idle'); toast.error('Error','Upload failed'); } } catch { setStatus('idle'); } } else { setStatus('idle'); toast.error('Error','Upload failed'); } };
    xhr.onerror = () => { setStatus('idle'); toast.error('Error','Network error'); };
    xhr.send(fd);
  };

  const receiveFile = async () => {
    if (!myCode) return;
    setStatus('receiving');
    try {
      const res = await api.fetch(`/api/share/check/${myCode}`);
      if (res.ok) { const d = await res.json(); if(d.found) { window.location.href=`/api/share/download/${myCode}`; setStatus('received'); toast.success('Success','Downloading…'); } else { setStatus('idle'); toast.error('Not Found','No file yet.'); } }
      else { setStatus('idle'); toast.error('Error','Check failed'); }
    } catch { setStatus('idle'); toast.error('Error','Network error'); }
  };

  const uploadCloud = async () => {
    if (!cloudFile) return;
    setUploading(true);
    const fd = new FormData(); fd.append('file', cloudFile);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/share/upload', true);
    xhr.setRequestHeader('x-fingerprint', getCanvasFingerprint());
    xhr.upload.onprogress = e => { if (e.lengthComputable) setStatus(`uploading:${Math.round((e.loaded/e.total)*100)}`); };
    xhr.onload = () => {
      setUploading(false);
      if (xhr.status===200) { try { const d = JSON.parse(xhr.responseText); if(d.success) { const pfx=["ktf","kxr","fkt","rxk","tfk","xkf"]; const rnd=pfx[Math.floor(Math.random()*pfx.length)]; const url=`https://tus.kac.pw/${rnd}/${d.id}`; setCloudUrl(url); QRCode.toDataURL(url).then((u:string)=>setQrCodeUrl(u)).catch(()=>{}); setStatus('uploaded'); } else { toast.error('Error','Failed'); setStatus('idle'); } } catch { toast.error('Error','Invalid response'); setStatus('idle'); } }
      else { toast.error('Error','Upload failed'); setStatus('idle'); }
    };
    xhr.onerror = () => { setUploading(false); toast.error('Error','Network error'); setStatus('idle'); };
    xhr.send(fd);
  };

  const tabLabels = { send:'Send Now', receive:'Get File', cloud:'Cloud Link' };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="w-full max-w-2xl mx-auto pt-5 pb-8">
        <div className="mx-5 mb-4">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Warp Share</h1>
        </div>

        {/* Segmented Control */}
        <div className="mx-4 mb-5 p-1 bg-[#e3e3e3] dark:bg-[#191919] rounded-[11px] flex shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.05)_inset]">
          {(['send','receive','cloud'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setStatus('idle'); }}
              className={`flex-1 py-1.5 text-[12px] font-[600] rounded-[9px] transition-all ${tab===t ? 'bg-white dark:bg-[#282828] text-[#0f0f0f] dark:text-[#e1e1e1] shadow-[0_1px_4px_rgba(0,0,0,0.08)]' : 'text-[#75757e] dark:text-[#818181]'}`}>
              {tabLabels[t]}
            </button>
          ))}
        </div>

        {tab === 'send' && (
          <>
            <Sec title="Select File" />
            <Card>
              <div onClick={() => fileInputRef.current?.click()} className="h-36 border-2 border-dashed border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)] rounded-[9px] flex flex-col items-center justify-center cursor-pointer hover:border-[rgba(0,0,0,0.25)] dark:hover:border-[rgba(255,255,255,0.2)] transition-colors bg-[#f4f4f4] dark:bg-[#0a0a0a]">
                <input type="file" accept="*/*" ref={fileInputRef} className="hidden" onChange={e => setFile(e.target.files?.[0]||null)} />
                {file ? <div className="text-center font-[600] text-[13px] text-[#0f0f0f] dark:text-[#e1e1e1] px-4">{file.name}<br/><span className="text-[11px] text-[#75757e] font-[500]">{formatFileSize(file.size)}</span></div>
                  : <div className="text-center text-[#adadb7]"><Upload className="mx-auto mb-2 opacity-60" size={22}/><div className="text-[12.5px] font-[500]">Tap to pick a file</div></div>}
              </div>
            </Card>
            <Sec title="Recipient Code" />
            <div className="mx-4 mb-4">
              <div className="bg-white dark:bg-[#191919] rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] flex items-center px-4 h-[48px] mb-3">
                <input placeholder="KAC-XXXXXXX" className="flex-1 bg-transparent outline-none text-[13px] font-mono uppercase text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7]" value={peerCode} onChange={e => setPeerCode(e.target.value)} />
              </div>
              {status.startsWith('sending:') && (
                <div className="w-full mb-3">
                  <div className="flex justify-between text-[11px] font-[500] text-[#75757e] mb-1"><span>Sending…</span><span>{status.split(':')[1]}%</span></div>
                  <div className="w-full bg-[#f4f4f4] dark:bg-[#282828] rounded-full h-1.5"><div className="bg-[#2f8af9] dark:bg-[#2a7ce1] h-1.5 rounded-full transition-all duration-300" style={{ width:`${status.split(':')[1]}%` }}/></div>
                </div>
              )}
              <Button className="w-full" onClick={sendP2P} disabled={status.startsWith('sending')||!file}>{status.startsWith('sending')?'Transferring…':'Send File'}</Button>
              {status==='sent'&&<div className="mt-3 text-center text-[#30bd1b] font-[600] text-[13px] flex items-center justify-center gap-1.5"><Check size={14}/> Sent</div>}
            </div>
          </>
        )}

        {tab === 'receive' && (
          <>
            <Sec title="Your Code" />
            <Card>
              <div className="text-center">
                <div className="text-[9px] font-[700] text-[#adadb7] mb-2 uppercase tracking-[0.15em]">Share this with sender</div>
                <div className="text-[28px] font-mono font-[700] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-wider mb-5">{myCode||'…'}</div>
                <Button className="w-full" onClick={receiveFile} disabled={status==='receiving'}>
                  {status==='receiving'?<><Loader2 className="animate-spin mr-2" size={16}/>Checking…</>:'Check for File'}
                </Button>
              </div>
            </Card>
          </>
        )}

        {tab === 'cloud' && (
          <>
            <Sec title="Upload" />
            <Card>
              {!cloudUrl ? (
                <>
                  <input type="file" accept="*/*" id="c-up" className="hidden" onChange={e => { setCloudFile(e.target.files?.[0]||null); setStatus('idle'); setCloudUrl(''); }} />
                  <label htmlFor="c-up" className="w-full h-36 border-2 border-dashed border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)] rounded-[9px] flex flex-col items-center justify-center cursor-pointer mb-4 hover:border-[rgba(0,0,0,0.25)] dark:hover:border-[rgba(255,255,255,0.2)] transition-colors bg-[#f4f4f4] dark:bg-[#0a0a0a] block">
                    {cloudFile ? <div className="font-[600] text-[13px] text-[#0f0f0f] dark:text-[#e1e1e1]">{cloudFile.name}</div>
                      : <div className="text-center text-[#adadb7]"><Cloud className="mx-auto mb-2 opacity-60" size={22}/><div className="text-[12.5px] font-[500]">Upload a file</div></div>}
                  </label>
                  {status.startsWith('uploading:') && <div className="mb-4"><div className="flex justify-between text-[11px] font-[500] text-[#75757e] mb-1"><span>Uploading…</span><span>{status.split(':')[1]}%</span></div><div className="w-full bg-[#f4f4f4] dark:bg-[#282828] rounded-full h-1.5"><div className="bg-[#2f8af9] dark:bg-[#2a7ce1] h-1.5 rounded-full transition-all" style={{ width:`${status.split(':')[1]}%` }}/></div></div>}
                  <Button className="w-full" onClick={uploadCloud} disabled={!cloudFile||uploading}>{uploading?'Uploading…':'Get Link'}</Button>
                </>
              ) : (
                <div className="text-center">
                  <div className="w-10 h-10 bg-[#30bd1b]/15 rounded-full flex items-center justify-center mx-auto text-[#30bd1b] dark:text-[#37aa42] mb-4"><Check size={20}/></div>
                  {qrCodeUrl && <div className="mb-4 flex justify-center"><img src={qrCodeUrl} alt="QR" className="w-28 h-28 rounded-[9px] border border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.08)]" /></div>}
                  <div className="p-3 bg-[#f4f4f4] dark:bg-[#0a0a0a] rounded-[9px] break-all font-mono text-[11px] mb-4 text-left select-all text-[#0f0f0f] dark:text-[#e1e1e1]">{cloudUrl}</div>
                  <Button className="w-full mb-2" onClick={() => { navigator.clipboard.writeText(cloudUrl); setCopied(true); }}>{copied?'Copied':'Copy Link'}</Button>
                  <a href={cloudUrl} target="_blank" rel="noopener noreferrer" className="w-full inline-flex justify-center items-center h-10 px-4 bg-[#f4f4f4] dark:bg-[#282828] text-[#0f0f0f] dark:text-[#e1e1e1] rounded-[9px] text-[13px] font-[600] mb-2 transition-colors hover:bg-[#ededed] dark:hover:bg-[#2f2f2f]">Preview / Download</a>
                  <Button variant="ghost" onClick={() => { setCloudUrl(''); setCloudFile(null); setStatus('idle'); setQrCodeUrl(''); setCopied(false); }} className="w-full">Upload Another</Button>
                </div>
              )}
            </Card>
            <div className="px-5 mt-4 text-[11.5px] text-[#75757e] dark:text-[#818181] font-[500] text-center">Files auto-delete after 96 hours.</div>
          </>
        )}
      </div>
    </div>
  );
};

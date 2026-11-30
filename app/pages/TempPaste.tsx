import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Copy, ArrowLeft } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

const LANGS = ['text','javascript','typescript','python','json','html','css','bash','sql','rust'];

export const TempPaste: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [content, setContent]     = useState('');
  const [title, setTitle]         = useState('');
  const [language, setLanguage]   = useState('text');
  const [burnAfterRead, setBurnAfterRead] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [readOnly, setReadOnly]   = useState(false);
  const [pasteData, setPasteData] = useState<any>(null);

  useEffect(() => {
    if (id) loadPaste(id);
    else { setReadOnly(false); setContent(''); setTitle(''); }
  }, [id]);

  const loadPaste = async (pid: string) => {
    setLoading(true);
    try {
      const res = await api.fetch(`/api/text/${pid}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setContent(data.text); setLanguage(data.language || 'text'); setPasteData(data); setReadOnly(true);
    } catch { toast.error('Error','Paste not found'); navigate('/paste'); }
    setLoading(false);
  };

  const savePaste = async () => {
    if (!content.trim()) return;
    setLoading(true);
    try {
      const res  = await api.fetch('/api/text/drop', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ text:content, language, burnAfterRead }) });
      const data = await res.json();
      if (data.link) {
        const url = `${window.location.origin}${data.link}`;
        navigator.clipboard.writeText(url);
        toast.success('Copied','Link copied');
        setContent(`Saved at:\n${url}`);
        setReadOnly(true);
      }
    } catch { toast.error('Error','Failed to save'); }
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-white dark:bg-black">
      {/* Toolbar */}
      <div className="h-[52px] border-b border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] flex items-center justify-between px-4 bg-[#f4f4f4] dark:bg-[#191919] shrink-0">
        <div className="flex items-center gap-3">
          {readOnly ? (
            <button onClick={() => navigate('/paste')} className="flex items-center gap-1.5 text-[#2f8af9] dark:text-[#2a7ce1] font-[600] text-[13px]">
              <ArrowLeft className="w-4 h-4" strokeWidth={2.5}/> All
            </button>
          ) : (
            <span className="font-[700] text-[13px] text-[#0f0f0f] dark:text-[#e1e1e1] uppercase tracking-[0.08em]">Text Drop</span>
          )}
        </div>
        <div className="flex items-center gap-4">
          {!readOnly ? (
            <button onClick={savePaste} disabled={loading || !content} className="font-[600] text-[14px] text-[#2f8af9] dark:text-[#2a7ce1] disabled:opacity-30 transition-opacity">
              {loading ? 'Saving…' : 'Done'}
            </button>
          ) : (
            <button onClick={() => { navigator.clipboard.writeText(content); toast.success('Copied','Text copied'); }} className="text-[#2f8af9] dark:text-[#2a7ce1]">
              <Copy size={16}/>
            </button>
          )}
        </div>
      </div>

      {/* Meta */}
      {!readOnly && (
        <div className="px-4 py-3 border-b border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-black">
          <input className="w-full text-[18px] font-[600] bg-transparent outline-none placeholder:text-[rgba(0,0,0,0.2)] dark:placeholder:text-[rgba(255,255,255,0.15)] text-[#0f0f0f] dark:text-[#e1e1e1] mb-2"
            placeholder="Untitled" value={title} onChange={e => setTitle(e.target.value)} />
          <div className="flex items-center gap-4">
            <select value={language} onChange={e => setLanguage(e.target.value)}
              className="text-[11px] font-[600] bg-[#f4f4f4] dark:bg-[#282828] px-2.5 py-1.5 rounded-[7px] text-[#75757e] dark:text-[#818181] outline-none border-none cursor-pointer">
              {LANGS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <label className="flex items-center gap-1.5 text-[11px] font-[600] text-[#75757e] dark:text-[#818181] cursor-pointer select-none">
              <input type="checkbox" checked={burnAfterRead} onChange={e => setBurnAfterRead(e.target.checked)} className="w-3.5 h-3.5 accent-[#ed2236] cursor-pointer" />
              Burn after read
            </label>
          </div>
        </div>
      )}

      {/* Editor */}
      <div className="flex-1 relative">
        <textarea
          readOnly={readOnly}
          value={content}
          onChange={e => setContent(e.target.value)}
          className="w-full h-full p-5 resize-none outline-none font-mono text-[13px] leading-relaxed bg-white dark:bg-black text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7]"
          placeholder="Paste your code or text here…"
          spellCheck={false}
        />
      </div>

      {readOnly && pasteData && (
        <div className="px-4 py-2 text-[10px] font-[500] text-[#adadb7] bg-[#f4f4f4] dark:bg-[#191919] border-t border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)] text-center tracking-wide">
          {pasteData.burnAfterRead ? 'Burned after read' : `Created ${new Date(pasteData.createdAt).toLocaleString()}`}
        </div>
      )}
    </div>
  );
};

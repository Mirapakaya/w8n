import React, { useState, useEffect } from 'react';
import { Trash, ExternalLink, Copy, Check, Link2 } from 'lucide-react';
import { api } from '../services/api';
import { useDialog } from '../context/DialogContext';

interface LinkItem { code: string; url: string; timestamp: number; }

const Sec: React.FC<{ title: string }> = ({ title }) => (
  <div className="px-5 pb-1.5 pt-5 text-[10px] font-[700] text-[#75757e] dark:text-[#818181] uppercase tracking-[0.15em]">{title}</div>
);
const Group: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white dark:bg-[#191919] rounded-[11px] overflow-hidden mx-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">{children}</div>
);

export const ShortLinks: React.FC = () => {
  const [url, setUrl]   = useState('');
  const [list, setList] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied]   = useState<string | null>(null);
  const { showDialog } = useDialog();

  useEffect(() => {
    const saved = localStorage.getItem('kac_links');
    if (saved) setList(JSON.parse(saved));
  }, []);

  const save = (l: LinkItem[]) => { setList(l); localStorage.setItem('kac_links', JSON.stringify(l)); };

  const add = async () => {
    if (!url) return;
    setLoading(true);
    try {
      const res  = await api.fetch('/api/link/create', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ url }) });
      const data = await res.json();
      if (data.shortUrl || data.short_url || window.location.origin + "/l/" + data.slug) {
        let short = data.shortUrl;
        try {
          const u = new URL(short);
          
          u.hostname = "tus.kac.pw"; u.pathname = "/kts" + u.pathname;
          u.protocol = 'https:';
          short = u.toString();
        } catch {}
        save([{ code: short.split('/').pop() || '', url: short, timestamp: Date.now() }, ...list]);
        setUrl('');
      } else { showDialog('Error', 'Failed to shorten', 'error'); }
    } catch { showDialog('Error', 'Network error', 'error'); }
    setLoading(false);
  };

  const copy = (u: string) => { navigator.clipboard.writeText(u); setCopied(u); setTimeout(() => setCopied(null), 2000); };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="w-full max-w-2xl mx-auto pt-5 pb-8">
        <div className="mx-5 mb-4">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Trim Link</h1>
          <p className="text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mt-0.5">Shorten any URL.</p>
        </div>

        <Sec title="Paste URL" />
        <div className="mx-4 mb-2">
          <div className="flex gap-2.5">
            <div className="flex-1 h-[44px] bg-white dark:bg-[#191919] rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] flex items-center px-4 focus-within:shadow-[0_0_0_2px_#2f8af9_inset] transition-shadow">
              <input className="w-full bg-transparent outline-none text-[14px] text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7]"
                placeholder="Paste a long URL…" value={url} onChange={e => setUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && add()} />
            </div>
            <button onClick={add} disabled={loading || !url}
              className="w-[44px] h-[44px] rounded-[11px] bg-[#2f8af9] dark:bg-[#2a7ce1] text-white flex items-center justify-center transition-opacity disabled:opacity-40 active:scale-95">
              <Link2 size={18} />
            </button>
          </div>
        </div>

        <Sec title={`Your Links${list.length > 0 ? ` · ${list.length}` : ''}`} />
        <Group>
          {list.length === 0 ? (
            <div className="p-8 text-center text-[12.5px] text-[#adadb7] font-[500]">No links yet.</div>
          ) : (
            list.map((l, i) => (
              <div key={l.code} className={`p-4 flex flex-col gap-1.5 ${i !== list.length - 1 ? 'border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)]' : ''}`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[13px] font-[600] text-[#2f8af9] dark:text-[#2a7ce1] truncate max-w-[180px]">{l.url}</span>
                  <div className="flex gap-3">
                    <button onClick={() => copy(l.url)} className="text-[#adadb7] hover:text-[#0f0f0f] dark:hover:text-[#e1e1e1] transition-colors">
                      {copied === l.url ? <Check size={15} className="text-[#30bd1b]" /> : <Copy size={15} />}
                    </button>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-[#adadb7] hover:text-[#0f0f0f] dark:hover:text-[#e1e1e1] transition-colors">
                      <ExternalLink size={15} />
                    </a>
                    <button onClick={() => save(list.filter(x => x.code !== l.code))} className="text-[#adadb7] hover:text-[#ed2236] transition-colors">
                      <Trash size={15} />
                    </button>
                  </div>
                </div>
                <div className="text-[11px] text-[#adadb7] font-[500]">{new Date(l.timestamp).toLocaleDateString()}</div>
              </div>
            ))
          )}
        </Group>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Wand2, Download, Share2, Eye, Code, Loader2, Check, Layout } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export const Portfolio: React.FC = () => {
  const [prompt, setPrompt]         = useState('');
  const [html, setHtml]             = useState('');
  const [loading, setLoading]       = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState('');
  const [viewMode, setViewMode]     = useState<'preview'|'code'>('preview');
  const toast = useToast();

  const generate = async () => {
    if (!prompt) return;
    setLoading(true); setHtml(''); setPublishedUrl('');
    try {
      const sys = `You are an expert web developer. Create a single-file, responsive, professional portfolio website.\n- Use Tailwind CSS via CDN (<script src="https://cdn.tailwindcss.com"></script>).\n- Include: Hero, About, Projects, Contact.\n- Use https://picsum.photos for placeholders.\n- Return ONLY raw HTML starting with <!DOCTYPE html>. No markdown.`;
      const res  = await fetch(`https://text.pollinations.ai/${encodeURIComponent(sys + '\n\nUser: ' + prompt)}`);
      if (!res.ok) throw new Error();
      let txt = await res.text();
      txt = txt.replace(/```html/g, '').replace(/```/g, '');
      setHtml(txt);
      toast.success('Generated', 'Portfolio ready.');
    } catch { toast.error('Error', 'Generation failed'); }
    setLoading(false);
  };

  const publish = async () => {
    if (!html) return;
    setPublishing(true);
    try {
      const res  = await api.fetch('/api/portfolio/save', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ htmlString: html }) });
      const data = await res.json();
      if (data.previewUrl) { setPublishedUrl(`${window.location.origin}${data.previewUrl}`); toast.success('Published', 'Live!'); }
      else toast.error('Error', 'Failed to publish');
    } catch { toast.error('Error', 'Network error'); }
    setPublishing(false);
  };

  const download = () => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([html], { type:'text/html' })), download:'KAC-PORTFOLIO.html' });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="max-w-5xl mx-auto w-full pt-5 flex-1 flex flex-col pb-6">
        <div className="mx-5 mb-5">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Portfolio Maker</h1>
          <p className="text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mt-0.5">AI-generated personal site, one prompt away.</p>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row gap-4 px-4 min-h-0">
          {/* Left panel */}
          <div className="w-full lg:w-[300px] flex flex-col gap-3 shrink-0">
            <div className="bg-white dark:bg-[#191919] rounded-[11px] p-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">
              <label className="text-[10px] font-[700] uppercase tracking-[0.12em] text-[#adadb7] mb-2 block">Describe your site</label>
              <textarea
                value={prompt} onChange={e => setPrompt(e.target.value)}
                placeholder="e.g. Minimal photographer portfolio, dark mode, gallery section, contact form…"
                className="w-full h-36 bg-[#f4f4f4] dark:bg-[#0a0a0a] rounded-[9px] p-3 text-[13px] outline-none resize-none mb-3 border border-transparent focus:border-[#2f8af9] dark:focus:border-[#2a7ce1] transition-colors text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7]"
              />
              <Button onClick={generate} disabled={loading || !prompt} className="w-full gap-2">
                {loading ? <><Loader2 className="animate-spin" size={14}/> Generating…</> : <><Wand2 size={14}/> Generate</>}
              </Button>
            </div>

            {html && (
              <div className="bg-white dark:bg-[#191919] rounded-[11px] p-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">
                <div className="flex gap-2 mb-3">
                  <button onClick={() => setViewMode('preview')} className={`flex-1 h-8 rounded-[8px] text-[12px] font-[600] flex items-center justify-center gap-1.5 transition-colors ${viewMode==='preview' ? 'bg-[#f4f4f4] dark:bg-[#282828] text-[#0f0f0f] dark:text-[#e1e1e1]' : 'text-[#adadb7]'}`}><Eye size={13}/> Preview</button>
                  <button onClick={() => setViewMode('code')}    className={`flex-1 h-8 rounded-[8px] text-[12px] font-[600] flex items-center justify-center gap-1.5 transition-colors ${viewMode==='code'    ? 'bg-[#f4f4f4] dark:bg-[#282828] text-[#0f0f0f] dark:text-[#e1e1e1]' : 'text-[#adadb7]'}`}><Code size={13}/> Code</button>
                </div>
                <div className="flex flex-col gap-2">
                  <Button variant="secondary" onClick={download} className="w-full gap-2 justify-start text-[13px]"><Download size={13}/> Download HTML</Button>
                  <Button onClick={publish} disabled={publishing} className="w-full gap-2 justify-start text-[13px] bg-[#30bd1b] hover:bg-[#28a018] dark:bg-[#37aa42] dark:hover:bg-[#2e9238]">
                    {publishing ? <Loader2 className="animate-spin" size={13}/> : <Share2 size={13}/>} Publish
                  </Button>
                </div>
                {publishedUrl && (
                  <div className="mt-3 p-3 bg-[#30bd1b]/10 dark:bg-[#37aa42]/10 rounded-[9px] border border-[#30bd1b]/20 dark:border-[#37aa42]/20">
                    <div className="text-[9px] font-[700] text-[#30bd1b] dark:text-[#37aa42] uppercase tracking-[0.12em] mb-1 flex items-center gap-1"><Check size={10}/> Live</div>
                    <div className="text-[11px] font-mono break-all text-[#0f0f0f] dark:text-[#e1e1e1] cursor-pointer hover:underline select-all" onClick={() => navigator.clipboard.writeText(publishedUrl)}>{publishedUrl}</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right panel: Preview */}
          <div className="flex-1 bg-white dark:bg-[#191919] rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] overflow-hidden flex flex-col min-h-[400px]">
            {/* Browser chrome */}
            <div className="h-9 border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)] flex items-center px-3 gap-2 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-[#ed2236] opacity-60" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#f19a38] opacity-60" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#30bd1b] opacity-60" />
              <div className="ml-3 flex-1 bg-[#f4f4f4] dark:bg-[#282828] h-5 rounded-[5px] flex items-center px-2.5">
                <span className="text-[9px] text-[#adadb7] font-mono">index.html</span>
              </div>
            </div>
            <div className="flex-1 relative bg-white">
              {html ? (
                viewMode === 'preview'
                  ? <iframe srcDoc={html} className="w-full h-full border-none" title="Preview" sandbox="allow-scripts" />
                  : <pre className="w-full h-full overflow-auto p-4 text-[11px] font-mono text-[#75757e] dark:text-[#818181] bg-[#f4f4f4] dark:bg-[#0a0a0a] leading-relaxed">{html}</pre>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-[#adadb7] dark:text-[#383838]">
                  <Layout size={48} className="mb-3 opacity-40" strokeWidth={1}/>
                  <p className="text-[12px] font-[500]">Your site appears here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

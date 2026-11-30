import React, { useState } from 'react';
import { Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

const Sec: React.FC<{ title: string }> = ({ title }) => (
  <div className="px-5 pb-1.5 pt-5 text-[10px] font-[700] text-[#75757e] dark:text-[#818181] uppercase tracking-[0.15em]">{title}</div>
);
const Group: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white dark:bg-[#191919] rounded-[11px] overflow-hidden mx-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">{children}</div>
);

const Toggle: React.FC<{ label: string; checked: boolean; onChange: (v: boolean) => void; isLast?: boolean }> = ({ label, checked, onChange, isLast }) => (
  <div className={`flex items-center justify-between pl-4 pr-4 h-[52px] ${!isLast ? 'border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)]' : ''}`}>
    <span className="text-[14px] font-[500] text-[#0f0f0f] dark:text-[#e1e1e1]">{label}</span>
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" className="sr-only peer" checked={checked} onChange={e => onChange(e.target.checked)} />
      <div className="w-10 h-6 bg-[#e3e3e3] dark:bg-[#383838] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#30bd1b] dark:peer-checked:bg-[#37aa42]" />
    </label>
  </div>
);

export const PasswordGen: React.FC = () => {
  const [length, setLength]   = useState(16);
  const [opts, setOpts]       = useState({ upper: true, lower: true, numbers: true, symbols: true });
  const [password, setPassword] = useState('');
  const toast = useToast();

  const generate = () => {
    const sets = { upper:'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lower:'abcdefghijklmnopqrstuvwxyz', numbers:'0123456789', symbols:'!@#$%^&*()_+~`|}{[]:;?><,./-=' };
    let chars = '';
    if (opts.upper) chars += sets.upper;
    if (opts.lower) chars += sets.lower;
    if (opts.numbers) chars += sets.numbers;
    if (opts.symbols) chars += sets.symbols;
    if (!chars) return;
    const arr = new Uint32Array(length);
    window.crypto.getRandomValues(arr);
    setPassword(Array.from(arr, v => chars[v % chars.length]).join(''));
    api.fetch('/api/log', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action:'key_generate', length, opts }) }).catch(()=>{});
  };

  React.useEffect(() => { generate(); }, [length, opts]);

  const strengthScore = () => {
    let s = 0;
    if (/[A-Z]/.test(password)) s++;
    if (/[a-z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    if (length >= 16) s++;
    return s;
  };

  const score  = strengthScore();
  const colors = ['#ed2236','#f19a38','#f19a38','#30bd1b','#30bd1b'];
  const labels = ['Weak','Fair','Good','Strong','Excellent'];

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="max-w-2xl mx-auto w-full pt-5 pb-8">
        <div className="mx-5 mb-4">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Key Gen</h1>
          <p className="text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mt-0.5">Strong passwords, made locally.</p>
        </div>

        <div className="mx-4 mb-2">
          <div className="bg-white dark:bg-[#191919] rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] p-5 flex flex-col items-center">
            <div className="text-[20px] font-mono break-all font-[700] text-center text-[#0f0f0f] dark:text-[#e1e1e1] tracking-wide mb-2 w-full select-all">
              {password}
            </div>
            {password && (
              <div className="flex items-center gap-2 mb-5 w-full justify-center">
                <div className="flex gap-1">
                  {[0,1,2,3,4].map(i => <div key={i} className={`w-6 h-1.5 rounded-full transition-colors ${i < score ? '' : 'bg-[rgba(0,0,0,0.08)] dark:bg-[rgba(255,255,255,0.08)]'}`} style={i < score ? { backgroundColor: colors[score-1] } : {}} />)}
                </div>
                <span className="text-[11px] font-[600]" style={{ color: colors[score-1] }}>{labels[score-1]}</span>
              </div>
            )}
            <div className="flex gap-2.5 w-full max-w-[240px]">
              <Button onClick={generate} variant="secondary" className="flex-1 gap-2"><RefreshCw size={14}/> New</Button>
              <Button onClick={() => { navigator.clipboard.writeText(password); toast.success('Copied', 'Password copied'); }} className="flex-1 gap-2">
                <Copy size={14}/> Copy
              </Button>
            </div>
          </div>
        </div>

        <Sec title="Options" />
        <Group>
          <div className="px-4 py-4 border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)]">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[14px] font-[500] text-[#0f0f0f] dark:text-[#e1e1e1]">Length</span>
              <span className="text-[13px] font-mono font-[600] text-[#75757e]">{length}</span>
            </div>
            <input type="range" min="6" max="64" value={length} onChange={e => setLength(Number(e.target.value))}
              className="w-full accent-[#2f8af9] h-1.5 bg-[#e3e3e3] dark:bg-[#383838] rounded-full appearance-none cursor-pointer" />
          </div>
          <Toggle label="Uppercase (A–Z)" checked={opts.upper}   onChange={v => setOpts({...opts, upper:v})} />
          <Toggle label="Lowercase (a–z)" checked={opts.lower}   onChange={v => setOpts({...opts, lower:v})} />
          <Toggle label="Numbers (0–9)"   checked={opts.numbers} onChange={v => setOpts({...opts, numbers:v})} />
          <Toggle label="Symbols (!@#)"   checked={opts.symbols} onChange={v => setOpts({...opts, symbols:v})} isLast />
        </Group>

        <div className="px-5 mt-5 flex items-center gap-2.5 opacity-50">
          <ShieldCheck className="w-4 h-4 text-[#75757e] shrink-0" strokeWidth={1.8} />
          <p className="text-[12px] font-[500] text-[#75757e] dark:text-[#818181]">Generated locally. We never see this.</p>
        </div>
      </div>
    </div>
  );
};

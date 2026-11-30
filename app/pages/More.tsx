import React, { useState } from 'react';
import { ChevronRight, Settings, Info, Shield, HardDrive, Trash2, ArrowLeft, Database } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { db } from '../services/db';

const Sec: React.FC<{ title: string }> = ({ title }) => (
  <div className="px-5 pb-1.5 pt-5 text-[10px] font-[700] text-[#75757e] dark:text-[#818181] uppercase tracking-[0.15em]">{title}</div>
);
const Group: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white dark:bg-[#191919] rounded-[11px] overflow-hidden mx-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">{children}</div>
);
const Row: React.FC<{ icon: any; label: string; value?: string; onClick?: () => void; danger?: boolean; isLast?: boolean }> = ({ icon: Icon, label, value, onClick, danger, isLast }) => (
  <div onClick={onClick}
    className={`flex items-center justify-between pl-4 pr-4 min-h-[52px] cursor-pointer transition-colors active:bg-[rgba(0,0,0,0.03)] dark:active:bg-[rgba(255,255,255,0.03)] ${!isLast ? 'border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)]' : ''}`}>
    <div className="flex items-center gap-3">
      <Icon className={`w-4 h-4 ${danger ? 'text-[#ed2236]' : 'text-[#75757e] dark:text-[#818181]'}`} strokeWidth={1.8} />
      <span className={`text-[14px] font-[500] ${danger ? 'text-[#ed2236]' : 'text-[#0f0f0f] dark:text-[#e1e1e1]'}`}>{label}</span>
    </div>
    <div className="flex items-center gap-2">
      {value && <span className="text-[12.5px] text-[#adadb7] font-[500]">{value}</span>}
      <ChevronRight className="w-3.5 h-3.5 text-[#adadb7] dark:text-[#383838]" strokeWidth={2.5} />
    </div>
  </div>
);

const SubPage: React.FC<{ title: string; children: React.ReactNode; onBack: () => void }> = ({ title, children, onBack }) => (
  <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
    <div className="sticky top-0 bg-[#f4f4f4]/90 dark:bg-[#0a0a0a]/90 backdrop-blur-md border-b border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] z-10">
      <div className="flex items-center h-[52px] px-4">
        <button onClick={onBack} className="flex items-center gap-2 text-[#0f0f0f] dark:text-[#e1e1e1] font-[600] text-[13px]">
          <ArrowLeft className="w-4 h-4" strokeWidth={2.5} /> Back
        </button>
      </div>
    </div>
    <div className="p-4 max-w-2xl mx-auto w-full pt-6">
      <h1 className="text-[20px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px] mb-4 px-1">{title}</h1>
      <div className="bg-white dark:bg-[#191919] p-5 rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] text-[13.5px] leading-relaxed font-[500] text-[#75757e] dark:text-[#818181]">
        {children}
      </div>
    </div>
  </div>
);

const More: React.FC = () => {
  const [view, setView] = useState('main');

  const exportData = async () => {
    const data = {
      messages: await db.messages.toArray(),
      inboxes:  await db.inboxes.toArray(),
      notes:    await db.notes.toArray(),
      links:    await db.links.toArray(),
    };
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type:'application/json' })),
      download: `kac-export-${Date.now()}.json`,
    });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  const deleteAll = async () => {
    if (confirm('Wipe all local data? This cannot be undone.')) {
      localStorage.clear();
      await (db as any).delete();
      window.location.reload();
    }
  };

  if (view === 'about')   return <SubPage title="About" onBack={() => setView('main')}><p>We build tools that disappear. Use them, then lose them. Everything is designed to leave no trace.</p></SubPage>;
  if (view === 'privacy') return <SubPage title="How It Works" onBack={() => setView('main')}><p>We don't collect data. Everything happens on your device. When you close the tab, it's mostly gone. Chats, notes, and files are ephemeral by design.</p></SubPage>;

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="max-w-2xl mx-auto w-full pt-5 pb-8">
        <div className="mx-5 mb-4">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">More</h1>
        </div>

        <Sec title="General" />
        <Group>
          <Row icon={Settings} label="Settings" />
          <Row icon={Shield}   label="How it works"   onClick={() => setView('privacy')} />
          <Row icon={HardDrive} label="Where is data?" value="On your device" isLast />
        </Group>

        <Sec title="Info" />
        <Group>
          <Row icon={Info} label="About" onClick={() => setView('about')} isLast />
        </Group>

        <Sec title="Danger Zone" />
        <Group>
          <Row icon={Database} label="Export my data"    onClick={exportData} />
          <Row icon={Trash2}   label="Delete everything" onClick={deleteAll} danger isLast />
        </Group>

        <div className="mt-10 flex flex-col items-center opacity-25">
          <Logo size={24} className="text-[#0f0f0f] dark:text-[#e1e1e1] mb-2" />
          <span className="text-[9px] font-[700] uppercase tracking-[0.18em] text-[#75757e]">KAC v4.3 · PHIREOX</span>
        </div>
      </div>
    </div>
  );
};

export default More;

import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail, MessageSquare, ArrowRightLeft, PenTool, Link,
  QrCode, Video, ChevronRight, KeyRound, FileCode,
  Monitor, Mic, Presentation, Shield, Download, RefreshCw, Layout
} from 'lucide-react';

const Sec: React.FC<{ title: string }> = ({ title }) => (
  <div className="px-5 pb-1.5 pt-5 text-[10px] font-[700] text-[#75757e] dark:text-[#818181] uppercase tracking-[0.15em]">{title}</div>
);

const Group: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white dark:bg-[#191919] rounded-[11px] overflow-hidden mx-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">
    {children}
  </div>
);

const Item: React.FC<{ icon: any; label: string; desc?: string; onClick: () => void; isLast?: boolean }> = ({ icon: Icon, label, desc, onClick, isLast }) => (
  <div onClick={onClick}
    className={`flex items-center justify-between pl-4 pr-4 min-h-[58px] cursor-pointer transition-colors duration-100 active:bg-[rgba(0,0,0,0.04)] dark:active:bg-[rgba(255,255,255,0.04)] group ${!isLast ? 'border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)]' : ''}`}
  >
    <div className="flex items-center gap-3.5">
      <div className="w-9 h-9 rounded-[9px] bg-[#f4f4f4] dark:bg-[#282828] flex items-center justify-center text-[#282828] dark:text-[#e1e1e1] shrink-0">
        <Icon className="w-4 h-4" strokeWidth={1.8} />
      </div>
      <div>
        <div className="text-[14px] font-[500] text-[#0f0f0f] dark:text-[#e1e1e1] leading-tight">{label}</div>
        {desc && <div className="text-[11.5px] text-[#75757e] dark:text-[#818181] leading-tight mt-0.5">{desc}</div>}
      </div>
    </div>
    <ChevronRight className="w-3.5 h-3.5 text-[#adadb7] dark:text-[#383838] opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={2.5} />
  </div>
);

const Home: React.FC = () => {
  const nav = useNavigate();
  return (
    <div className="flex-1 flex flex-col bg-[#f4f4f4] dark:bg-[#0a0a0a] min-h-full">
      <div className="max-w-2xl mx-auto pt-5 w-full pb-8">
        <div className="mx-5 mb-5">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Utilities</h1>
          <p className="text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mt-0.5">Pick what you need.</p>
        </div>

        <Sec title="Connect" />
        <Group>
          <Item icon={Mail}          label="Burner Mail"   desc="For spam & signups"       onClick={() => nav('/mail')} />
          <Item icon={MessageSquare} label="Secret Chat"   desc="No logs, totally private"  onClick={() => nav('/chat')} />
          <Item icon={Video}         label="Secure Meet"   desc="Direct call, no login"     onClick={() => nav('/meet')} isLast />
        </Group>

        <Sec title="Transfer" />
        <Group>
          <Item icon={ArrowRightLeft} label="Warp Share"  desc="Direct to another device"  onClick={() => nav('/files')} />
          <Item icon={Link}           label="Trim Link"   desc="Make them small"            onClick={() => nav('/links')} />
          <Item icon={FileCode}       label="Text Drop"   desc="Share code or text"         onClick={() => nav('/paste')} isLast />
        </Group>

        <Sec title="Create" />
        <Group>
          <Item icon={Presentation} label="Whiteboard"  desc="Draw together"   onClick={() => nav('/board')} />
          <Item icon={Mic}          label="Voice Memo"  desc="Record sound"    onClick={() => nav('/voice')} />
          <Item icon={Monitor}      label="Screen Rec"  desc="Capture screen"  onClick={() => nav('/screen')} isLast />
        </Group>

        <Sec title="Safety" />
        <Group>
          <Item icon={QrCode}   label="QR Maker"  desc="Turn text into a code"  onClick={() => nav('/qr')} />
          <Item icon={KeyRound} label="Key Gen"   desc="Strong passwords"        onClick={() => nav('/passwords')} />
          <Item icon={PenTool}  label="Ghost Note" desc="For your eyes only"     onClick={() => nav('/notes')} isLast />
        </Group>

        <Sec title="Tools" />
        <Group>
          <Item icon={Download}  label="Social Downloader" desc="Save from IG, X, FB, YT" onClick={() => nav('/social')} />
          <Item icon={RefreshCw} label="File Converter"    desc="PDF to Image & more"      onClick={() => nav('/convert')} />
          <Item icon={Layout}    label="Portfolio Maker"   desc="Build a 1-page site"      onClick={() => nav('/portfolio')} isLast />
        </Group>

        <div className="mt-8 flex justify-center items-center gap-1.5 opacity-30">
          <Shield size={10} />
          <span className="text-[9px] font-[700] uppercase tracking-[0.2em] text-[#75757e]">No Logs. No Tracking.</span>
        </div>
      </div>
    </div>
  );
};

export default Home;

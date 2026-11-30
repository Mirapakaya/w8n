import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Video, Copy, ChevronRight } from 'lucide-react';
import { generateKacId } from '../services/utils';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

const Sec: React.FC<{ title: string }> = ({ title }) => (
  <div className="px-5 pb-1.5 pt-5 text-[10px] font-[700] text-[#75757e] dark:text-[#818181] uppercase tracking-[0.15em]">{title}</div>
);
const Group: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white dark:bg-[#191919] rounded-[11px] overflow-hidden mx-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">{children}</div>
);

export const Meeting: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const [roomCode, setRoomCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [inCall, setInCall] = useState(false);
  const toast = useToast();
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);

  const startCall = (code: string, isNew = false) => {
    setInCall(true); setRoomCode(code);
    if (!((window as any).JitsiMeetExternalAPI)) {
      const s = document.createElement('script');
      s.src = 'https://meet.jit.si/external_api.js';
      s.async = true;
      s.onload = () => initJitsi(code, isNew);
      document.body.appendChild(s);
    } else { initJitsi(code, isNew); }
  };

  const initJitsi = (code: string, isNew: boolean) => {
    if (!jitsiContainerRef.current) return;
    api.fetch('/api/log', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action: isNew?'meet_create':'meet_join', room:code }) }).catch(()=>{});
    const options = { roomName:`KactusMeet_${code}`, width:'100%', height:'100%', parentNode:jitsiContainerRef.current, configOverwrite:{ startWithAudioMuted:false, startWithVideoMuted:false, prejoinPageEnabled:false, disableDeepLinking:true }, interfaceConfigOverwrite:{ TOOLBAR_BUTTONS:['microphone','camera','hangup','chat','tileview'] } };
    jitsiApiRef.current = new ((window as any).JitsiMeetExternalAPI)('meet.jit.si', options);
    jitsiApiRef.current.addListener('videoConferenceLeft', () => { setInCall(false); jitsiApiRef.current?.dispose(); });
  };

  useEffect(() => { if (roomId) startCall(roomId.toUpperCase()); }, [roomId]);
  useEffect(() => () => { jitsiApiRef.current?.dispose(); }, []);

  if (inCall) {
    return (
      <div className="flex-1 flex flex-col min-h-full bg-black relative">
        <div className="flex-1 relative overflow-hidden" ref={jitsiContainerRef} />
        <div className="absolute top-4 left-4 z-50">
          <div className="bg-black/80 backdrop-blur-md rounded-[11px] px-3.5 py-2.5 border border-[rgba(255,255,255,0.1)] flex items-center gap-3 cursor-pointer"
            onClick={() => { const link = `${window.location.protocol}//${window.location.host}/meet/${roomCode}`; navigator.clipboard.writeText(link); toast.success('Copied','Meeting link copied'); }}>
            <div className="text-[9px] font-[700] text-[#818181] uppercase tracking-[0.12em]">Room</div>
            <div className="text-[14px] font-mono font-[700] text-white flex items-center gap-2">{roomCode}<Copy size={12}/></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="max-w-xl mx-auto w-full pt-5 pb-8">
        <div className="mx-5 mb-4">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Secure Meet</h1>
          <p className="text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mt-0.5">No account required.</p>
        </div>

        <Sec title="Start or Join" />
        <Group>
          <div onClick={() => startCall(generateKacId(), true)}
            className="flex items-center justify-between pl-4 pr-4 h-[54px] cursor-pointer active:bg-[rgba(0,0,0,0.03)] dark:active:bg-[rgba(255,255,255,0.03)] border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)] transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 bg-[#30bd1b]/15 rounded-full flex items-center justify-center">
                <Video size={14} className="text-[#30bd1b] dark:text-[#37aa42]" fill="currentColor" />
              </div>
              <span className="text-[14px] font-[500] text-[#0f0f0f] dark:text-[#e1e1e1]">Start New Call</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[#adadb7]" strokeWidth={2.5} />
          </div>
          <div className="p-3.5 flex gap-2.5">
            <input value={joinCode} onChange={e => setJoinCode(e.target.value)}
              className="flex-1 bg-[#f4f4f4] dark:bg-[#282828] rounded-[9px] px-3 py-2 outline-none text-[13px] font-mono uppercase text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.05)_inset]"
              placeholder="ENTER ROOM CODE" />
            <button onClick={() => { if (joinCode) startCall(joinCode.toUpperCase()); }} disabled={!joinCode}
              className="bg-[#2f8af9] dark:bg-[#2a7ce1] text-white w-20 shrink-0 rounded-[9px] text-[12px] font-[700] disabled:opacity-40 transition-opacity">
              JOIN
            </button>
          </div>
        </Group>

        <Sec title="About" />
        <div className="mx-4 text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] leading-relaxed">
          Encrypted meetings powered by Jitsi. Fully peer-to-peer. Share the room code to invite.
        </div>
      </div>
    </div>
  );
};

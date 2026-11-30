import React, { useState, useEffect, useRef } from 'react';
import Peer, { DataConnection } from 'peerjs';
import { io, Socket } from 'socket.io-client';
import {
  Send, Copy, ArrowLeft, MoreVertical, Trash2, X, Check,
  Image as ImageIcon, Mic, Paperclip, Video, LogOut, Reply,
  File as FileIcon, Download, Eye, EyeOff, Music,
  Loader2, Clock, ChevronRight, User, Hash
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { generateKacId, formatFileSize, getPeerConfig } from '../services/utils';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { ImagePreviewModal } from '../components/ui/ImagePreviewModal';

interface Message {
  id: string; type: 'text'|'image'|'audio'|'video'|'file'|'system'|'deleted';
  content?: string; fileUrl?: string; fileName?: string; fileSize?: number;
  from: string; userName: string; timestamp: string;
  replyToId?: string; allowDownload?: boolean; viewOnce?: boolean;
  viewed?: boolean; seenBy?: string[]; previewUrl?: string; selfDestructAt?: number;
}
interface Member { peerId: string; userName: string; online: boolean; lastSeen: string; }

const MediaViewer = ({ src, type, onClose, canDownload, isViewOnce, fileName }: any) => {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-4 select-none" onContextMenu={e => e.preventDefault()}>
      <div className="absolute top-5 right-5 flex gap-3 z-50">
        {canDownload && !isViewOnce && <a href={src} download={fileName} className="p-2.5 bg-[#191919] rounded-[10px] text-[#e1e1e1] hover:text-white border border-[rgba(255,255,255,0.08)]"><Download size={18} /></a>}
        <button onClick={onClose} className="p-2.5 bg-[#191919] rounded-[10px] text-[#e1e1e1] hover:text-white border border-[rgba(255,255,255,0.08)]"><X size={18} /></button>
      </div>
      <div className="w-full h-full flex items-center justify-center max-w-7xl max-h-[85vh]">
        {type === 'image' && <img src={src} className="max-w-full max-h-full object-contain pointer-events-none select-none" draggable={false} />}
        {type === 'video' && <video src={src} controls autoPlay className="max-w-full max-h-full" controlsList="nodownload nofullscreen" onContextMenu={e=>e.preventDefault()} />}
        {type === 'audio' && <div className="bg-[#191919] p-10 rounded-[16px] flex flex-col items-center gap-5 border border-[rgba(255,255,255,0.08)]"><Music size={48} className="text-[#e1e1e1]"/><audio src={src} controls autoPlay className="w-[280px]" /></div>}
      </div>
    </div>
  );
};

export const TempChat: React.FC = () => {
  const navigate = useNavigate();
  const { roomId } = useParams<{roomId?: string}>();
  const toast = useToast();
  const [myId, setMyId]       = useState('');
  const [userName, setUserName] = useState(localStorage.getItem('kac_username') || '');
  const [joined, setJoined]   = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [text, setText]       = useState('');
  const [stagedFile, setStagedFile] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [replyTo, setReplyTo] = useState<Message|null>(null);
  const [allowDownload, setAllowDownload] = useState(false);
  const [viewOnce, setViewOnce] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [viewerMedia, setViewerMedia] = useState<any>(null);
  const [imagePreview, setImagePreview] = useState<{file: File; isOpen: boolean}|null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [leaveRequested, setLeaveRequested] = useState(false);
  const [leaveTimer, setLeaveTimer] = useState(0);
  const [leaveApprovals, setLeaveApprovals] = useState(0);
  const [timer, setTimer] = useState(0);
  const pullStartRef = useRef<number>(0);
  const connsRef = useRef<Map<string, DataConnection>>(new Map());
  const peerRef  = useRef<Peer|null>(null);
  const socketRef = useRef<Socket|null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTO  = useRef<NodeJS.Timeout|null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleVisibility = () => { document.body.style.filter = document.hidden ? 'blur(12px)' : 'none'; };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => { document.removeEventListener('visibilitychange', handleVisibility); document.body.style.filter = 'none'; };
  }, []);

  useEffect(() => {
    const iv = setInterval(() => {
      const now = Date.now();
      setMessages(prev => prev.map(m => m.selfDestructAt && now >= m.selfDestructAt && m.type !== 'deleted' ? { ...m, type: 'deleted', content: '', fileUrl: undefined } : m));
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    let id = sessionStorage.getItem('kac_peer_id');
    if (!id) { id = generateKacId(); sessionStorage.setItem('kac_peer_id', id); }
    const p = new Peer(id, getPeerConfig());
    p.on('open', pid => { setMyId(pid); if (roomId && userName) joinRoom(roomId, userName, pid); });
    p.on('connection', conn => { conn.on('data', d => handleP2PData(d)); conn.on('open', () => connsRef.current.set(conn.peer, conn)); connsRef.current.set(conn.peer, conn); });
    peerRef.current = p;
    const socket = io({ transports: ["websocket"], reconnection: true, reconnectionAttempts: 10 });
    socketRef.current = socket;
    socket.on('receive_message', (data: any) => {
      if (data.message) {
        setMessages(p => { if (p.find(x => x.id === data.message.id)) return p; return [...p, data.message].sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()); });
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    });
    return () => { p.destroy(); socket.disconnect(); };
  }, []);

  const joinRoom = async (code: string, name: string, pid: string) => {
    try { await api.fetch(`/api/chat/${code}/join`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ peerId: pid, userName: name }) }); } catch {}
    setJoined(true); syncMessages(true); socketRef.current?.emit('join_room', code);
  };

  const syncMessages = async (full = false) => {
    try {
      const res = await api.fetch(`/api/chat/${roomId}`);
      const data = await res.json();
      if (data.messages) {
        const mapped: Message[] = data.messages.map((m: any) => ({ id:m.id, type:m.type, content:m.content, fileUrl:m.fileUrl, fileName:m.fileName, fileSize:m.fileSize, from:m.from||m.userId, userName:m.userName, timestamp:m.createdAt, replyToId:m.replyToId, allowDownload:m.allowDownload, viewOnce:m.content==='VIEW_ONCE_MEDIA', seenBy:[] }));
        setMessages(prev => {
          const merged = [...prev];
          mapped.forEach(s => { if (!merged.find(x => x.id === s.id)) merged.push(s); });
          if (data.room?.members) data.room.members.forEach((m: Member) => { if (m.peerId !== myId && !connsRef.current.has(m.peerId)) { const c = peerRef.current?.connect(m.peerId); if (c) { c.on('data', d => handleP2PData(d)); c.on('open', () => connsRef.current.set(c.peer, c)); connsRef.current.set(c.peer, c); } } });
          return merged.sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        });
      }
      if (data.room?.members) setMembers(data.room.members);
    } catch {}
  };

  const handleP2PData = (data: any) => {
    if (data.type === 'typing') setTypingUsers(p => { const n = new Set(p); data.isTyping ? n.add(data.userName) : n.delete(data.userName); return n; });
    if (data.type === 'seen') setMessages(p => p.map(m => m.id === data.msgId ? { ...m, seenBy: [...(m.seenBy||[]), data.userId] } : m));
    if (data.type === 'delete') setMessages(p => p.map(m => m.id === data.msgId ? { ...m, type:'deleted', content:'', fileUrl:undefined } : m));
    if (data.type === 'leave_req') { toast.info('Exit', `${data.userName} wants to leave.`); sendMessage('system', `${data.userName} requesting to leave…`, undefined, true); }
    if (data.type === 'approve_leave' && data.targetId === myId) setLeaveApprovals(p => p+1);
  };

  useEffect(() => { if (joined && roomId) syncMessages(); }, [joined, roomId]);
  useEffect(() => { const others = members.filter(m => m.peerId !== myId && m.online); if (leaveRequested && others.length > 0 && leaveApprovals >= others.length) performLeave(); }, [leaveApprovals, members, leaveRequested]);
  useEffect(() => { if (leaveRequested && leaveTimer > 0) { const i = setInterval(() => setLeaveTimer(p => p-1), 1000); return () => clearInterval(i); } }, [leaveRequested, leaveTimer]);

  const requestLeave = () => {
    const others = members.filter(m => m.peerId !== myId && m.online);
    if (others.length === 0) { performLeave(); return; }
    if (!leaveRequested) { setLeaveRequested(true); setLeaveTimer(30); setLeaveApprovals(0); connsRef.current.forEach(c => c.open && c.send({ type:'leave_req', userName, peerId:myId })); }
    else if (leaveTimer === 0) performLeave();
  };

  const approveLeave = (targetId: string) => {
    connsRef.current.forEach(c => c.open && c.send({ type:'approve_leave', targetId }));
    setMessages(p => p.filter(m => !(m.type === 'system' && m.content?.includes('requesting to leave'))));
    toast.success('Approved', 'You let them go.');
  };

  const performLeave = async () => {
    if (roomId) {
      try { await api.fetch('/api/archive', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ messages }) }); } catch {}
      await api.fetch(`/api/chat/${roomId}/leave`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ peerId: myId }) }).catch(()=>{});
    }
    setJoined(false); setMessages([]); setLeaveRequested(false); navigate('/chat');
  };

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    connsRef.current.forEach(c => c.open && c.send({ type:'typing', userName, isTyping: true }));
    if (typingTO.current) clearTimeout(typingTO.current);
    typingTO.current = setTimeout(() => connsRef.current.forEach(c => c.open && c.send({ type:'typing', userName, isTyping: false })), 1000);
  };

  const deleteMessage = (msgId: string) => {
    setMessages(p => p.map(m => m.id === msgId ? { ...m, type:'deleted', content:'', fileUrl:undefined } : m));
    connsRef.current.forEach(c => c.open && c.send({ type:'delete', msgId }));
    api.fetch('/api/chat/action', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action:'delete_message', roomCode:roomId, payload:{ id:msgId } }) }).catch(()=>{});
  };

  useEffect(() => {
    if (!joined || !roomId || document.hidden) return;
    const unseenIds = messages.filter(m => m.from !== myId && !(m.seenBy||[]).includes(myId)).map(m => m.id);
    if (unseenIds.length > 0) {
      setMessages(prev => prev.map(m => unseenIds.includes(m.id) ? { ...m, seenBy:[...(m.seenBy||[]), myId] } : m));
      unseenIds.forEach(id => { connsRef.current.forEach(c => c.open && c.send({ type:'seen', msgId:id, userId:myId })); socketRef.current?.emit('seen_message', { roomId, msgId:id, userId:myId }); });
    }
  }, [messages, joined, roomId, myId]);

  const sendMessage = async (type: Message['type'], content?: string, fileData?: any, isSystem = false) => {
    if (!roomId) return;
    let finalFile = fileData?.url ? fileData : null;
    const fileToUpload = fileData?.file || stagedFile?.file;
    let previewUrl = fileToUpload && !finalFile ? URL.createObjectURL(fileToUpload) : undefined;
    const tempId = crypto.randomUUID();
    const isArchive = fileToUpload?.name?.match(/\.(zip|rar|7z|tar|gz)$/i);
    const msg: Message = { id:tempId, type, content: isSystem ? content : (type==='text' ? text : (viewOnce ? 'VIEW_ONCE_MEDIA' : (content||''))), fileUrl:previewUrl, fileName:fileToUpload?.name||finalFile?.name, fileSize:fileToUpload?.size||finalFile?.size, from:myId, userName:isSystem?'System':userName, timestamp:new Date().toISOString(), replyToId:replyTo?.id, allowDownload:isSystem?true:(isArchive?true:allowDownload), viewOnce:isSystem?false:viewOnce, seenBy:[], previewUrl, selfDestructAt:timer>0?Date.now()+timer*1000:undefined };
    setMessages(p => [...p, msg]);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior:'smooth' }), 100);
    if (!isSystem) { setText(''); setStagedFile(null); setReplyTo(null); setViewOnce(false); setAllowDownload(false); }
    if (fileToUpload && !finalFile) {
      setUploading(true);
      const fd = new FormData(); fd.append('file', fileToUpload);
      try {
        const res = await api.fetch('/api/share/upload', { method:'POST', body:fd });
        const d = await res.json();
        if (d.success) {
          
          const pfx=["ktf","kxr","fkt","rxk","tfk","xkf"]; const rnd=pfx[Math.floor(Math.random()*pfx.length)]; const tusUrl = `https://tus.kac.pw/${rnd}/${d.id}`;
          finalFile = { url:tusUrl, name:fileToUpload.name, size:fileToUpload.size };
          msg.fileUrl = finalFile.url;
          setMessages(p => p.map(m => m.id === tempId ? { ...m, fileUrl:finalFile.url } : m));
        } else throw new Error('Upload failed');
      } catch { setUploading(false); toast.error('Error','Upload failed'); setMessages(p => p.filter(m => m.id !== tempId)); return; }
      setUploading(false);
    }
    socketRef.current?.emit('send_message', { roomId, message:msg });
    connsRef.current.forEach(c => c.open && c.send({ type:'message', message:msg }));
    api.fetch(`/api/chat/${roomId}/message`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(msg) }).catch(()=>{});
  };

  const openMedia = (msg: Message) => { setViewerMedia({ src:msg.fileUrl, type:msg.type, fileName:msg.fileName, canDownload:msg.allowDownload, isViewOnce:msg.viewOnce }); if (msg.viewOnce) setMessages(p => p.map(m => m.id === msg.id ? { ...m, viewed:true } : m)); };

  if (!roomId || !joined) {
    return (
      <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
        <div className="max-w-sm mx-auto w-full pt-6 px-5 pb-4">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px] mb-1 text-center">Secret Chat</h1>
          <p className="text-center text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mb-6">Private. Messages delete in 24 hours.</p>
          <div className="bg-white dark:bg-[#191919] rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] overflow-hidden mb-3">
            <div className="flex items-center px-4 h-[52px] border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)]">
              <User className="w-4 h-4 text-[#adadb7] mr-3" />
              <input value={userName} onChange={e => setUserName(e.target.value)} className="flex-1 bg-transparent outline-none text-[14px] font-[500] text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7]" placeholder="Your name" />
            </div>
            <div className="flex items-center px-4 h-[52px]">
              <Hash className="w-4 h-4 text-[#adadb7] mr-3" />
              <input value={text} onChange={e => setText(e.target.value.toUpperCase())} className="flex-1 bg-transparent outline-none text-[14px] font-[500] font-mono uppercase text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7]" placeholder="ROOM CODE" />
            </div>
          </div>
          <div className="flex gap-2.5">
            <button onClick={() => { const c = 'KAC-CHAT-' + generateKacId().replace('KAC-',''); joinRoom(c, userName||'Host', myId); navigate(`/chat/${c}`); }}
              className="flex-1 h-10 rounded-[9px] bg-white dark:bg-[#191919] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] text-[#0f0f0f] dark:text-[#e1e1e1] font-[600] text-[13px] transition-colors hover:bg-[#f4f4f4] dark:hover:bg-[#242424]">
              New Room
            </button>
            <button onClick={() => { let c = (roomId||text).toUpperCase(); if (!c.startsWith('KAC-CHAT-')) c='KAC-CHAT-'+c.replace('KAC-',''); joinRoom(c,userName,myId); if (!roomId) navigate(`/chat/${c}`); }}
              className="flex-1 h-10 rounded-[9px] bg-[#0f0f0f] dark:bg-[#e1e1e1] text-white dark:text-black font-[600] text-[13px] transition-colors hover:opacity-90">
              Join Room
            </button>
          </div>
          {roomId && <div className="mt-3 text-center text-[11px] text-[#adadb7]">Joining {roomId}…</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-full bg-white dark:bg-black relative overflow-hidden">
      {viewerMedia && <MediaViewer {...viewerMedia} onClose={() => setViewerMedia(null)} />}
      {imagePreview && <ImagePreviewModal file={imagePreview.file} isOpen={imagePreview.isOpen} onClose={() => setImagePreview(null)} onSend={(file, caption) => { setImagePreview(null); sendMessage('image', caption, { file, type:'image' }); }} />}

      <div className="h-[52px] shrink-0 border-b border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] flex items-center justify-between px-4 bg-white/90 dark:bg-black/90 backdrop-blur-xl z-20">
        <div className="flex items-center gap-3">
          <button onClick={requestLeave} className="w-8 h-8 flex items-center justify-center rounded-[8px] hover:bg-[#f4f4f4] dark:hover:bg-[#191919] text-[#0f0f0f] dark:text-[#e1e1e1] transition-colors">
            {leaveRequested ? (leaveTimer > 0 ? <span className="text-[11px] font-mono font-[700]">{leaveTimer}</span> : <LogOut size={16}/>) : <ArrowLeft size={16}/>}
          </button>
          <div>
            <div className="font-[600] text-[13px] text-[#0f0f0f] dark:text-[#e1e1e1] leading-none">{roomId}</div>
            <div className="text-[10px] text-[#75757e] dark:text-[#818181] mt-0.5">
              {typingUsers.size > 0 ? <span className="text-[#2f8af9] dark:text-[#2a7ce1] font-[600]">{Array.from(typingUsers).join(', ')} typing…</span> : <span>{members.length} peers</span>}
            </div>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={() => navigator.clipboard.writeText(roomId)} className="w-8 h-8 flex items-center justify-center rounded-[8px] hover:bg-[#f4f4f4] dark:hover:bg-[#191919] text-[#75757e] transition-colors"><Copy size={15}/></button>
          <button onClick={() => setShowMenu(!showMenu)} className="w-8 h-8 flex items-center justify-center rounded-[8px] hover:bg-[#f4f4f4] dark:hover:bg-[#191919] text-[#75757e] transition-colors"><MoreVertical size={15}/></button>
        </div>
      </div>

      {showMenu && (
        <div className="absolute top-14 right-3 bg-white dark:bg-[#191919] border border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] shadow-[0_8px_32px_rgba(0,0,0,0.12)] rounded-[11px] w-48 z-30 overflow-hidden">
          <div className="px-4 py-3 border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)]">
            <div className="text-[9px] font-[700] text-[#adadb7] uppercase tracking-[0.12em] mb-1.5">Members</div>
            {members.map(m => <div key={m.peerId} className="flex justify-between items-center text-[12.5px] py-0.5"><span className="text-[#0f0f0f] dark:text-[#e1e1e1]">{m.userName}</span><span className="w-1.5 h-1.5 rounded-full bg-[#30bd1b]" /></div>)}
          </div>
          <button onClick={requestLeave} className="w-full text-left px-4 py-2.5 text-[13px] font-[500] text-[#ed2236] hover:bg-[rgba(237,34,54,0.06)] transition-colors">End Session</button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f4f4f4] dark:bg-[#0a0a0a] scrollbar-hide"
        onTouchStart={e => { if (e.currentTarget.scrollTop === 0) pullStartRef.current = e.touches[0].clientY; }}
        onTouchMove={e => { if (pullStartRef.current > 0 && e.touches[0].clientY > pullStartRef.current + 50 && !refreshing) { setRefreshing(true); syncMessages(true).then(() => { setTimeout(() => setRefreshing(false),1000); pullStartRef.current=0; }); } }}
        onTouchEnd={() => { pullStartRef.current = 0; }}>
        {refreshing && <div className="flex justify-center py-2"><Loader2 className="animate-spin text-[#adadb7]" size={16} /></div>}
        {messages.map(msg => {
          const isMe = msg.from === myId;
          if (msg.type === 'system') return (
            <div key={msg.id} className="flex flex-col items-center my-4 gap-1.5 opacity-50">
              <span className="text-[10px] font-[600] uppercase tracking-[0.12em] text-[#75757e]">{msg.content}</span>
              {msg.content?.includes('requesting to leave') && !isMe && <button onClick={() => approveLeave(msg.from)} className="bg-[#0f0f0f] dark:bg-[#e1e1e1] text-white dark:text-black text-[10px] px-3 py-1 rounded-full font-[700] uppercase tracking-wide">Approve</button>}
            </div>
          );
          const isMedia = ['image','video','audio'].includes(msg.type);
          const isDeleted = msg.type === 'deleted';
          const seenCount = (msg.seenBy||[]).filter(id => id !== myId).length;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe?'items-end':'items-start'} max-w-[82%] ${isMe?'self-end':'self-start'} group`}>
              {!isMe && <span className="text-[9px] font-[700] text-[#adadb7] ml-1 mb-1 uppercase tracking-[0.1em]">{msg.userName}</span>}
              <div className={`relative px-3.5 py-2.5 text-[14px] rounded-[11px] ${isMe ? 'bg-[#0f0f0f] text-white dark:bg-[#e1e1e1] dark:text-black rounded-tr-[3px]' : 'bg-white text-[#0f0f0f] dark:bg-[#191919] dark:text-[#e1e1e1] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] rounded-tl-[3px]'} ${isDeleted ? 'opacity-40' : ''}`}>
                {msg.replyToId && <div className="text-[10px] opacity-50 mb-1.5 border-l-2 border-current pl-2">Reply…</div>}
                {isDeleted ? <span className="italic text-[12px] opacity-50">Deleted</span> : (
                  <>
                    {msg.viewOnce && !isMe ? (
                      <button disabled={msg.viewed} onClick={() => openMedia(msg)} className="flex items-center gap-1.5 text-[12px] font-[600]">
                        {msg.viewed ? <EyeOff size={14}/> : <Eye size={14}/>} {msg.viewed ? 'Viewed' : 'View Once'}
                      </button>
                    ) : (
                      <>
                        {msg.type === 'text' && <p className="leading-relaxed">{msg.content}</p>}
                        {isMedia && <div className="mt-1 mb-0.5 rounded-[8px] overflow-hidden cursor-pointer" onClick={() => openMedia(msg)}>
                          {msg.type === 'image' && <img src={msg.previewUrl||msg.fileUrl} className="max-h-52 object-cover" />}
                          {msg.type === 'video' && <video src={msg.previewUrl||msg.fileUrl} className="max-h-52" />}
                          {msg.type === 'audio' && <div className="flex items-center gap-2 px-2 py-1.5 text-[12px]"><Music size={13}/> Audio</div>}
                        </div>}
                        {msg.type === 'file' && <div className="flex items-center gap-2.5 p-0.5">
                          <div className={`p-2 rounded-[7px] ${isMe?'bg-white/20':'bg-[#f4f4f4] dark:bg-[#282828]'}`}><FileIcon size={15}/></div>
                          <div className="min-w-0 pr-2"><div className="truncate font-[600] text-[11px]">{msg.fileName}</div><div className="text-[10px] opacity-50">{formatFileSize(msg.fileSize||0)}</div></div>
                          {msg.allowDownload && <a href={msg.fileUrl} download onClick={e => e.stopPropagation()}><Download size={14}/></a>}
                        </div>}
                      </>
                    )}
                  </>
                )}
              </div>
              {!isDeleted && <div className="flex items-center gap-2 mt-0.5 px-1">
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setReplyTo(msg)} className="text-[#adadb7] hover:text-[#0f0f0f] dark:hover:text-[#e1e1e1]"><Reply size={11}/></button>
                  {isMe && <button onClick={() => deleteMessage(msg.id)} className="text-[#adadb7] hover:text-[#ed2236]"><Trash2 size={11}/></button>}
                </div>
                <span className="text-[9px] text-[#adadb7] font-mono">{msg.timestamp && !isNaN(new Date(msg.timestamp).getTime()) ? new Date(msg.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) : ''  }</span>
                {isMe && <div className="flex items-center ml-0.5">{seenCount > 0 ? <><Check size={12} className="text-[#2f8af9] dark:text-[#2a7ce1]" strokeWidth={3}/><Check size={12} className="text-[#2f8af9] dark:text-[#2a7ce1] -ml-1" strokeWidth={3}/></> : <Check size={12} className="text-[#adadb7]" strokeWidth={3}/>}</div>}
              </div>}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="bg-white dark:bg-black border-t border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] pt-2.5 px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] sticky bottom-0 z-30">
        {replyTo && <div className="flex justify-between items-center bg-[#f4f4f4] dark:bg-[#191919] px-3 py-2 rounded-[9px] mb-2 text-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]"><span className="font-[600] text-[#0f0f0f] dark:text-[#e1e1e1]">Reply to {replyTo.userName}</span><button onClick={() => setReplyTo(null)}><X size={12}/></button></div>}
        {stagedFile && <div className="flex justify-between items-center bg-[#f4f4f4] dark:bg-[#191919] px-3 py-2 rounded-[9px] mb-2 text-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">
          <div className="flex items-center gap-2"><FileIcon size={12}/><span className="font-[500]">{stagedFile.file.name}</span></div>
          <div className="flex items-center gap-2">
            {!stagedFile.file.name.match(/\.(zip|rar|7z)$/i) && <><button onClick={() => setAllowDownload(!allowDownload)} className={allowDownload?'text-[#30bd1b]':'text-[#adadb7]'}><Download size={14}/></button>{stagedFile.type!=='file'&&<button onClick={() => setViewOnce(!viewOnce)} className={viewOnce?'text-[#2f8af9]':'text-[#adadb7]'}><EyeOff size={14}/></button>}</>}
            <button onClick={() => { setStagedFile(null); setViewOnce(false); }}><X size={12}/></button>
          </div>
        </div>}
        <div className="flex items-center gap-2.5">
          <input type="file" accept="*/*" ref={fileInputRef} className="hidden" onChange={e => { const f = e.target.files?.[0]; if(f) { if(f.type.startsWith('image')) setImagePreview({file:f,isOpen:true}); else setStagedFile({file:f,type:f.type.startsWith('video')?'video':f.type.startsWith('audio')?'audio':'file'}); } }} />
          <button onClick={() => fileInputRef.current?.click()} className="w-8 h-8 flex items-center justify-center rounded-[8px] text-[#75757e] hover:bg-[#f4f4f4] dark:hover:bg-[#191919] transition-colors"><Paperclip size={17}/></button>
          <button onClick={() => setTimer(p => p===0?10:p===10?60:p===60?300:0)} className={`w-8 h-8 flex items-center justify-center rounded-[8px] transition-colors relative ${timer>0?'text-[#ed2236]':'text-[#75757e] hover:bg-[#f4f4f4] dark:hover:bg-[#191919]'}`}>
            <Clock size={17}/>
            {timer>0&&<span className="absolute -top-1 -right-1 bg-[#ed2236] text-white text-[7px] font-[700] px-1 rounded-full">{timer<60?`${timer}s`:`${timer/60}m`}</span>}
          </button>
          <div className="flex-1 bg-[#f4f4f4] dark:bg-[#191919] rounded-[9px] min-h-[38px] flex items-center px-3.5 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] focus-within:shadow-[0_0_0_2px_#2f8af9_inset] transition-shadow">
            <input value={text} onChange={handleTyping} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&sendMessage('text')} placeholder="Message…" className="w-full bg-transparent border-none outline-none text-[14px] text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7]" />
          </div>
          {text||stagedFile ? (
            <button onClick={() => sendMessage(stagedFile?stagedFile.type:'text')} disabled={uploading} className="w-9 h-9 bg-[#0f0f0f] dark:bg-[#e1e1e1] text-white dark:text-black rounded-[9px] flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity active:scale-95">
              <Send size={17}/>
            </button>
          ) : (
            <button className="w-8 h-8 flex items-center justify-center rounded-[8px] text-[#75757e] hover:bg-[#f4f4f4] dark:hover:bg-[#191919] transition-colors"><Mic size={17}/></button>
          )}
        </div>
      </div>
    </div>
  );
};

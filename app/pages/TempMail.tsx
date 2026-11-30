import React, { useState, useEffect, useRef } from 'react';
import { Copy, RefreshCw, Ghost, ChevronRight, Inbox, Loader2, Check, ArrowLeft, Trash2, X } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import * as mailService from '../services/mailService';
import { db } from '../services/db';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import { useDialog } from '../context/DialogContext';
import { BottomSheet } from '../components/ui/BottomSheet';

const Sec: React.FC<{ title: string }> = ({ title }) => (
  <div className="px-5 pb-1.5 pt-5 text-[10px] font-[700] text-[#75757e] dark:text-[#818181] uppercase tracking-[0.15em]">{title}</div>
);
const Group: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white dark:bg-[#191919] rounded-[11px] overflow-hidden mx-4 shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">{children}</div>
);

export const TempMail: React.FC = () => {
  const [account, setAccount]   = useState<any>(null);
  const [emails, setEmails]     = useState<any[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [content, setContent]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab]           = useState<'inbox' | 'notifications'>('inbox');
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState<'all' | 'unread'>('all');
  const [showFilter, setShowFilter] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const toast = useToast();
  const { showDialog } = useDialog();

  const filtered = emails.filter(e => {
    const matchTab = tab === 'inbox'
      ? !e.from.includes('noreply') && !e.from.includes('notification')
      : (e.from.includes('noreply') || e.from.includes('notification'));
    return matchTab
      && (e.subject.toLowerCase().includes(search.toLowerCase()) || e.from.toLowerCase().includes(search.toLowerCase()))
      && (filter === 'all' ? true : !e.read);
  });

  useEffect(() => {
    const load = async () => {
      const saved = await db.inboxes.orderBy('createdAt').last();
      if (saved) setAccount(saved); else createNew();
    };
    load();
    const socket = io();
    socketRef.current = socket;
    socket.on('mail_stream', (msgs: any[]) => {
      setRefreshing(false);
      if (msgs?.length > 0) {
        setEmails(prev => msgs.map(ne => {
          const ex = prev.find(pe => pe.id === ne.id);
          return ex ? { ...ne, read: ex.read } : { ...ne, read: false };
        }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      }
    });
    return () => { socket.disconnect(); };
  }, []);

  useEffect(() => {
    if (!account || !socketRef.current) return;
    socketRef.current.emit('join_mail', account.address);
    checkMail();
    const iv = setInterval(checkMail, 5000);
    return () => clearInterval(iv);
  }, [account]);

  const createNew = async () => {
    setLoading(true);
    try {
      const acc = await mailService.createAccount();
      await db.inboxes.add({ ...acc, createdAt: Date.now() });
      setAccount(acc); setEmails([]); setActiveId(null);
      toast.success('New Inbox', acc.address);
    } catch { showDialog('Error', 'Could not generate address.', 'error'); }
    setLoading(false);
  };

  const checkMail = () => {
    if (!account || !socketRef.current) return;
    setRefreshing(true);
    socketRef.current.emit('check_mail', { token: account.token });
  };

  const openEmail = async (email: any) => {
    setActiveId(email.id); setContent('');
    try {
      const data = await mailService.getMessageDetails(account.token, email.id);
      setContent(data.html?.[0] || data.text || 'No content.');
      setEmails(prev => prev.map(e => e.id === email.id ? { ...e, read: true } : e));
    } catch { setContent('Error loading content.'); }
  };

  const activeEmail = emails.find(e => e.id === activeId);

  if (activeId && activeEmail) {
    return (
      <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
        <div className="sticky top-0 bg-[#f4f4f4]/90 dark:bg-[#0a0a0a]/90 backdrop-blur-md border-b border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] z-10 shrink-0">
          <div className="flex items-center justify-between h-[52px] px-4">
            <button onClick={() => setActiveId(null)} className="flex items-center gap-2 text-[#0f0f0f] dark:text-[#e1e1e1] font-[600] text-[13px]">
              <ArrowLeft className="w-4 h-4" strokeWidth={2.5} /> Back
            </button>
            <button className="text-[#75757e] hover:text-[#ed2236] transition-colors"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
        <div className="flex-1 p-4 pb-6">
          <div className="bg-white dark:bg-[#191919] rounded-[11px] border border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] shadow-[0_0_0_1px_rgba(0,0,0,0.03)_inset] p-6 max-w-3xl mx-auto">
            <h1 className="text-[18px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-tight mb-1">{activeEmail.subject}</h1>
            <div className="flex justify-between items-center mb-5">
              <span className="text-[12px] font-[500] text-[#75757e]">{activeEmail.from}</span>
              <span className="text-[11px] font-mono text-[#adadb7]">{new Date(activeEmail.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="h-px bg-[rgba(0,0,0,0.06)] dark:bg-[rgba(255,255,255,0.06)] mb-5" />
            <div className="min-h-[200px] text-[#0f0f0f] dark:text-[#e1e1e1] text-[14px] leading-relaxed break-words">
              {content ? <div dangerouslySetInnerHTML={{ __html: content }} className="prose dark:prose-invert max-w-none overflow-x-hidden" />
                : <div className="flex justify-center py-8"><RefreshCw className="animate-spin text-[#adadb7]" size={18} /></div>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="w-full max-w-2xl mx-auto pt-5 pb-4">
        <div className="mx-5 mb-4">
          <div className="flex justify-between items-center mb-3">
            <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">Burner Mail</h1>
            <div className="flex gap-2">
              <Button variant="icon" onClick={createNew} disabled={loading} title="New Address">
                <Ghost size={16} />
              </Button>
              <Button variant="icon" onClick={checkMail} title="Refresh">
                <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              </Button>
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            {(['inbox','notifications'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-[8px] text-[12px] font-[600] transition-colors ${tab === t ? 'bg-[#0f0f0f] text-white dark:bg-[#e1e1e1] dark:text-black' : 'bg-[#f4f4f4] dark:bg-[#191919] text-[#75757e] dark:text-[#818181] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]'}`}>
                {t === 'inbox' ? 'Primary' : 'Spam'}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="flex-1 h-9 bg-white dark:bg-[#191919] rounded-[9px] border border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] flex items-center px-3 gap-2">
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search emails…"
                className="flex-1 bg-transparent outline-none text-[13px] text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7]" />
              {search && <button onClick={() => setSearch('')}><X size={13} className="text-[#adadb7]" /></button>}
            </div>
            <button onClick={() => setShowFilter(true)}
              className="h-9 px-3 bg-white dark:bg-[#191919] border border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] rounded-[9px] text-[12px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] flex items-center gap-1.5 capitalize">
              {filter} <ChevronRight className="rotate-90" size={12} />
            </button>
          </div>
        </div>

        <BottomSheet isOpen={showFilter} onClose={() => setShowFilter(false)} title="Filter">
          <div className="flex flex-col gap-2">
            {(['all','unread'] as const).map(f => (
              <button key={f} onClick={() => { setFilter(f); setShowFilter(false); }}
                className={`p-3.5 rounded-[9px] text-left font-[500] text-[14px] flex justify-between items-center transition-colors ${filter === f ? 'bg-[#f4f4f4] dark:bg-[#282828] text-[#0f0f0f] dark:text-[#e1e1e1]' : 'text-[#75757e] dark:text-[#818181] hover:bg-[#f4f4f4] dark:hover:bg-[#242424]'}`}>
                <span className="capitalize">{f}</span>
                {filter === f && <Check size={14} className="text-[#2f8af9] dark:text-[#2a7ce1]" />}
              </button>
            ))}
          </div>
        </BottomSheet>

        <Sec title="Your Address" />
        <Group>
          <div onClick={() => { if (account) { navigator.clipboard.writeText(account.address); toast.success('Copied', 'Address copied'); } }}
            className="p-4 flex items-center justify-between cursor-pointer active:bg-[rgba(0,0,0,0.03)] dark:active:bg-[rgba(255,255,255,0.03)] transition-colors">
            <div className="text-[13px] font-mono font-[500] text-[#0f0f0f] dark:text-[#e1e1e1] break-all flex items-center gap-2">
              {loading ? <><Loader2 className="animate-spin text-[#2f8af9]" size={14} /><span className="text-[#adadb7] animate-pulse">Generating…</span></>
                : account ? account.address : 'Loading…'}
            </div>
            <Copy className="text-[#adadb7] shrink-0 ml-3" size={14} />
          </div>
        </Group>

        <Sec title={`Inbox${filtered.length > 0 ? ` · ${filtered.length}` : ''}`} />
        <Group>
          {filtered.length === 0 ? (
            <div className="p-10 flex flex-col items-center justify-center text-[#adadb7] dark:text-[#383838]">
              <Inbox size={36} className="mb-3 opacity-50" strokeWidth={1} />
              <p className="text-[12px] font-[500]">No emails yet.</p>
            </div>
          ) : (
            filtered.map((email, i) => (
              <div key={email.id} onClick={() => openEmail(email)}
                className={`flex items-center pl-4 pr-4 py-3.5 cursor-pointer transition-colors active:bg-[rgba(0,0,0,0.03)] dark:active:bg-[rgba(255,255,255,0.03)] ${i !== filtered.length - 1 ? 'border-b border-[rgba(0,0,0,0.05)] dark:border-[rgba(255,255,255,0.05)]' : ''}`}>
                {!email.read && <div className="w-1.5 h-1.5 rounded-full bg-[#2f8af9] dark:bg-[#2a7ce1] mr-3 shrink-0" />}
                <div className="flex-1 min-w-0 mr-3">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <span className={`text-[14px] truncate ${!email.read ? 'font-[600] text-[#0f0f0f] dark:text-[#e1e1e1]' : 'font-[500] text-[#75757e] dark:text-[#818181]'}`}>{email.fromName}</span>
                    <span className="text-[10px] text-[#adadb7] font-mono shrink-0 ml-2">{new Date(email.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="text-[12.5px] text-[#75757e] dark:text-[#818181] truncate">{email.subject}</div>
                </div>
                <ChevronRight className="text-[#adadb7] dark:text-[#383838] shrink-0" size={14} />
              </div>
            ))
          )}
        </Group>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Share, Check } from 'lucide-react';
import { api } from '../services/api';
import { createGhostNote } from '../src/tools/ghost-note';
import { importKey, decryptText } from '../src/lib/crypto';

export const TempNotes: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [text, setText]       = useState('');
  const [copied, setCopied]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [isReading, setIsReading] = useState(false);

  const getLink = async () => {
    if (!text) return;
    setLoading(true);
    try {
      const { shareUrl } = await createGhostNote(text, true, 1);
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      setText('');
      alert(`Note created! Share this link:\n${shareUrl}`);
    } catch { alert('Error creating note'); }
    setLoading(false);
  };

  useEffect(() => {
    if (id && window.location.hash) {
      setIsReading(true);
      (async () => {
        try {
          const res = await api.fetch(`/api/ghost/${id}`);
          if (!res.ok) throw new Error('Not found');
          const data = await res.json();
          const { ciphertext, iv, keyHalf2 } = data;
          const key = await importKey(window.location.hash.slice(1) + keyHalf2);
          setText(await decryptText(key, ciphertext, iv));
          window.history.replaceState(null, '', window.location.pathname);
        } catch { setText('Note not found, expired, or already read.'); }
      })();
    }
  }, [id]);

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#f4f4f4] dark:bg-[#0a0a0a]">
      <div className="max-w-2xl mx-auto pt-5 pb-4 w-full flex flex-col flex-1">
        <div className="mx-5 mb-4">
          <h1 className="text-[22px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-[-0.5px]">
            {isReading ? 'Reading Note' : 'Ghost Note'}
          </h1>
          <p className="text-[12.5px] text-[#75757e] dark:text-[#818181] font-[500] mt-0.5">
            {isReading ? 'This note will self-destruct.' : 'Encrypted. Burns after reading.'}
          </p>
        </div>

        <div className="flex-1 mx-4 mb-4 bg-white dark:bg-[#191919] rounded-[11px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)_inset] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset] overflow-hidden flex flex-col min-h-[240px]">
          <textarea
            className="flex-1 w-full p-4 resize-none outline-none bg-transparent text-[14px] leading-relaxed text-[#0f0f0f] dark:text-[#e1e1e1] placeholder:text-[#adadb7] font-mono"
            placeholder="Write something nobody else should see…"
            value={text}
            onChange={e => setText(e.target.value)}
            readOnly={isReading}
          />
        </div>

        {!isReading && (
          <div className="mx-4 flex flex-col gap-2.5 mb-8">
            <Button onClick={getLink} disabled={loading || !text} className="w-full gap-2">
              {loading ? 'Encrypting…' : copied ? <><Check className="w-4 h-4"/> Link Copied</> : <><Share className="w-4 h-4"/> Get Secret Link</>}
            </Button>
            <Button variant="secondary" onClick={() => setText('')} className="w-full text-[#ed2236]">Wipe It</Button>
            <p className="text-[11.5px] text-[#adadb7] text-center px-2 leading-relaxed font-[500]">
              The note lives inside the link. We can't read it.
            </p>
          </div>
        )}

        {isReading && (
          <div className="mx-4 mb-8 flex flex-col gap-2.5">
            <Button onClick={() => navigate('/notes')} variant="secondary" className="w-full">Create New Note</Button>
            <p className="text-[11.5px] text-[#ed2236] text-center px-2 mt-1 font-[500]">
              This note has been destroyed. You're seeing it for the last time.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

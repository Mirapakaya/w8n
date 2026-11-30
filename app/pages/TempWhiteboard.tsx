import React, { useRef, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { generateKacId } from '../services/utils';
import { Trash2, Download, Undo, Redo, Eraser, Pen } from 'lucide-react';
import * as fabric from 'fabric';
import { api } from '../services/api';

const COLORS = ['#0f0f0f', '#ed2236', '#2f8af9', '#30bd1b', '#f19a38', '#eb445a'];

export const TempWhiteboard: React.FC = () => {
  const containerRef   = useRef<HTMLDivElement>(null);
  const canvasRef      = useRef<fabric.Canvas | null>(null);
  const socketRef      = useRef<Socket | null>(null);
  const isRemote       = useRef(false);

  const [myId, setMyId]         = useState('');
  const [connectId, setConnectId] = useState('');
  const [currentRoom, setCurrentRoom] = useState('');
  const [color, setColor]       = useState('#0f0f0f');
  const [mode, setMode]         = useState<'draw'|'erase'>('draw');
  const [history, setHistory]   = useState<string[]>([]);
  const [histIdx, setHistIdx]   = useState(-1);

  useEffect(() => {
    const id = generateKacId();
    setMyId(id); setCurrentRoom(id);
    api.fetch('/api/log', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action:'board_create', roomId:id }) }).catch(()=>{});

    const socket = io();
    socketRef.current = socket;
    socket.on('connect', () => socket.emit('join_room', id));
    socket.on('whiteboard_update', (d: any) => {
      if (!canvasRef.current) return;
      isRemote.current = true;
      canvasRef.current.loadFromJSON(d.state).then(() => { canvasRef.current?.renderAll(); isRemote.current = false; });
    });
    socket.on('whiteboard_clear', () => {
      if (!canvasRef.current) return;
      isRemote.current = true;
      canvasRef.current.clear();
      canvasRef.current.backgroundColor = '#ffffff';
      canvasRef.current.renderAll();
      isRemote.current = false;
      saveHist();
    });

    if (containerRef.current) {
      const el = document.createElement('canvas');
      el.id = 'fabric-canvas';
      containerRef.current.appendChild(el);
      const cvs = new fabric.Canvas(el, {
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
        isDrawingMode: true,
        backgroundColor: '#ffffff',
      });
      if (cvs.freeDrawingBrush) { cvs.freeDrawingBrush.color = '#0f0f0f'; cvs.freeDrawingBrush.width = 3; }
      canvasRef.current = cvs;
      saveHist();
      cvs.on('path:created', () => { if (!isRemote.current) { saveHist(); emitState(); } });
      cvs.on('object:modified', () => { if (!isRemote.current) { saveHist(); emitState(); } });
    }

    const onResize = () => {
      if (canvasRef.current && containerRef.current)
        canvasRef.current.setDimensions({ width: containerRef.current.clientWidth, height: containerRef.current.clientHeight });
    };
    window.addEventListener('resize', onResize);

    return () => {
      socket.disconnect();
      window.removeEventListener('resize', onResize);
      canvasRef.current?.dispose();
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (mode === 'erase') {
      canvasRef.current.isDrawingMode = true;
      if (canvasRef.current.freeDrawingBrush) { canvasRef.current.freeDrawingBrush.color = '#ffffff'; canvasRef.current.freeDrawingBrush.width = 18; }
    } else {
      canvasRef.current.isDrawingMode = true;
      if (canvasRef.current.freeDrawingBrush) { canvasRef.current.freeDrawingBrush.color = color; canvasRef.current.freeDrawingBrush.width = 3; }
    }
  }, [mode, color]);

  const saveHist = () => {
    if (!canvasRef.current || isRemote.current) return;
    const json = JSON.stringify(canvasRef.current.toJSON());
    setHistory(prev => {
      const next = prev.slice(0, histIdx + 1);
      next.push(json);
      setHistIdx(next.length - 1);
      return next.slice(-20);
    });
  };

  const emitState = () => {
    if (!canvasRef.current || !socketRef.current) return;
    socketRef.current.emit('whiteboard_update', { roomId: currentRoom, state: JSON.stringify(canvasRef.current.toJSON()) });
  };

  const undo = () => {
    if (histIdx > 0 && canvasRef.current) {
      isRemote.current = true;
      const i = histIdx - 1;
      canvasRef.current.loadFromJSON(history[i]).then(() => { canvasRef.current?.renderAll(); setHistIdx(i); isRemote.current = false; emitState(); });
    }
  };

  const redo = () => {
    if (histIdx < history.length - 1 && canvasRef.current) {
      isRemote.current = true;
      const i = histIdx + 1;
      canvasRef.current.loadFromJSON(history[i]).then(() => { canvasRef.current?.renderAll(); setHistIdx(i); isRemote.current = false; emitState(); });
    }
  };

  const clear = () => {
    if (!canvasRef.current) return;
    canvasRef.current.clear();
    canvasRef.current.backgroundColor = '#ffffff';
    canvasRef.current.renderAll();
    saveHist();
    socketRef.current?.emit('whiteboard_clear', { roomId: currentRoom });
  };

  const connect = () => {
    if (!connectId || !socketRef.current) return;
    const room = connectId.toUpperCase();
    setCurrentRoom(room);
    socketRef.current.emit('join_room', room);
    api.fetch('/api/log', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action:'board_join', roomId:room }) }).catch(()=>{});
  };

  const exportPNG = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL({ format:'png', multiplier:2 });
    const a = document.createElement('a');
    a.download = `board-${currentRoom}.png`; a.href = url; a.click();
  };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-white dark:bg-[#191919]">
      {/* Toolbar */}
      <div className="h-14 shrink-0 flex items-center justify-between px-3 bg-[#f4f4f4] dark:bg-[#191919] border-b border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] z-10">
        {/* ID + Connect */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-mono font-[700] text-[#adadb7] hidden sm:block">ID: {myId}</span>
          <input
            className="w-28 h-7 bg-white dark:bg-[#282828] border border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.08)] rounded-[7px] px-2 text-[11px] font-mono placeholder:text-[#adadb7] text-[#0f0f0f] dark:text-[#e1e1e1] outline-none"
            placeholder="Friend ID"
            value={connectId}
            onChange={e => setConnectId(e.target.value)}
          />
          <button onClick={connect} className="h-7 px-2.5 bg-[#2f8af9] dark:bg-[#2a7ce1] text-white rounded-[7px] text-[11px] font-[700]">Join</button>
        </div>

        {/* Drawing tools */}
        <div className="flex items-center gap-1 bg-white dark:bg-[#282828] p-1 rounded-[9px] border border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)]">
          <button onClick={() => setMode('draw')} className={`p-1.5 rounded-[6px] transition-colors ${mode==='draw' ? 'bg-[#f4f4f4] dark:bg-[#383838]' : 'text-[#adadb7]'}`}><Pen size={14}/></button>
          <button onClick={() => setMode('erase')} className={`p-1.5 rounded-[6px] transition-colors ${mode==='erase' ? 'bg-[#f4f4f4] dark:bg-[#383838]' : 'text-[#adadb7]'}`}><Eraser size={14}/></button>
          <div className="w-px h-4 bg-[rgba(0,0,0,0.08)] dark:bg-[rgba(255,255,255,0.08)] mx-1" />
          {COLORS.map(c => (
            <button key={c} onClick={() => { setColor(c); setMode('draw'); }}
              className={`w-5 h-5 rounded-[4px] transition-all ${color===c&&mode==='draw' ? 'ring-2 ring-offset-1 ring-[#2f8af9] dark:ring-offset-[#282828]' : ''}`}
              style={{ backgroundColor: c }} />
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button onClick={undo}      disabled={histIdx <= 0}               className="p-1.5 rounded-[7px] text-[#75757e] disabled:opacity-20 hover:bg-[rgba(0,0,0,0.06)] dark:hover:bg-[rgba(255,255,255,0.06)] transition-colors"><Undo size={15}/></button>
          <button onClick={redo}      disabled={histIdx >= history.length-1} className="p-1.5 rounded-[7px] text-[#75757e] disabled:opacity-20 hover:bg-[rgba(0,0,0,0.06)] dark:hover:bg-[rgba(255,255,255,0.06)] transition-colors"><Redo size={15}/></button>
          <button onClick={exportPNG} className="p-1.5 rounded-[7px] text-[#75757e] hover:bg-[rgba(0,0,0,0.06)] dark:hover:bg-[rgba(255,255,255,0.06)] transition-colors"><Download size={15}/></button>
          <button onClick={clear}     className="p-1.5 rounded-[7px] text-[#ed2236] hover:bg-[rgba(237,34,54,0.08)] transition-colors"><Trash2 size={15}/></button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative touch-none overflow-hidden bg-[#f4f4f4] dark:bg-[#0a0a0a]">
        <div className="absolute inset-3 bg-white rounded-[9px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)] overflow-hidden" ref={containerRef} />
      </div>
    </div>
  );
};

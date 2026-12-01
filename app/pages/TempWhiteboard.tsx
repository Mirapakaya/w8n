import React, { useRef, useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  PenTool,
  Download,
  Trash2,
  Sun,
  Moon,
  Eraser,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

const COLORS = [
  '#F43F5E', // Watermelon
  '#10B981', // Emerald
  '#F3F5F8', // Crisp White
  '#F59E0B', // Amber
  '#38BDF8', // Sky
  '#A855F7', // Purple
];

export const TempWhiteboard: React.FC = () => {
  const { showToast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const [roomId, setRoomId] = useState('w8n-studio-1');
  const [color, setColor] = useState('#F43F5E');
  const [brushSize, setBrushSize] = useState(3);
  const [isEraser, setIsEraser] = useState(false);
  const [darkCanvas, setDarkCanvas] = useState(true);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const s = io(window.location.origin, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = s;
    s.on('connect', () => {
      s.emit('join-room', roomId);
    });
    s.on('wb-draw', (stroke: any) => {
      drawSegment(
        stroke.x0,
        stroke.y0,
        stroke.x1,
        stroke.y1,
        stroke.color,
        stroke.size,
        false
      );
    });
    s.on('wb-clear', () => {
      clearLocalCanvas(false);
    });
    return () => {
      s.disconnect();
    };
  }, [roomId]);

  const drawSegment = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    strokeColor: string,
    size: number,
    emit = true
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.closePath();

    if (emit && socketRef.current) {
      socketRef.current.emit('wb-draw', {
        room: roomId,
        x0,
        y0,
        x1,
        y1,
        color: strokeColor,
        size,
      });
    }
  };

  const getCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      const t = e.touches[0];
      return {
        x: (t.clientX - rect.left) * scaleX,
        y: (t.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleStart = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    isDrawingRef.current = true;
    lastPosRef.current = getCoords(e);
  };

  const handleMove = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingRef.current || !lastPosRef.current) return;
    const next = getCoords(e);
    const activeColor = isEraser
      ? darkCanvas
        ? '#090A0D'
        : '#FFFFFF'
      : color;
    drawSegment(
      lastPosRef.current.x,
      lastPosRef.current.y,
      next.x,
      next.y,
      activeColor,
      isEraser ? brushSize * 4 : brushSize,
      true
    );
    lastPosRef.current = next;
  };

  const handleEnd = () => {
    isDrawingRef.current = false;
    lastPosRef.current = null;
  };

  const clearLocalCanvas = (emit = true) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (emit && socketRef.current) {
      socketRef.current.emit('wb-clear', roomId);
    }
  };

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext('2d');
    if (ctx) {
      ctx.fillStyle = darkCanvas ? '#090A0D' : '#FFFFFF';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(canvas, 0, 0);
    }
    const url = out.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `w8n-whiteboard-${Date.now()}.png`;
    a.click();
    showToast('Whiteboard exported as PNG', 'success');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="border-b border-w8n-border pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex items-center gap-2">
            <span className="text-[#10B981] font-semibold">HTML5 Canvas</span>
            <span>·</span>
            <span>Live Room Sync (#{roomId})</span>
            <span>·</span>
            <span>Local PNG Export</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-w8n-fg">
            Whiteboard
          </h1>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 bg-w8n-surface border border-w8n-borderStrong rounded-xl p-2">
          <div className="flex items-center gap-1.5 px-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setColor(c);
                  setIsEraser(false);
                }}
                style={{ backgroundColor: c }}
                className={`w-5 h-5 rounded-full border transition-transform ${
                  !isEraser && color === c
                    ? 'scale-125 border-white ring-2 ring-[#F43F5E]'
                    : 'border-white/20'
                }`}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>

          <input
            type="range"
            min={1}
            max={16}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-20 accent-[#F43F5E]"
            title="Brush width"
          />

          <Button
            variant={isEraser ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setIsEraser((prev) => !prev)}
          >
            <Eraser size={14} />
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setDarkCanvas((prev) => !prev)}
            title="Toggle canvas paper tone"
          >
            {darkCanvas ? <Moon size={14} /> : <Sun size={14} />}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => clearLocalCanvas(true)}
          >
            <Trash2 size={14} />
          </Button>

          <Button variant="primary" size="sm" onClick={exportPng}>
            <Download size={14} /> PNG
          </Button>
        </div>
      </div>

      <div
        className={`w-full rounded-xl border border-w8n-borderStrong overflow-hidden shadow-lg ${
          darkCanvas ? 'bg-[#090A0D]' : 'bg-white'
        }`}
      >
        <canvas
          ref={canvasRef}
          width={1200}
          height={640}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          className="w-full h-[460px] cursor-crosshair touch-none block"
        />
      </div>
    </div>
  );
};

export default TempWhiteboard;

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  PenTool,
  Eraser,
  Download,
  Trash2,
  Sun,
  Moon,
  Users,
  Wifi,
  Maximize2,
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import { useScreen } from '../context/ScreenContext';

interface StrokeSegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  size: number;
  isEraser: boolean;
}

const COLORS = [
  '#E54858',
  '#10B981',
  '#38BDF8',
  '#F59E0B',
  '#A855F7',
  '#F3F5F8',
  '#11141B',
];

export const TempWhiteboard: React.FC = () => {
  const { showToast } = useToast();
  const { width: screenW, height: screenH, isMobile, deviceTier } = useScreen();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const strokesHistoryRef = useRef<StrokeSegment[]>([]);

  const [color, setColor] = useState('#E54858');
  const [brushSize, setBrushSize] = useState(4);
  const [isEraser, setIsEraser] = useState(false);
  const [darkBoard, setDarkBoard] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const [roomCode, setRoomCode] = useState('board-alpha');
  const [connectedPeers, setConnectedPeers] = useState(1);
  const [canvasDims, setCanvasDims] = useState({ width: 960, height: 520 });

  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const drawSegmentOnCtx = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      seg: StrokeSegment,
      boardIsDark: boolean
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(seg.x0, seg.y0);
      ctx.lineTo(seg.x1, seg.y1);
      ctx.strokeStyle = seg.isEraser
        ? boardIsDark
          ? '#0E1015'
          : '#F8FAFC'
        : seg.color;
      ctx.lineWidth = seg.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    },
    []
  );

  const repaintCanvas = useCallback(
    (targetW: number, targetH: number, boardIsDark: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.fillStyle = boardIsDark ? '#0E1015' : '#F8FAFC';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const seg of strokesHistoryRef.current) {
        drawSegmentOnCtx(ctx, seg, boardIsDark);
      }
    },
    [drawSegmentOnCtx]
  );

  // Dynamically resize canvas to fit user's exact container width & viewport height
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateDimensions = () => {
      const rect = container.getBoundingClientRect();
      const computedW = Math.max(280, Math.floor(rect.width));
      const reservedVertical = isMobile ? 310 : 260;
      const computedH = Math.max(
        300,
        Math.min(820, Math.floor(screenH - reservedVertical))
      );
      setCanvasDims({ width: computedW, height: computedH });
      repaintCanvas(computedW, computedH, darkBoard);
    };

    updateDimensions();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        updateDimensions();
      });
      observer.observe(container);
    }

    return () => {
      if (observer) observer.disconnect();
    };
  }, [screenW, screenH, isMobile, darkBoard, repaintCanvas]);

  const drawSegment = useCallback(
    (seg: StrokeSegment) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      drawSegmentOnCtx(ctx, seg, darkBoard);
    },
    [darkBoard, drawSegmentOnCtx]
  );

  useEffect(() => {
    const socket = io({ path: '/socket.io', transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join-board', roomCode);
    });

    socket.on('board-peers', (count: number) => {
      setConnectedPeers(Math.max(1, count));
    });

    socket.on('board-draw', (seg: StrokeSegment) => {
      strokesHistoryRef.current.push(seg);
      drawSegment(seg);
    });

    socket.on('board-clear', () => {
      strokesHistoryRef.current = [];
      repaintCanvas(canvasDims.width, canvasDims.height, darkBoard);
    });

    return () => {
      socket.disconnect();
    };
  }, [roomCode, drawSegment, repaintCanvas, canvasDims.width, canvasDims.height, darkBoard]);

  const getCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    setIsDrawing(true);
    lastPosRef.current = getCoords(e);
  };

  const moveDraw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing || !lastPosRef.current) return;
    const nextPos = getCoords(e);
    const seg: StrokeSegment = {
      x0: lastPosRef.current.x,
      y0: lastPosRef.current.y,
      x1: nextPos.x,
      y1: nextPos.y,
      color,
      size: brushSize,
      isEraser,
    };
    strokesHistoryRef.current.push(seg);
    drawSegment(seg);
    socketRef.current?.emit('board-draw', { room: roomCode, segment: seg });
    lastPosRef.current = nextPos;
  };

  const endDraw = () => {
    setIsDrawing(false);
    lastPosRef.current = null;
  };

  const clearBoard = (broadcast = true) => {
    strokesHistoryRef.current = [];
    repaintCanvas(canvasDims.width, canvasDims.height, darkBoard);
    if (broadcast) {
      socketRef.current?.emit('board-clear', roomCode);
      showToast('Whiteboard canvas cleared', 'info');
    }
  };

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `w8n-whiteboard-${roomCode}.png`;
    a.click();
    showToast('Exported high-resolution PNG snapshot', 'success');
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-w8n-canvas border border-w8n-border rounded-xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEraser(false)}
            className={`h-9 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
              !isEraser
                ? 'bg-[#E54858] border-[#E54858] text-white'
                : 'bg-w8n-surface border-w8n-border text-w8n-secondary'
            }`}
          >
            <PenTool size={13} /> Draw
          </button>
          <button
            type="button"
            onClick={() => setIsEraser(true)}
            className={`h-9 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
              isEraser
                ? 'bg-[#E54858] border-[#E54858] text-white'
                : 'bg-w8n-surface border-w8n-border text-w8n-secondary'
            }`}
          >
            <Eraser size={13} /> Eraser
          </button>

          {/* Swatches */}
          <div className="flex items-center gap-1.5 px-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setColor(c);
                  setIsEraser(false);
                }}
                aria-label={`Select color ${c}`}
                style={{ backgroundColor: c }}
                className={`w-6 h-6 rounded-md border transition-transform ${
                  color === c && !isEraser
                    ? 'scale-110 ring-2 ring-[#E54858] border-white'
                    : 'border-w8n-borderStrong'
                }`}
              />
            ))}
          </div>

          {/* Stroke Width */}
          <div className="flex items-center gap-2 text-xs font-mono text-w8n-secondary">
            <span>Size: {brushSize}px</span>
            <input
              type="range"
              min={2}
              max={24}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-20 accent-[#E54858]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 h-9 rounded-lg bg-w8n-surface border border-w8n-border text-xs font-mono text-w8n-secondary">
            <Wifi size={12} className="text-[#10B981]" />
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
              className="w-24 bg-transparent text-w8n-fg focus:outline-none"
              aria-label="Room ID"
            />
            <span className="text-w8n-muted">·</span>
            <Users size={12} />
            <span>{connectedPeers}</span>
          </div>

          <button
            type="button"
            onClick={() => setDarkBoard((prev) => !prev)}
            className="h-9 px-3 rounded-lg bg-w8n-surface border border-w8n-border text-xs font-semibold text-w8n-secondary hover:text-w8n-fg flex items-center gap-1.5"
          >
            {darkBoard ? <Sun size={13} /> : <Moon size={13} />}
            <span>{darkBoard ? 'Light Paper' : 'Dark Paper'}</span>
          </button>

          <Button variant="secondary" size="sm" onClick={exportPng}>
            <Download size={13} /> PNG
          </Button>
          <Button variant="danger" size="sm" onClick={() => clearBoard(true)}>
            <Trash2 size={13} /> Clear
          </Button>
        </div>
      </div>

      {/* Auto-Sizing Drawing Surface */}
      <div
        ref={containerRef}
        className="w-full rounded-xl overflow-hidden border border-w8n-borderStrong shadow-inner bg-[#0E1015] relative"
      >
        <div className="absolute top-2.5 right-3 z-10 pointer-events-none px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-sm border border-white/10 text-[10px] font-mono text-white/80 inline-flex items-center gap-1.5">
          <Maximize2 size={10} className="text-[#10B981]" />
          <span>
            Auto-Fit Canvas: {canvasDims.width}×{canvasDims.height}px ({deviceTier})
          </span>
        </div>
        <canvas
          ref={canvasRef}
          width={canvasDims.width}
          height={canvasDims.height}
          style={{
            width: '100%',
            height: `${canvasDims.height}px`,
          }}
          onMouseDown={startDraw}
          onMouseMove={moveDraw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={moveDraw}
          onTouchEnd={endDraw}
          className="block w-full cursor-crosshair touch-none"
        />
      </div>
    </div>
  );
};

export default TempWhiteboard;

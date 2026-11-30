import { tg } from '../lib/telegram.js';
import { TG } from '../../config/telegram_config.js';

const rooms = new Map();

export function handleWhiteboardConnection(ws, req, roomCode) {
  if (!rooms.has(roomCode)) rooms.set(roomCode, new Set());
  rooms.get(roomCode).add(ws);

  ws.on('message', async (msg) => {
    const room = rooms.get(roomCode);
    if (room) {
      room.forEach(client => {
        if (client !== ws && client.readyState === 1) client.send(msg);
      });
    }
    
    // Snapshot logic would go here (throttled)
  });

  ws.on('close', () => {
    const room = rooms.get(roomCode);
    if (room) room.delete(ws);
  });
}

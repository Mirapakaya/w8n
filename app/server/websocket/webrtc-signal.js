import { tg } from '../lib/telegram.js';
import { TG } from '../../config/telegram_config.js';

const rooms = new Map();

export function handleMeetConnection(ws, req, roomCode) {
  if (!rooms.has(roomCode)) rooms.set(roomCode, new Set());
  rooms.get(roomCode).add(ws);

  ws.on('message', async (msg) => {
    const room = rooms.get(roomCode);
    if (room) {
      room.forEach(client => {
        if (client !== ws && client.readyState === 1) client.send(msg);
      });
    }
    
    // Save signaling to TG (ephemeral)
    try {
      const data = JSON.parse(msg);
      data.tool = 'secure_meet';
      data.room = roomCode;
      data.expiresAt = Date.now() + 600000; // 10 min
      await tg.sendText(TG.GROUP.ID, JSON.stringify(data), TG.GROUP.TOPICS.WARP_SHARE);
    } catch (e) {}
  });

  ws.on('close', () => {
    const room = rooms.get(roomCode);
    if (room) room.delete(ws);
  });
}

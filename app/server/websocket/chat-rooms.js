import { tg } from '../lib/telegram.js';
import { TG } from '../../config/telegram_config.js';
import { writeExpiry, ttl } from '../lib/expiry.js';
import { tgIndex } from '../lib/tg-index.js';

const rooms = new Map(); // roomCode -> Set<ws>

export function handleChatConnection(ws, req, roomCode) {
  if (!rooms.has(roomCode)) rooms.set(roomCode, new Set());
  rooms.get(roomCode).add(ws);

  ws.on('message', async (msg) => {
    // Broadcast to room
    const room = rooms.get(roomCode);
    if (room) {
      room.forEach(client => {
        if (client !== ws && client.readyState === 1) client.send(msg);
      });
    }

    // Save to TG
    try {
      const data = JSON.parse(msg);
      const expiresAt = ttl();
      data.expiresAt = expiresAt;
      
      const sent = await tg.sendText(TG.GROUP.ID, JSON.stringify(data), TG.GROUP.TOPICS.SECRET_CHAT);
      if (sent.result) {
        const key = `chat_${sent.result.message_id}`;
        await writeExpiry(TG.GROUP.ID, sent.result.message_id, 'secret_chat', TG.GROUP.TOPICS.SECRET_CHAT);
        tgIndex.set(key, TG.GROUP.ID, sent.result.message_id, null, expiresAt);
      }
    } catch (e) {
      console.error('Chat save error', e);
    }
  });

  ws.on('close', () => {
    const room = rooms.get(roomCode);
    if (room) {
      room.delete(ws);
      if (room.size === 0) {
        setTimeout(() => {
          if (rooms.get(roomCode)?.size === 0) rooms.delete(roomCode);
        }, 300000);
      }
    }
  });
}

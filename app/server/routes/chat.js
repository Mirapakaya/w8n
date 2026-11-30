import express from 'express';
import { tgIndex } from '../core/tgIndex.js';

const router = express.Router();

// ── join ──
router.post('/:id/join', async (req, res) => {
  try {
    const { id } = req.params;
    const { peerId, userName } = req.body;

    let room = await tgIndex.get(`room_${id}`) || { messages: [], members: [] };
    if (!room.members) room.members = [];

    const existing = room.members.findIndex(m => m.peerId === peerId);
    const member = { peerId, userName: userName || 'Anonymous', online: true, lastSeen: new Date().toISOString() };
    if (existing >= 0) room.members[existing] = member;
    else room.members.push(member);

    await tgIndex.add('chat_room', `room_${id}`, room);
    res.json({ success: true, members: room.members });
  } catch (e) {
    console.error('[Chat] Join error:', e);
    res.status(500).json({ error: 'Join failed' });
  }
});

// ── leave — ALWAYS 200 even if room doesn't exist ──
router.post('/:id/leave', async (req, res) => {
  try {
    const { id } = req.params;
    const { peerId } = req.body;

    const room = await tgIndex.get(`room_${id}`);
    if (room?.members) {
      room.members = room.members.filter(m => m.peerId !== peerId);
      await tgIndex.add('chat_room', `room_${id}`, room);
    }
    res.json({ success: true });
  } catch (e) {
    // Never 404 on leave
    res.json({ success: true });
  }
});

// ── store message ──
router.post('/:id/message', async (req, res) => {
  try {
    const { id } = req.params;
    const message = req.body;

    let room = await tgIndex.get(`room_${id}`) || { messages: [], members: [] };
    const msgId = `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    room.messages.push({ ...message, id: msgId });

    // Keep only last 200 messages
    if (room.messages.length > 200) room.messages = room.messages.slice(-200);

    await tgIndex.add('chat_room', `room_${id}`, room);
    res.json({ success: true, msgId });
  } catch (e) {
    console.error('[Chat] Message error:', e);
    res.status(500).json({ error: 'Message failed' });
  }
});

// ── actions (delete, react) ──
router.post('/action', async (req, res) => {
  try {
    const { action, roomCode, payload } = req.body;
    const room = await tgIndex.get(`room_${roomCode}`);
    if (!room?.messages) return res.json({ success: true });

    if (action === 'delete_message') {
      const idx = room.messages.findIndex(m => m.id === payload.id);
      if (idx !== -1) {
        room.messages[idx] = { ...room.messages[idx], type: 'deleted', content: '', fileUrl: undefined };
        await tgIndex.add('chat_room', `room_${roomCode}`, room);
      }
    } else if (action === 'react') {
      const idx = room.messages.findIndex(m => m.id === payload.msgId);
      if (idx !== -1) {
        if (!room.messages[idx].reactions) room.messages[idx].reactions = {};
        const r = room.messages[idx].reactions;
        if (!r[payload.emoji]) r[payload.emoji] = [];
        const i = r[payload.emoji].indexOf(payload.userId);
        if (i >= 0) r[payload.emoji].splice(i, 1);
        else r[payload.emoji].push(payload.userId);
        await tgIndex.add('chat_room', `room_${roomCode}`, room);
      }
    }
    res.json({ success: true });
  } catch (e) {
    res.json({ success: true });
  }
});

// ── get room history ──
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const room = await tgIndex.get(`room_${id}`);
    res.json({
      success: true,
      messages: room?.messages || [],
      room: { members: room?.members || [] }
    });
  } catch (e) {
    res.json({ success: true, messages: [], room: { members: [] } });
  }
});

export default router;

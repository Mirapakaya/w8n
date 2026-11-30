import { encryptText, decryptText } from '../utils/crypto.js';
import { getBot } from '../storage/botRouter.js';
import { setIndex, getIndex } from '../storage/indexDb.js';

export const saveMessage = async (roomId, message) => {
  const bot = getBot(roomId);
  const encryptedMessage = encryptText(JSON.stringify(message));
  
  // In a real scenario, we'd send this to the specific channel
  // const res = await bot.sendMessage(encryptedMessage);
  
  // Mocking the save
  const msgId = Date.now().toString();
  const roomData = getIndex(`room_${roomId}`) || { messages: [] };
  roomData.messages.push({ id: msgId, data: encryptedMessage });
  setIndex(`room_${roomId}`, roomData);

  return msgId;
};

export const deleteMessage = async (roomId, msgId) => {
  const roomData = getIndex(`room_${roomId}`);
  if (!roomData) return false;

  const msgIndex = roomData.messages.findIndex(m => {
    try {
      const parsed = JSON.parse(decryptText(m.data));
      return parsed.id === msgId;
    } catch (e) {
      return false;
    }
  });

  if (msgIndex !== -1) {
    // We don't actually delete it, we mark it as deleted to sync with clients
    try {
      const parsed = JSON.parse(decryptText(roomData.messages[msgIndex].data));
      parsed.type = 'deleted';
      parsed.content = '';
      parsed.fileUrl = undefined;
      roomData.messages[msgIndex].data = encryptText(JSON.stringify(parsed));
      setIndex(`room_${roomId}`, roomData);
      return true;
    } catch (e) {
      return false;
    }
  }
  return false;
};
export const getMessages = async (roomId) => {
  const roomData = getIndex(`room_${roomId}`);
  if (!roomData) return [];

  return roomData.messages.map(msg => {
    try {
      const parsed = JSON.parse(decryptText(msg.data));
      // Ensure compatibility with frontend mapping
      return {
        ...parsed,
        userId: parsed.from || parsed.userId,
        createdAt: parsed.timestamp || parsed.createdAt
      };
    } catch (e) {
      console.error('Failed to decrypt message', e);
      return null;
    }
  }).filter(Boolean);
};

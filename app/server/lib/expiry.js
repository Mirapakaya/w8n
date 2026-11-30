import { tg } from './telegram.js';
import { TG } from '../../config/telegram_config.js';

export const ttl = () => Date.now() + 345600000; // 96 hours

export const writeExpiry = async (chatId, msgId, tool, threadId) => {
  const expiryData = {
    msgId,
    chatId,
    threadId: threadId || null,
    tool,
    expiresAt: ttl()
  };
  
  await tg.sendText(TG.CHANNELS.EXPIRY_INDEX, JSON.stringify(expiryData));
};

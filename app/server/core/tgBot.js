// Telegram Bot API client — uses native Node 20 fetch + FormData, no extra packages.
import { BOT_CHANNEL_MAP, BOTS } from '../config/telegram.js';

const RETRY_DELAYS = [1000, 2000, 4000];
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function tgRequest(botToken, method, body, isFormData = false) {
  const url = `https://api.telegram.org/bot${botToken}/${method}`;

  for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt++) {
    try {
      const options = isFormData
        ? { method: 'POST', body }
        : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };

      const res = await fetch(url, options);
      const data = await res.json();

      if (data.ok) return data.result;

      if (res.status === 429) {
        const wait = (data.parameters?.retry_after || 5) * 1000;
        await delay(wait);
        continue;
      }

      throw new Error(`TG API ${method}: ${JSON.stringify(data)}`);
    } catch (err) {
      if (attempt < RETRY_DELAYS.length) {
        await delay(RETRY_DELAYS[attempt]);
      } else {
        throw err;
      }
    }
  }
}

export class TgBot {
  static getBotToken(channelId) {
    return BOT_CHANNEL_MAP[channelId] || BOTS.INDEX;
  }

  static getBotTokenForChannel(channelId) {
    return BOT_CHANNEL_MAP[channelId] || BOTS.INDEX;
  }

  static async sendMessage(channelId, text, extra = {}) {
    const token = this.getBotToken(channelId);
    const safeText = typeof text === 'string' ? text.slice(0, 4096) : String(text);
    return tgRequest(token, 'sendMessage', { chat_id: channelId, text: safeText, ...extra });
  }

  static async sendDocument(channelId, buffer, filename, caption = '') {
    const token = this.getBotToken(channelId);
    const form = new FormData();
    form.append('chat_id', channelId);

    const ext = filename.split('.').pop()?.toLowerCase() || 'bin';
    const mimeMap = { jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',
      webp:'image/webp',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',
      ogg:'audio/ogg',pdf:'application/pdf',zip:'application/zip',
      json:'application/json',txt:'text/plain',html:'text/html' };
    const mime = mimeMap[ext] || 'application/octet-stream';

    form.append('document', new File([buffer], filename, { type: mime }));
    if (caption) form.append('caption', caption.slice(0, 1024));

    return tgRequest(token, 'sendDocument', form, true);
  }

  static async sendPhoto(channelId, buffer, filename = 'photo.jpg', caption = '') {
    const token = this.getBotToken(channelId);
    const form = new FormData();
    form.append('chat_id', channelId);
    form.append('photo', new File([buffer], filename, { type: 'image/jpeg' }));
    if (caption) form.append('caption', caption.slice(0, 1024));
    return tgRequest(token, 'sendPhoto', form, true);
  }

  static async getFile(channelId, fileId) {
    const token = this.getBotToken(channelId);
    return tgRequest(token, 'getFile', { file_id: fileId });
  }

  static async downloadFile(channelId, filePath) {
    const token = this.getBotToken(channelId);
    const url = `https://api.telegram.org/file/bot${token}/${filePath}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`TG download failed: ${res.status}`);
    const ab = await res.arrayBuffer();
    return Buffer.from(ab);
  }

  static async downloadFileById(channelId, fileId) {
    const fileInfo = await this.getFile(channelId, fileId);
    if (!fileInfo?.file_path) throw new Error('No file_path');
    return this.downloadFile(channelId, fileInfo.file_path);
  }

  static async deleteMessage(channelId, messageId) {
    const token = this.getBotToken(channelId);
    return tgRequest(token, 'deleteMessage', { chat_id: channelId, message_id: messageId }).catch(() => null);
  }

  static async getChat(channelId) {
    const token = this.getBotToken(channelId);
    return tgRequest(token, 'getChat', { chat_id: channelId });
  }

  static async pinChatMessage(channelId, messageId) {
    const token = this.getBotToken(channelId);
    return tgRequest(token, 'pinChatMessage', { chat_id: channelId, message_id: messageId, disable_notification: true }).catch(() => null);
  }
}

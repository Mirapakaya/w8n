import { TgBot } from './tgBot.js';
import { CHANNELS } from '../config/telegram.js';

class TgIndex {
  constructor() {
    this.index = new Map();
    this.isReady = false;
    this.syncTimeout = null;
    this.lastPinnedMessageId = null;
  }

  async init() {
    console.log('[TgIndex] Initializing...');
    try {
      const chat = await TgBot.getChat(CHANNELS.INDEX);
      if (chat?.pinned_message?.document) {
        const fileId = chat.pinned_message.document.file_id;
        this.lastPinnedMessageId = chat.pinned_message.message_id;
        const fileInfo = await TgBot.getFile(CHANNELS.INDEX, fileId);
        if (fileInfo?.file_path) {
          const token = TgBot.getBotTokenForChannel(CHANNELS.INDEX);
          const res = await fetch(`https://api.telegram.org/file/bot${token}/${fileInfo.file_path}`);
          if (res.ok) {
            const data = await res.json();
            this.index = new Map(Object.entries(data));
            console.log(`[TgIndex] Loaded ${this.index.size} entries.`);
          }
        }
      } else {
        console.log('[TgIndex] No pinned index. Starting fresh.');
      }
    } catch (e) {
      console.error('[TgIndex] Init error (starting fresh):', e.message);
    }
    this.isReady = true;
  }

  scheduleSync() {
    if (this.syncTimeout) clearTimeout(this.syncTimeout);
    this.syncTimeout = setTimeout(() => this._sync(), 5000);
  }

  async _sync() {
    if (!this.isReady) return;
    try {
      const data = Object.fromEntries(this.index);
      const buffer = Buffer.from(JSON.stringify(data), 'utf-8');
      const msg = await TgBot.sendDocument(CHANNELS.INDEX, buffer, `kac_index_${Date.now()}.json`);
      if (msg?.message_id) {
        await TgBot.pinChatMessage(CHANNELS.INDEX, msg.message_id);
        if (this.lastPinnedMessageId && this.lastPinnedMessageId !== msg.message_id) {
          await TgBot.deleteMessage(CHANNELS.INDEX, this.lastPinnedMessageId);
        }
        this.lastPinnedMessageId = msg.message_id;
      }
    } catch (e) {
      console.error('[TgIndex] Sync error:', e.message);
    }
  }

  async add(type, id, data) {
    this.index.set(id, { type, id, data, timestamp: Date.now() });
    this.scheduleSync();
  }

  async get(id) {
    return this.index.get(id)?.data;
  }

  async remove(id) {
    if (this.index.has(id)) {
      this.index.delete(id);
      this.scheduleSync();
    }
  }

  async getAll(type) {
    const results = [];
    for (const [, entry] of this.index.entries()) {
      if (entry.type === type) results.push(entry.data);
    }
    return results;
  }
}

export const tgIndex = new TgIndex();

class TelegramIndex {
  constructor() {
    this.store = new Map();
  }

  set(key, chatId, messageId, fileId, expiresAt) {
    this.store.set(key, { chatId, messageId, fileId, expiresAt });
  }

  get(key) {
    return this.store.get(key);
  }

  delete(key) {
    this.store.delete(key);
  }
}

export const tgIndex = new TelegramIndex();

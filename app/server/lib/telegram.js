import { TG } from '../../config/telegram_config.js';
import { TelegramQueue } from './tg-queue.js';

const queue = new TelegramQueue();

async function fetchWithRetry(url, options, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if (res.status === 429 || res.status >= 500) {
        const wait = Math.pow(2, i) * 1000;
        await new Promise(r => setTimeout(r, wait));
        continue;
      }
      return await res.json();
    } catch (e) {
      if (i === retries - 1) throw e;
      await new Promise(r => setTimeout(r, 1000));
    }
  }
}

export const tg = {
  sendText: (chatId, text, threadId) => queue.add(() => {
    const body = { chat_id: chatId, text };
    if (threadId) body.message_thread_id = threadId;
    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
  }),

  sendDocument: (chatId, buffer, fileName, mimeType, caption, threadId) => queue.add(() => {
    const formData = new FormData();
    formData.append('chat_id', chatId);
    formData.append('document', new Blob([buffer], { type: mimeType }), fileName);
    if (caption) formData.append('caption', typeof caption === 'object' ? JSON.stringify(caption) : caption);
    if (threadId) formData.append('message_thread_id', threadId);
    
    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/sendDocument`, {
      method: 'POST',
      body: formData
    });
  }),

  sendPhoto: (chatId, buffer, caption, threadId) => queue.add(() => {
    const formData = new FormData();
    formData.append('chat_id', chatId);
    formData.append('photo', new Blob([buffer]));
    if (caption) formData.append('caption', typeof caption === 'object' ? JSON.stringify(caption) : caption);
    if (threadId) formData.append('message_thread_id', threadId);

    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/sendPhoto`, {
      method: 'POST',
      body: formData
    });
  }),

  sendAudio: (chatId, buffer, fileName, caption, threadId) => queue.add(() => {
    const formData = new FormData();
    formData.append('chat_id', chatId);
    formData.append('audio', new Blob([buffer]), fileName);
    if (caption) formData.append('caption', typeof caption === 'object' ? JSON.stringify(caption) : caption);
    if (threadId) formData.append('message_thread_id', threadId);

    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/sendAudio`, {
      method: 'POST',
      body: formData
    });
  }),

  sendVideo: (chatId, buffer, fileName, caption, threadId) => queue.add(() => {
    const formData = new FormData();
    formData.append('chat_id', chatId);
    formData.append('video', new Blob([buffer]), fileName);
    if (caption) formData.append('caption', typeof caption === 'object' ? JSON.stringify(caption) : caption);
    if (threadId) formData.append('message_thread_id', threadId);

    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/sendVideo`, {
      method: 'POST',
      body: formData
    });
  }),

  deleteMessage: (chatId, messageId) => queue.add(() => {
    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/deleteMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, message_id: messageId })
    });
  }),

  editMessageText: (chatId, messageId, newText) => queue.add(() => {
    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/editMessageText`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, message_id: messageId, text: newText })
    });
  }),

  editMessageCaption: (chatId, messageId, newCaption) => queue.add(() => {
    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/editMessageCaption`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        chat_id: chatId, 
        message_id: messageId, 
        caption: typeof newCaption === 'object' ? JSON.stringify(newCaption) : newCaption 
      })
    });
  }),

  getFile: (fileId) => queue.add(() => {
    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/getFile?file_id=${fileId}`);
  }),

  getFileUrl: (fileId) => queue.add(async () => {
    const json = await fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/getFile?file_id=${fileId}`);
    if (json.ok && json.result) {
      return `https://api.telegram.org/file/bot${TG.BOT_TOKEN}/${json.result.file_path}`;
    }
    return null;
  }),

  forwardMessage: (fromChatId, toChatId, messageId) => queue.add(() => {
    return fetchWithRetry(`https://api.telegram.org/bot${TG.BOT_TOKEN}/forwardMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: toChatId, from_chat_id: fromChatId, message_id: messageId })
    });
  })
};

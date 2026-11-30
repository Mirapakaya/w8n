import { TgBot } from './tgBot.js';
import { CHANNELS } from '../config/telegram.js';

const CHUNK_SIZE = 49 * 1024 * 1024; // 49 MB — Telegram max is 50 MB

export class TgUpload {
  /**
   * Upload a file buffer to Telegram in chunks.
   * Returns metadata with chunk file_ids needed for download.
   * @param {Buffer} buffer
   * @param {string} filename
   * @param {string} mimeType
   * @param {string} channelId - which channel to store in (defaults to DB1)
   */
  static async uploadFile(buffer, filename, mimeType, channelId = CHANNELS.DB1) {
    const fileId  = Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    const total   = Math.ceil(buffer.length / CHUNK_SIZE);
    const chunks  = [];   // array of Telegram file_ids

    for (let i = 0; i < total; i++) {
      const start  = i * CHUNK_SIZE;
      const end    = Math.min(start + CHUNK_SIZE, buffer.length);
      const chunk  = buffer.slice(start, end);
      const name   = `${fileId}.part${i}`;
      const caption = JSON.stringify({ kac: 1, id: fileId, chunk: i, total, filename, mimeType });

      const result = await TgBot.sendDocument(channelId, chunk, name, caption);
      if (!result?.document?.file_id) throw new Error(`Chunk ${i} upload returned no file_id`);
      chunks.push(result.document.file_id);
    }

    return { id: fileId, filename, mimeType, size: buffer.length, chunks, channelId };
  }

  /**
   * Download and reassemble a file from Telegram chunks.
   * @param {object} metadata - as returned by uploadFile
   * @returns {Buffer}
   */
  static async downloadFile(metadata) {
    const { chunks, channelId } = metadata;
    if (!chunks?.length) throw new Error('No chunk IDs in metadata');

    const parts = [];
    for (let i = 0; i < chunks.length; i++) {
      const buf = await TgBot.downloadFileById(channelId, chunks[i]);
      parts.push(buf);
    }

    return Buffer.concat(parts);
  }
}

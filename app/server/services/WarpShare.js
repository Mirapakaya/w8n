import { StorageRouter } from '../storage/StorageRouter.js';
import { IndexManager } from '../storage/IndexManager.js';
import { v4 as uuidv4 } from 'uuid';

const CHUNK_SIZE = 50 * 1024 * 1024; // 50MB

export class WarpShareEngine {
  static async processUpload(fileBuffer, originalName, mimeType) {
    const fileId = uuidv4();
    const totalChunks = Math.ceil(fileBuffer.length / CHUNK_SIZE);
    const chunkMap = [];

    for (let i = 0; i < totalChunks; i++) {
      const start = i * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, fileBuffer.length);
      const chunk = fileBuffer.slice(start, end);
      
      const routeInfo = await StorageRouter.saveChunk(fileId, i, chunk);
      chunkMap.push({ index: i, shard: routeInfo.shard });
    }

    const metadata = {
      id: fileId,
      name: originalName,
      mimeType,
      size: fileBuffer.length,
      chunks: totalChunks,
      chunkMap
    };

    await IndexManager.registerFile(fileId, metadata);
    return metadata;
  }

  static async assembleDownload(fileId) {
    const metadata = await IndexManager.getFile(fileId);
    if (!metadata) throw new Error('File not found');

    const buffers = [];
    for (let i = 0; i < metadata.chunks; i++) {
      const chunkBuffer = await StorageRouter.getChunk(fileId, i);
      buffers.push(chunkBuffer);
    }

    return {
      buffer: Buffer.concat(buffers),
      metadata
    };
  }
}

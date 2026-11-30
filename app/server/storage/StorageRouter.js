import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 7-Shard Storage System
const SHARDS = 7;
const STORAGE_BASE = path.join(__dirname, '../../../data/shards');

export class StorageRouter {
  static async init() {
    for (let i = 0; i < SHARDS; i++) {
      await fs.mkdir(path.join(STORAGE_BASE, `shard_${i}`), { recursive: true });
    }
  }

  static getShardIndex(dataId) {
    const hash = crypto.createHash('md5').update(dataId).digest('hex');
    const intValue = parseInt(hash.substring(0, 8), 16);
    return intValue % SHARDS;
  }

  static async saveChunk(dataId, chunkIndex, buffer) {
    const shard = this.getShardIndex(`${dataId}_${chunkIndex}`);
    const chunkPath = path.join(STORAGE_BASE, `shard_${shard}`, `${dataId}_${chunkIndex}.chunk`);
    await fs.writeFile(chunkPath, buffer);
    return { shard, path: chunkPath };
  }

  static async getChunk(dataId, chunkIndex) {
    const shard = this.getShardIndex(`${dataId}_${chunkIndex}`);
    const chunkPath = path.join(STORAGE_BASE, `shard_${shard}`, `${dataId}_${chunkIndex}.chunk`);
    return await fs.readFile(chunkPath);
  }
}

// Initialize on load
StorageRouter.init().catch(console.error);

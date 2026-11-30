import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '../../../data/indexes.json');

export class IndexManager {
  static async _load() {
    try {
      const data = await fs.readFile(DB_PATH, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      return { files: {}, chats: {}, users: {} };
    }
  }

  static async _save(data) {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
  }

  static async registerFile(fileId, metadata) {
    const db = await this._load();
    db.files[fileId] = { ...metadata, createdAt: Date.now() };
    await this._save(db);
  }

  static async getFile(fileId) {
    const db = await this._load();
    return db.files[fileId];
  }
}

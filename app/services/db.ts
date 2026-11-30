import Dexie, { type Table } from 'dexie';

export class KACDatabase extends Dexie {
  inboxes!: Table<any, number>;
  messages!: Table<any, string>; 
  files!: Table<any, number>;
  images!: Table<any, string>;
  notes!: Table<any, number>;
  links!: Table<any, number>;
  settings!: Table<any, string>;
  sessions!: Table<any, number>;
  pastes!: Table<any, string>;

  constructor() {
    super('kac_real_db_v2');
    (this as any).version(1).stores({
      inboxes: '++id, address, token, createdAt, expiresAt',
      messages: 'id, roomId, from, text, timestamp, state, seen, deleted, expiresAt',
      files: '++id, name, data, state, createdAt, expiresAt',
      images: 'id, base64, url, state, createdAt, expiresAt',
      notes: '++id, content, state, createdAt, expiresAt',
      links: '++id, short, long, clicks, state, createdAt, expiresAt',
      settings: 'key, value',
      sessions: '++id, type, data, createdAt, expiresAt',
      pastes: 'id, title, content, language, createdAt, expiresAt'
    });
  }
}

export const db = new KACDatabase();

// Auto-cleanup worker
setInterval(async () => {
  const now = Date.now();
  await db.inboxes.where('expiresAt').below(now).delete();
  await db.messages.where('expiresAt').below(now).delete();
  await db.files.where('expiresAt').below(now).delete();
  await db.pastes.where('expiresAt').below(now).delete();
}, 60000);
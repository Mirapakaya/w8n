import { encrypt, decrypt } from '../utils/crypto.js';
import { getBot, getBotByIndex } from '../storage/botRouter.js';
import { setIndex, getIndex } from '../storage/indexDb.js';
import crypto from 'crypto';

const CHUNK_SIZE = 49 * 1024 * 1024; // 49MB

export const uploadFile = async (buffer, originalname, mimetype) => {
  const fileId = crypto.randomBytes(16).toString('hex');
  const chunks = [];
  
  for (let i = 0; i < buffer.length; i += CHUNK_SIZE) {
    chunks.push(buffer.subarray(i, i + CHUNK_SIZE));
  }

  const chunkMetadata = [];
  
  // Parallel upload across 7 bots
  await Promise.all(chunks.map(async (chunk, index) => {
    const encryptedChunk = encrypt(chunk);
    const bot = getBotByIndex(index);
    // In a real scenario, we'd use sendDocument. For mock, we'll just simulate success.
    // const res = await bot.sendDocument(encryptedChunk, `chunk_${index}`);
    // chunkMetadata.push({ botIndex: index % 7, fileId: res.result.document.file_id });
    
    // Mocking the upload for now since we don't have real tokens
    chunkMetadata.push({ botIndex: index % 7, mockData: encryptedChunk.toString('base64') });
  }));

  setIndex(`file_${fileId}`, {
    originalname,
    mimetype,
    chunks: chunkMetadata,
    size: buffer.length
  });

  return fileId;
};

export const downloadFile = async (fileId) => {
  const metadata = getIndex(`file_${fileId}`);
  if (!metadata) throw new Error('File not found');

  const chunks = await Promise.all(metadata.chunks.map(async (chunkMeta) => {
    const bot = getBotByIndex(chunkMeta.botIndex);
    // In a real scenario, we'd fetch the file from Telegram
    // const encryptedBuffer = await bot.getFile(chunkMeta.fileId);
    
    // Mocking the download
    const encryptedBuffer = Buffer.from(chunkMeta.mockData, 'base64');
    return decrypt(encryptedBuffer);
  }));

  return {
    buffer: Buffer.concat(chunks),
    originalname: metadata.originalname,
    mimetype: metadata.mimetype
  };
};

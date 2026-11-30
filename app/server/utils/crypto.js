import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
// In production, this should be a 32-byte key from environment variables
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY ? Buffer.from(process.env.ENCRYPTION_KEY, 'hex') : crypto.randomBytes(32);

export const encrypt = (buffer) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, encrypted]);
};

export const decrypt = (buffer) => {
  const iv = buffer.subarray(0, 12);
  const authTag = buffer.subarray(12, 28);
  const encrypted = buffer.subarray(28);
  const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]);
};

export const encryptText = (text) => {
  return encrypt(Buffer.from(text, 'utf8')).toString('base64');
};

export const decryptText = (base64) => {
  return decrypt(Buffer.from(base64, 'base64')).toString('utf8');
};

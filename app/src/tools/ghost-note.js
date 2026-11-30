import { generateKey, exportKey, encryptText } from '../lib/crypto.js';

export const createGhostNote = async (content, burnAfterRead, maxReads) => {
  const key = await generateKey();
  const keyBase64 = await exportKey(key);
  
  // Split key
  const keyHalf1 = keyBase64.slice(0, 32);
  const keyHalf2 = keyBase64.slice(32);
  
  const { ciphertext, iv } = await encryptText(key, content);
  
  const res = await fetch('/api/ghost/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ciphertext,
      iv,
      keyHalf2,
      burnAfterRead,
      maxReads
    })
  });
  
  const { code } = await res.json();
  return { code, shareUrl: `${window.location.origin}/ghost/${code}#${keyHalf1}` };
};

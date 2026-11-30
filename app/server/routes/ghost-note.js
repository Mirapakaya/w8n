import express from 'express';
import { tgIndex } from '../core/tgIndex.js';

const router = express.Router();

router.post('/create', async (req, res) => {
  try {
    const { ciphertext, iv, keyHalf2, burnAfterRead, maxReads } = req.body;
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    await tgIndex.add('ghost_note', code, {
      code, ciphertext, iv, keyHalf2, burnAfterRead,
      reads: 0, maxReads, createdAt: Date.now(),
      expiresAt: Date.now() + 96 * 3600 * 1000
    });
    res.json({ code });
  } catch (e) {
    res.status(500).json({ error: 'Save failed' });
  }
});

router.get('/:code', async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const data = await tgIndex.get(code);
    if (!data) return res.status(404).json({ error: 'Note not found or expired' });

    let del = false;
    if (data.burnAfterRead) {
      del = true;
    } else if (data.maxReads > 0) {
      data.reads = (data.reads || 0) + 1;
      if (data.reads >= data.maxReads) del = true;
      else await tgIndex.add('ghost_note', code, data);
    }
    if (del) await tgIndex.remove(code);

    res.json({ ciphertext: data.ciphertext, iv: data.iv, keyHalf2: data.keyHalf2, burnAfterRead: data.burnAfterRead, maxReads: data.maxReads, reads: data.reads });
  } catch (e) {
    res.status(500).json({ error: 'Retrieve failed' });
  }
});

export default router;

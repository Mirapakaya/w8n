import express from 'express';
import { tgIndex } from '../core/tgIndex.js';

const router = express.Router();

router.post('/drop', async (req, res) => {
  try {
    const { text, language, burnAfterRead } = req.body;
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = Date.now() + 96 * 60 * 60 * 1000; // 96 hours
    
    const data = {
      code,
      text,
      language,
      charCount: text.length,
      burnAfterRead,
      createdAt: Date.now(),
      expiresAt
    };
    
    await tgIndex.add('text_drop', code, data);
    res.json({ code, link: `/n/${code}` });
  } catch (e) {
    console.error('[TextDrop] Drop error:', e);
    res.status(500).json({ error: 'Save failed' });
  }
});

router.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const data = await tgIndex.get(code.toUpperCase());
    
    if (!data) {
      return res.status(404).json({ error: 'Note not found or expired' });
    }

    if (data.burnAfterRead) {
      await tgIndex.remove(code.toUpperCase());
    }

    res.json({ 
      text: data.text, 
      language: data.language, 
      createdAt: data.createdAt,
      burnAfterRead: data.burnAfterRead
    });

  } catch (e) {
    console.error('[TextDrop] Retrieve error:', e);
    res.status(500).json({ error: 'Failed to retrieve note' });
  }
});

export default router;

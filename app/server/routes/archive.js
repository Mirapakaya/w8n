import express from 'express';
import { tgIndex } from '../core/tgIndex.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { messages } = req.body;
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2);
    
    await tgIndex.add('archive', `archive_${id}`, { messages, createdAt: Date.now() });
    
    res.json({ success: true, id });
  } catch (e) {
    console.error('[Archive] Archive error:', e);
    res.status(500).json({ error: 'Archive failed' });
  }
});

export default router;

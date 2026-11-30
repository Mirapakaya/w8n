import express from 'express';

import warpShareRoutes from '../routes/warp-share.js';
import ghostNoteRoutes from '../routes/ghost-note.js';
import textDropRoutes from '../routes/text-drop.js';
import trimLinkRoutes from '../routes/trim-link.js';
import qrRoutes from '../routes/qr.js';
import voiceMemoRoutes from '../routes/voice-memo.js';
import screenRecRoutes from '../routes/screen-rec.js';
import portfolioRoutes from '../routes/portfolio.js';
import whiteboardRoutes from '../routes/whiteboard.js';
import secretChatRoutes from '../routes/secret-chat.js';
import converterRoutes from '../routes/converter.js';
import socialRoutes from '../routes/social.js';
import logsRoutes from '../routes/logs.js';
import errorsRoutes from '../routes/errors.js';
import chatRoutes from '../routes/chat.js';
import archiveRoutes from '../routes/archive.js';
import burnerMailRoutes from '../routes/burner-mail.js';
import secureMeetRoutes from '../routes/secure-meet.js';

const router = express.Router();

// Mount all routes
router.use('/share', warpShareRoutes);
router.use('/ghost', ghostNoteRoutes);
router.use('/text', textDropRoutes);
router.use('/link', trimLinkRoutes);
router.use('/qr', qrRoutes);
router.use('/voice', voiceMemoRoutes);
router.use('/screenrec', screenRecRoutes);
router.use('/portfolio', portfolioRoutes);
router.use('/whiteboard', whiteboardRoutes);
router.use('/secret-chat', secretChatRoutes);
router.use('/convert', converterRoutes);
router.use('/social', socialRoutes);
router.use('/log', logsRoutes);
router.use('/error', errorsRoutes);
router.use('/chat', chatRoutes);
router.use('/archive', archiveRoutes);
router.use('/burner-mail', burnerMailRoutes);
router.use('/secure-meet', secureMeetRoutes);

// Alias for TUS subdomain interception in api.ts
router.get('/download/:id', (req, res) => {
  res.redirect(`/api/share/download/${req.params.id}`);
});

export default router;

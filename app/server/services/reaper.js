import { tgIndex } from '../core/tgIndex.js';
import { TgBot } from '../core/tgBot.js';
import { BOT_CHANNEL_MAP } from '../config/telegram.js';

export const startReaper = () => {
  console.log('[Reaper] Started background reaper service');
  
  setInterval(async () => {
    if (!tgIndex.isReady) return;
    
    const now = Date.now();
    
    for (const [id, entry] of tgIndex.index.entries()) {
      // Check if entry has an explicit expiresAt, otherwise use default 96 hours
      const expiresAt = entry.data.expiresAt || (entry.timestamp + 96 * 60 * 60 * 1000);
      
      if (now > expiresAt) {
        console.log(`[Reaper] Deleting expired resource: ${id} (Type: ${entry.type})`);
        
        // 1. Delete from Telegram if applicable
        try {
          if (entry.type === 'warp_share') {
            for (const file of entry.data.files) {
              for (const chunkId of file.chunks) {
                // We can't easily delete files sent to Telegram via file_id without the message_id
                // But we can delete the metadata message if we stored it, or just let Telegram keep the orphaned files
                // Actually, Telegram doesn't let bots delete files by file_id, only by message_id.
                // If we don't have the message_id, we can't delete it.
              }
            }
          } else if (entry.data.messageId && entry.data.channelId) {
            // If we stored the messageId, we can delete it
            await TgBot.deleteMessage(entry.data.channelId, entry.data.messageId);
          }
        } catch (e) {
          console.error(`[Reaper] Failed to delete Telegram resource for ${id}:`, e.message);
        }
        
        // 2. Remove from index
        await tgIndex.remove(id);
      }
    }
  }, 60 * 1000); // Check every minute
};

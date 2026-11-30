// KAC Telegram Infrastructure — Server-side only. Never import in frontend.
export const BOTS = {
  INDEX: '7759482031:AAGcBa62D_OtzTXmxLN3Fww0_aBBo69J_3Y',  // Index bot
  DB1:   '8705682304:AAGhhsv9e4VeFWFp1OKRumwW5uz0ftoKrrQ',  // WarpShare
  DB2:   '8219144272:AAE4qABKZQxk6YFa7aD3TGYnjwuHBbvk_uE',  // Secret Chat + Chat files
  DB3:   '8559717745:AAFE0TFQ5QjzNfjzngvejjPoVsxOMOTPqOo',  // Ghost Notes + Mail + TextDrop
  DB4:   '8162371116:AAFyZICrO9WlwY6FAbPFbcbr0mQvkmuzO-A',  // Voice + Screen + Social media
  DB5:   '8504365768:AAGvIvV7gJ7rQatnBWRrs10mFogGll0aAiA',  // Portfolio + Whiteboard + Meet + QR + Converter
  DB6:   '8561167510:AAG8hZkqy5vxJwGpFBs2hB_B3Ij-_PPDGr8',  // ALL logs + errors
};

export const CHANNELS = {
  INDEX: '-1003852907806',  // Master index: pointers, short links, QR
  DB1:   '-1003696482823',  // WarpShare file chunks
  DB2:   '-1003867970487',  // Secret Chat messages + media
  DB3:   '-1003892358569',  // Ghost Notes + Burner Mail + TextDrop + Pastes
  DB4:   '-1003702436072',  // Voice Memo + Screen Rec + Social media
  DB5:   '-1003562722596',  // Portfolio + Whiteboard + Secure Meet + QR + Converter
  DB6:   '-1003830372802',  // All logs, errors, traffic analytics
};

export const BOT_CHANNEL_MAP = {
  ['-1003852907806']: '7759482031:AAGcBa62D_OtzTXmxLN3Fww0_aBBo69J_3Y',
  ['-1003696482823']: '8705682304:AAGhhsv9e4VeFWFp1OKRumwW5uz0ftoKrrQ',
  ['-1003867970487']: '8219144272:AAE4qABKZQxk6YFa7aD3TGYnjwuHBbvk_uE',
  ['-1003892358569']: '8559717745:AAFE0TFQ5QjzNfjzngvejjPoVsxOMOTPqOo',
  ['-1003702436072']: '8162371116:AAFyZICrO9WlwY6FAbPFbcbr0mQvkmuzO-A',
  ['-1003562722596']: '8504365768:AAGvIvV7gJ7rQatnBWRrs10mFogGll0aAiA',
  ['-1003830372802']: '8561167510:AAG8hZkqy5vxJwGpFBs2hB_B3Ij-_PPDGr8',
};

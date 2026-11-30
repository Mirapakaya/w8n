import { TgClient } from './tgClient.js';
import crypto from 'crypto';

const BOTS = [
  new TgClient(process.env.BOT_TOKEN_1 || 'mock_1', process.env.CHANNEL_ID_1 || 'mock_1'),
  new TgClient(process.env.BOT_TOKEN_2 || 'mock_2', process.env.CHANNEL_ID_2 || 'mock_2'),
  new TgClient(process.env.BOT_TOKEN_3 || 'mock_3', process.env.CHANNEL_ID_3 || 'mock_3'),
  new TgClient(process.env.BOT_TOKEN_4 || 'mock_4', process.env.CHANNEL_ID_4 || 'mock_4'),
  new TgClient(process.env.BOT_TOKEN_5 || 'mock_5', process.env.CHANNEL_ID_5 || 'mock_5'),
  new TgClient(process.env.BOT_TOKEN_6 || 'mock_6', process.env.CHANNEL_ID_6 || 'mock_6'),
  new TgClient(process.env.BOT_TOKEN_7 || 'mock_7', process.env.CHANNEL_ID_7 || 'mock_7'),
];

const hashString = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

export const getBot = (resourceId) => {
  const index = hashString(resourceId) % 7;
  return BOTS[index];
};

export const getBotByIndex = (index) => {
  return BOTS[index % 7];
};

export const generateKacId = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // No confusing chars like I, 1, O, 0
  let result = 'KAC-';
  for (let i = 0; i < 7; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export const formatTimeAgo = (timestamp: number): string => {
  if (!timestamp) return '';
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return '1d+ ago';
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getPeerConfig = () => {
  const isProd = window.location.hostname !== 'localhost' && !window.location.hostname.includes('vercel.app');
  
  if (isProd) {
    // On Render/Production: Use our own server (defined in server.ts)
    return {
      host: window.location.hostname,
      port: 443,
      path: '/peer',
      secure: true,
      debug: 1
    };
  }

  // On Localhost/Vercel: Use public PeerJS server
  return {
    host: '0.peerjs.com',
    port: 443,
    path: '/',
    secure: true
  };
};

export const getCanvasFingerprint = (): string => {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'canvas-unsupported';
    
    const txt = 'KactusV1-Fingerprint-v1.0';
    ctx.textBaseline = "top";
    ctx.font = "14px 'Arial'";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#f60";
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = "#069";
    ctx.fillText(txt, 2, 15);
    ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
    ctx.fillText(txt, 4, 17);
    
    const dataURI = canvas.toDataURL();
    // Simple hash
    let hash = 0;
    if (dataURI.length === 0) return 'hash-error';
    for (let i = 0; i < dataURI.length; i++) {
      const char = dataURI.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  } catch (e) {
    return 'fingerprint-error';
  }
};
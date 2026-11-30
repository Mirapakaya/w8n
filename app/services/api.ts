import { getCanvasFingerprint } from './utils';
import { session_id, trackApiCall, trackApiError } from '../lib/logger';

// Register Service Worker
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

export const api = {
  fetch: async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : (input as Request).url;

    const headers = new Headers((init as RequestInit)?.headers || {});
    if (!headers.has('x-fingerprint')) {
      headers.set('x-fingerprint', getCanvasFingerprint());
    }
    if (!headers.has('x-session-id')) {
      const sid = localStorage.getItem('kac_session_id') || session_id;
      localStorage.setItem('kac_session_id', sid);
      headers.set('x-session-id', sid);
    }

    trackApiCall(url);

    try {
      const response = await fetch(url, { ...init, headers });
      if (!response.ok) {
        trackApiError(url, 'API Error', `HTTP ${response.status} on ${url}`);
      }
      return response;
    } catch (e: any) {
      trackApiError(url, 'Fetch Error', e.message, e.stack);
      throw e;
    }
  }
};

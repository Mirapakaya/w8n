self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Intercept requests to tus.* subdomains
  if (url.hostname.startsWith('tus.')) {
    const pathParts = url.pathname.split('/');
    // Extract the ID from /s/:id
    if (pathParts[1] === 's' && pathParts[2]) {
      const fileId = pathParts[2];
      const newUrl = new URL(`/api/download/${fileId}`, self.location.origin);
      
      event.respondWith(
        fetch(newUrl, {
          headers: event.request.headers,
          mode: 'cors',
          credentials: 'omit'
        })
      );
    }
  }
});

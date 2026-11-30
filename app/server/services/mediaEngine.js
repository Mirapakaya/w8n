

export const downloadSocialMedia = async (url, format = 'video') => {
  try {
    const isAudioOnly = ['audio', 'wav', 'flac'].includes(format);
    const aFormat = isAudioOnly ? (format === 'audio' ? 'mp3' : format) : 'best';

    const response = await fetch('https://api.cobalt.tools/api/json', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        'Accept': 'application/json' 
      },
      body: JSON.stringify({ 
        url, 
        aFormat, 
        isAudioOnly 
      })
    });
    
    if (!response.ok) {
        throw new Error(`Cobalt API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Normalize response for frontend
    // We return a relative URL to intentionally fail the `new URL()` parsing in the frontend,
    // which bypasses the broken TUS subdomain logic and keeps our relative URL.
    // We'll need to proxy the download through our backend.
    
    // Store the actual cobalt URL in indexDb so we can proxy it
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2);
    const { setIndex } = await import('../storage/indexDb.js');
    setIndex(`social_${id}`, { url: data.url });

    return {
      url: `/api/social/download/${id}`,
      type: isAudioOnly ? 'audio' : 'video',
      title: data.title || 'Downloaded Media',
      source: data.source || 'social',
      thumbnail: data.thumbnail || ''
    };
  } catch (error) {
    console.error('Social Downloader Error:', error);
    throw new Error('Failed to process social link');
  }
};

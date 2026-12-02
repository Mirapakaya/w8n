const device = {
  is: {
    iPhone: false,
    iPad: false,
    iOS: false,
    android: false,
    mobile: false
  },
  browser: {
    chrome: false,
    webkit: false
  },
  prefers: {
    language: "en",
    reducedMotion: false,
    reducedTransparency: false
  },
  supports: {
    share: false,
    directDownload: false,
    haptics: false,
    defaultLocalProcessing: false,
    multithreading: false
  },
  userAgent: "sveltekit server"
};
export {
  device as d
};

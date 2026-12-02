

export const index = 12;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/settings/_page.svelte.js')).default;
export const imports = ["_app/immutable/nodes/12.DVkPYjGP.js","_app/immutable/chunks/CWfyGfWW.js","_app/immutable/chunks/DmZFTyqD.js","_app/immutable/chunks/BM-0fvDK.js"];
export const stylesheets = [];
export const fonts = [];



export const index = 10;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/settings/_page.svelte.js')).default;
export const imports = ["_app/immutable/nodes/10.DhC4od6_.js","_app/immutable/chunks/DD9B79y7.js","_app/immutable/chunks/DwWKOiHk.js","_app/immutable/chunks/Dzl7jdOR.js"];
export const stylesheets = [];
export const fonts = [];

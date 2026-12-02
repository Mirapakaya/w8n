

export const index = 5;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/about/_page.svelte.js')).default;
export const imports = ["_app/immutable/nodes/5.C0k56Chr.js","_app/immutable/chunks/DD9B79y7.js","_app/immutable/chunks/DwWKOiHk.js","_app/immutable/chunks/Dzl7jdOR.js"];
export const stylesheets = [];
export const fonts = [];

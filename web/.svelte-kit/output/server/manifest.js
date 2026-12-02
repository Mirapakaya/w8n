export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set(["favicon.png","fonts/noto-mono-w8n.woff2","icons/android-chrome-192x192.png","icons/android-chrome-512x512.png","icons/apple-touch-icon.png","icons/generic.png","icons/maskable/128.png","icons/maskable/192.png","icons/maskable/384.png","icons/maskable/48.png","icons/maskable/512.png","icons/maskable/72.png","icons/maskable/96.png","manifest.json"]),
	mimeTypes: {".png":"image/png",".woff2":"font/woff2",".json":"application/json"},
	_: {
		client: {start:"_app/immutable/entry/start.CCelRZA-.js",app:"_app/immutable/entry/app.9zNNUfRi.js",imports:["_app/immutable/entry/start.CCelRZA-.js","_app/immutable/chunks/Djk3lY7F.js","_app/immutable/chunks/Dst4_Puj.js","_app/immutable/chunks/OA8UcISh.js","_app/immutable/chunks/DSVw4H5v.js","_app/immutable/entry/app.9zNNUfRi.js","_app/immutable/chunks/md6n7Zj3.js","_app/immutable/chunks/Dst4_Puj.js","_app/immutable/chunks/DSVw4H5v.js","_app/immutable/chunks/BnbExb6p.js","_app/immutable/chunks/VlrNv9xO.js","_app/immutable/chunks/vQub6jOr.js","_app/immutable/chunks/CfVOxp4I.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js'))
		],
		remotes: {
			
		},
		routes: [
			
		],
		prerendered_routes: new Set(["/","/_headers","/about","/chat","/convert","/mail","/notes","/settings","/settings/accessibility","/settings/appearance","/tools","/tools/board","/tools/keys","/tools/links","/tools/meet","/tools/qr","/tools/screen","/tools/voice","/version.json","/about/general","/about/privacy","/about/terms","/about/credits"]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();

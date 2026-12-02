export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set(["favicon.png","fonts/noto-mono-cobalt.woff2","icons/android-chrome-192x192.png","icons/android-chrome-512x512.png","icons/apple-touch-icon.png","icons/generic.png","icons/maskable/128.png","icons/maskable/192.png","icons/maskable/384.png","icons/maskable/48.png","icons/maskable/512.png","icons/maskable/72.png","icons/maskable/96.png","manifest.json","meowbalt/error.png","meowbalt/fast.png","meowbalt/question.png","meowbalt/smile.png","meowbalt/think.png","update-banners/bettertogether.webp","update-banners/catmakeup.webp","update-banners/catphonestand.webp","update-banners/catroomba.webp","update-banners/catsleep.webp","update-banners/catspeed.webp","update-banners/catswitchboxes.webp","update-banners/cattired.webp","update-banners/cobalt10.webp","update-banners/developers.webp","update-banners/happymeowth.webp","update-banners/meowbalt_very_fast.webp","update-banners/meowth101hammer.webp","update-banners/meowth7eleven.webp","update-banners/meowth_beach.webp","update-banners/meowth_sunrise.webp","update-banners/meowthball.webp","update-banners/meowthbusinessman.webp","update-banners/meowthcenter.webp","update-banners/meowthcooking.webp","update-banners/meowthhammer.webp","update-banners/meowthpolishegg.webp","update-banners/meowthproductions.webp","update-banners/meowthsnap.webp","update-banners/meowthstrong.webp","update-banners/millionusers.webp","update-banners/newdomain.webp","update-banners/newyear2025.webp","update-banners/onemillionr.webp","update-banners/shutup.webp","update-banners/twitchupdate.webp","update-banners/valentines.webp"]),
	mimeTypes: {".png":"image/png",".woff2":"font/woff2",".json":"application/json",".webp":"image/webp"},
	_: {
		client: {start:"_app/immutable/entry/start.yahIjyrZ.js",app:"_app/immutable/entry/app.D848ufqq.js",imports:["_app/immutable/entry/start.yahIjyrZ.js","_app/immutable/chunks/DjIKMAG7.js","_app/immutable/chunks/DwWKOiHk.js","_app/immutable/chunks/ao81jv7x.js","_app/immutable/chunks/IyDXZ7il.js","_app/immutable/entry/app.D848ufqq.js","_app/immutable/chunks/6dlonRqj.js","_app/immutable/chunks/DwWKOiHk.js","_app/immutable/chunks/IyDXZ7il.js","_app/immutable/chunks/DD9B79y7.js","_app/immutable/chunks/BuR6gAa6.js","_app/immutable/chunks/DvtspkyI.js","_app/immutable/chunks/BJ6MBZUF.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js'))
		],
		remotes: {
			
		},
		routes: [
			
		],
		prerendered_routes: new Set(["/","/_headers","/about","/about/community","/donate","/remux","/settings","/settings/accessibility","/settings/advanced","/settings/appearance","/settings/audio","/settings/debug","/settings/instances","/settings/local","/settings/metadata","/settings/privacy","/settings/video","/updates","/version.json","/about/general","/about/terms","/about/privacy","/about/credits"]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();

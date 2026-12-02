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
			__memo(() => import('./nodes/1.js')),
			__memo(() => import('./nodes/2.js')),
			__memo(() => import('./nodes/3.js')),
			__memo(() => import('./nodes/4.js')),
			__memo(() => import('./nodes/5.js')),
			__memo(() => import('./nodes/6.js')),
			__memo(() => import('./nodes/7.js')),
			__memo(() => import('./nodes/8.js')),
			__memo(() => import('./nodes/9.js')),
			__memo(() => import('./nodes/10.js')),
			__memo(() => import('./nodes/11.js')),
			__memo(() => import('./nodes/12.js')),
			__memo(() => import('./nodes/13.js')),
			__memo(() => import('./nodes/14.js')),
			__memo(() => import('./nodes/15.js')),
			__memo(() => import('./nodes/16.js')),
			__memo(() => import('./nodes/17.js')),
			__memo(() => import('./nodes/18.js')),
			__memo(() => import('./nodes/19.js')),
			__memo(() => import('./nodes/20.js')),
			__memo(() => import('./nodes/21.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 4 },
				endpoint: null
			},
			{
				id: "/_headers",
				pattern: /^\/_headers\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./entries/endpoints/_headers/_server.ts.js'))
			},
			{
				id: "/about",
				pattern: /^\/about\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 5 },
				endpoint: null
			},
			{
				id: "/about/community",
				pattern: /^\/about\/community\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 7 },
				endpoint: null
			},
			{
				id: "/about/[page]",
				pattern: /^\/about\/([^/]+?)\/?$/,
				params: [{"name":"page","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,2,], errors: [1,,], leaf: 6 },
				endpoint: null
			},
			{
				id: "/donate",
				pattern: /^\/donate\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 8 },
				endpoint: null
			},
			{
				id: "/remux",
				pattern: /^\/remux\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 9 },
				endpoint: null
			},
			{
				id: "/settings",
				pattern: /^\/settings\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 10 },
				endpoint: null
			},
			{
				id: "/settings/accessibility",
				pattern: /^\/settings\/accessibility\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 11 },
				endpoint: null
			},
			{
				id: "/settings/advanced",
				pattern: /^\/settings\/advanced\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 12 },
				endpoint: null
			},
			{
				id: "/settings/appearance",
				pattern: /^\/settings\/appearance\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 13 },
				endpoint: null
			},
			{
				id: "/settings/audio",
				pattern: /^\/settings\/audio\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 14 },
				endpoint: null
			},
			{
				id: "/settings/debug",
				pattern: /^\/settings\/debug\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 15 },
				endpoint: null
			},
			{
				id: "/settings/instances",
				pattern: /^\/settings\/instances\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 16 },
				endpoint: null
			},
			{
				id: "/settings/local",
				pattern: /^\/settings\/local\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 17 },
				endpoint: null
			},
			{
				id: "/settings/metadata",
				pattern: /^\/settings\/metadata\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 18 },
				endpoint: null
			},
			{
				id: "/settings/privacy",
				pattern: /^\/settings\/privacy\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 19 },
				endpoint: null
			},
			{
				id: "/settings/video",
				pattern: /^\/settings\/video\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 20 },
				endpoint: null
			},
			{
				id: "/updates",
				pattern: /^\/updates\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 21 },
				endpoint: null
			},
			{
				id: "/version.json",
				pattern: /^\/version\.json\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./entries/endpoints/version.json/_server.ts.js'))
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();

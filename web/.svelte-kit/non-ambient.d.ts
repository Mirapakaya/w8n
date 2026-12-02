
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	type MatcherParam<M> = M extends (param : string) => param is (infer U extends string) ? U : string;

	export interface AppTypes {
		RouteId(): "/" | "/_headers" | "/about" | "/about/community" | "/about/[page]" | "/donate" | "/remux" | "/settings" | "/settings/accessibility" | "/settings/advanced" | "/settings/appearance" | "/settings/audio" | "/settings/debug" | "/settings/instances" | "/settings/local" | "/settings/metadata" | "/settings/privacy" | "/settings/video" | "/updates" | "/version.json";
		RouteParams(): {
			"/about/[page]": { page: string }
		};
		LayoutParams(): {
			"/": { page?: string | undefined };
			"/_headers": Record<string, never>;
			"/about": { page?: string | undefined };
			"/about/community": Record<string, never>;
			"/about/[page]": { page: string };
			"/donate": Record<string, never>;
			"/remux": Record<string, never>;
			"/settings": Record<string, never>;
			"/settings/accessibility": Record<string, never>;
			"/settings/advanced": Record<string, never>;
			"/settings/appearance": Record<string, never>;
			"/settings/audio": Record<string, never>;
			"/settings/debug": Record<string, never>;
			"/settings/instances": Record<string, never>;
			"/settings/local": Record<string, never>;
			"/settings/metadata": Record<string, never>;
			"/settings/privacy": Record<string, never>;
			"/settings/video": Record<string, never>;
			"/updates": Record<string, never>;
			"/version.json": Record<string, never>
		};
		Pathname(): "/" | "/_headers" | "/about" | "/about/community" | `/about/${string}` & {} | "/donate" | "/remux" | "/settings" | "/settings/accessibility" | "/settings/advanced" | "/settings/appearance" | "/settings/audio" | "/settings/debug" | "/settings/instances" | "/settings/local" | "/settings/metadata" | "/settings/privacy" | "/settings/video" | "/updates" | "/version.json";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): "/favicon.png" | "/fonts/noto-mono-cobalt.woff2" | "/icons/android-chrome-192x192.png" | "/icons/android-chrome-512x512.png" | "/icons/apple-touch-icon.png" | "/icons/generic.png" | "/icons/maskable/128.png" | "/icons/maskable/192.png" | "/icons/maskable/384.png" | "/icons/maskable/48.png" | "/icons/maskable/512.png" | "/icons/maskable/72.png" | "/icons/maskable/96.png" | "/manifest.json" | "/meowbalt/error.png" | "/meowbalt/fast.png" | "/meowbalt/question.png" | "/meowbalt/smile.png" | "/meowbalt/think.png" | "/update-banners/bettertogether.webp" | "/update-banners/catmakeup.webp" | "/update-banners/catphonestand.webp" | "/update-banners/catroomba.webp" | "/update-banners/catsleep.webp" | "/update-banners/catspeed.webp" | "/update-banners/catswitchboxes.webp" | "/update-banners/cattired.webp" | "/update-banners/cobalt10.webp" | "/update-banners/developers.webp" | "/update-banners/happymeowth.webp" | "/update-banners/meowbalt_very_fast.webp" | "/update-banners/meowth101hammer.webp" | "/update-banners/meowth7eleven.webp" | "/update-banners/meowth_beach.webp" | "/update-banners/meowth_sunrise.webp" | "/update-banners/meowthball.webp" | "/update-banners/meowthbusinessman.webp" | "/update-banners/meowthcenter.webp" | "/update-banners/meowthcooking.webp" | "/update-banners/meowthhammer.webp" | "/update-banners/meowthpolishegg.webp" | "/update-banners/meowthproductions.webp" | "/update-banners/meowthsnap.webp" | "/update-banners/meowthstrong.webp" | "/update-banners/millionusers.webp" | "/update-banners/newdomain.webp" | "/update-banners/newyear2025.webp" | "/update-banners/onemillionr.webp" | "/update-banners/shutup.webp" | "/update-banners/twitchupdate.webp" | "/update-banners/valentines.webp" | string & {};
	}
}
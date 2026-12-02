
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
		RouteId(): "/" | "/_headers" | "/about" | "/about/[page]" | "/chat" | "/convert" | "/mail" | "/notes" | "/settings" | "/settings/accessibility" | "/settings/appearance" | "/tools" | "/tools/board" | "/tools/keys" | "/tools/links" | "/tools/meet" | "/tools/qr" | "/tools/screen" | "/tools/voice" | "/version.json";
		RouteParams(): {
			"/about/[page]": { page: string }
		};
		LayoutParams(): {
			"/": { page?: string | undefined };
			"/_headers": Record<string, never>;
			"/about": { page?: string | undefined };
			"/about/[page]": { page: string };
			"/chat": Record<string, never>;
			"/convert": Record<string, never>;
			"/mail": Record<string, never>;
			"/notes": Record<string, never>;
			"/settings": Record<string, never>;
			"/settings/accessibility": Record<string, never>;
			"/settings/appearance": Record<string, never>;
			"/tools": Record<string, never>;
			"/tools/board": Record<string, never>;
			"/tools/keys": Record<string, never>;
			"/tools/links": Record<string, never>;
			"/tools/meet": Record<string, never>;
			"/tools/qr": Record<string, never>;
			"/tools/screen": Record<string, never>;
			"/tools/voice": Record<string, never>;
			"/version.json": Record<string, never>
		};
		Pathname(): "/" | "/_headers" | "/about" | `/about/${string}` & {} | `/about/${string}/` & {} | "/chat" | "/convert" | "/mail" | "/notes" | "/settings" | "/settings/accessibility" | "/settings/appearance" | "/tools" | "/tools/board" | "/tools/keys" | "/tools/links" | "/tools/meet" | "/tools/qr" | "/tools/screen" | "/tools/voice" | "/version.json";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): "/favicon.png" | "/fonts/noto-mono-w8n.woff2" | "/icons/android-chrome-192x192.png" | "/icons/android-chrome-512x512.png" | "/icons/apple-touch-icon.png" | "/icons/generic.png" | "/icons/maskable/128.png" | "/icons/maskable/192.png" | "/icons/maskable/384.png" | "/icons/maskable/48.png" | "/icons/maskable/512.png" | "/icons/maskable/72.png" | "/icons/maskable/96.png" | "/manifest.json" | string & {};
	}
}
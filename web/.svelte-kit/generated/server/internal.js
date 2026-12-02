
import root from '../root.js';
import { set_building, set_prerendering } from '$app/env/internal';
import { set_assets } from '$app/paths/internal/server';
import { set_manifest, set_read_implementation } from '__sveltekit/server';
import { set_private_env, set_public_env } from '../../../../node_modules/.pnpm/@sveltejs+kit@2.70.4_@sveltejs+vite-plugin-svelte@6.2.4_svelte@5.59.2_@typescript-eslin_3d6e62fe9bb436381320c80f6b8861bd/node_modules/@sveltejs/kit/src/runtime/shared-server.js';
import error from '../shared/error-template.js';

export const options = {
	app_template_contains_nonce: false,
	async: false,
	csp: {"mode":"hash","directives":{"default-src":["none"],"frame-src":["self"],"worker-src":["self","blob:"],"connect-src":["self","ws:","wss:"],"font-src":["self"],"img-src":["self","data:","blob:"],"manifest-src":["self"],"media-src":["self","data:","blob:"],"object-src":["none"],"script-src":["self","wasm-unsafe-eval","sha256-g67gIjM3G8yMbjbxyc3QUoVsKhdxgcQzCmSKXiZZo6s="],"script-src-attr":["unsafe-hashes","sha256-7dQwUgLau1NFCCGjfn9FsYptB6ZtWxJin6VohGIu20I="],"style-src":["self","unsafe-inline"],"frame-ancestors":["none"],"upgrade-insecure-requests":false,"block-all-mixed-content":false},"reportOnly":{"upgrade-insecure-requests":false,"block-all-mixed-content":false}},
	csrf_check_origin: true,
	csrf_trusted_origins: [],
	embedded: false,
	env_public_prefix: 'WEB_',
	env_private_prefix: '',
	hash_routing: false,
	hooks: null, // added lazily, via `get_hooks`
	preload_strategy: "modulepreload",
	root,
	service_worker: false,
	service_worker_options: undefined,
	server_error_boundaries: false,
	templates: {
		app: ({ head, body, assets, nonce, env }) => "<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->\n<!DOCTYPE html>\n<html>\n    <head>\n        <meta charset=\"utf-8\">\n        <meta name=\"viewport\" content=\"viewport-fit=cover, width=device-width, height=device-height, initial-scale=1, maximum-scale=1\">\n        <meta name=\"application-name\" content=\"w8n\">\n        <meta name=\"author\" content=\"Phireox Technologies Pvt Ltd\">\n        <meta name=\"og:type\" content=\"article\">\n        <meta name=\"twitter:card\" content=\"summary\">\n\n        " + head + "\n\n        <meta name=\"mobile-web-app-capable\" content=\"yes\">\n        <meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\">\n        <meta name=\"apple-mobile-web-app-title\" content=\"w8n\">\n\n        <meta name=\"darkreader-lock\">\n        <meta name=\"color-scheme\" content=\"only light\">\n\n        <link rel=\"icon\" href=\"" + assets + "/favicon.png\">\n        <link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"" + assets + "/icons/apple-touch-icon.png\">\n        <link type=\"application/activity+json\" href=\"\">\n\n        <link crossorigin=\"use-credentials\" rel=\"manifest\" href=\"" + assets + "/manifest.json\">\n\n        <noscript>\n            <style>\n                #w8n-app { opacity: 1 !important }\n            </style>\n        </noscript>\n\n        <style>\n            body, #body-dark {\n                background-color: black;\n            }\n\n            #body-light {\n                background-color: white;\n            }\n\n            @media (prefers-color-scheme: light) {\n                body {\n                    background-color: white;\n                }\n            }\n\n            #w8n-app {\n                opacity: 0;\n            }\n\n            #w8n-app.loaded {\n                opacity: 1;\n                transition: opacity .2s ease-out;\n            }\n        </style>\n        <script>\n            document.addEventListener('DOMContentLoaded', function() {\n                let settings = localStorage.getItem('settings'), appearance;\n                if (settings && ({ appearance } = JSON.parse(settings)) && appearance?.theme) {\n                    document.body.id = `body-${appearance.theme}`;\n                }\n            });\n        </script>\n    </head>\n    <body data-sveltekit-preload-data=\"hover\" data-sveltekit-preload-code=\"eager\">\n        <div style=\"display: contents\">\n            " + body + "\n        </div>\n    </body>\n</html>\n",
		error
	},
	version_hash: "1c3d98w"
};

export async function get_hooks() {
	let handle;
	let handleFetch;
	let handleError;
	let handleValidationError;
	let init;
	

	let reroute;
	let transport;
	

	return {
		handle,
		handleFetch,
		handleError,
		handleValidationError,
		init,
		reroute,
		transport
	};
}

export { set_assets, set_building, set_manifest, set_prerendering, set_private_env, set_public_env, set_read_implementation };

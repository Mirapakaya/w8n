// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { browser } from "$app/environment";

const defaultNavPage = (page: "settings" | "about" | "tools") => {
    if (browser && window.innerWidth <= 750) {
        return `/${page}`;
    }

    switch (page) {
        case "settings":
            return "/settings/appearance";
        case "about":
            return "/about/general";
        case "tools":
            return "/tools/links";
    }
};

export { defaultNavPage };

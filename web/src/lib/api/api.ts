// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { currentApiURL } from "$lib/api/api-url";

import type { Optional } from "$lib/types/generic";
import type { AppAPIResponse, AppErrorResponse, AppSaveRequestBody } from "$lib/types/api";

const request = async (requestBody: AppSaveRequestBody) => {
    const api = currentApiURL();

    const response: Optional<AppAPIResponse> = await fetch(api, {
        method: "POST",
        redirect: "manual",
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify(requestBody),
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
        },
    })
    .then(r => r.json())
    .catch((e) => {
        if (e?.message?.includes("timed out")) {
            return {
                status: "error",
                error: {
                    code: "error.api.timed_out"
                }
            } as AppErrorResponse;
        }
    });

    return response;
};

const probeTunnel = async (url: string) => {
    const req = await fetch(`${url}&p=1`).catch(() => {});
    if (req?.status === 200) {
        return req?.status;
    }
    return 0;
};

export default {
    request,
    probeTunnel,
};

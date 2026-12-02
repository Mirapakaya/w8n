// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import type { AppSettings } from "$lib/types/settings";

enum AppResponseType {
    Error = 'error',
    Picker = 'picker',
    Redirect = 'redirect',
    Tunnel = 'tunnel',
    LocalProcessing = 'local-processing',
}

export type AppErrorResponse = {
    status: AppResponseType.Error,
    error: {
        code: string,
        context?: {
            service?: string,
            limit?: number,
        }
    },
};

type AppPartialURLResponse = {
    url: string,
    filename: string,
};

type AppPickerResponse = {
    status: AppResponseType.Picker,
    picker: {
        type: 'photo' | 'video' | 'gif',
        url: string,
        thumb?: string,
    }[];
    audio?: string,
    audioFilename?: string,
};

type AppRedirectResponse = {
    status: AppResponseType.Redirect,
} & AppPartialURLResponse;

type AppTunnelResponse = {
    status: AppResponseType.Tunnel,
} & AppPartialURLResponse;

export const AppFileMetadataKeys = [
    'album',
    'composer',
    'genre',
    'copyright',
    'title',
    'artist',
    'album_artist',
    'track',
    'date',
    'sublanguage',
];

export type AppFileMetadata = Record<
    typeof AppFileMetadataKeys[number], string | undefined
>;

export type AppLocalProcessingType = 'merge' | 'mute' | 'audio' | 'gif' | 'remux' | 'proxy';

export type AppLocalProcessingResponse = {
    status: AppResponseType.LocalProcessing,

    type: AppLocalProcessingType,
    service: string,
    tunnel: string[],

    output: {
        type: string,
        filename: string,
        metadata?: AppFileMetadata,
        subtitles?: boolean,
    },

    audio?: {
        copy: boolean,
        format: string,
        bitrate: string,
        cover?: boolean,
        cropCover?: boolean,
    },

    isHLS?: boolean,
};

export type AppFileUrlType = "redirect" | "tunnel";

export type AppSession = {
    token: string,
    exp: number,
};

export type AppSaveRequestBody =
    { url: string } & Partial<Omit<AppSettings['save'], 'savingMethod'>>;

export type AppSessionResponse = AppSession | AppErrorResponse;

export type AppAPIResponse = AppErrorResponse
                           | AppPickerResponse
                           | AppRedirectResponse
                           | AppTunnelResponse
                           | AppLocalProcessingResponse;

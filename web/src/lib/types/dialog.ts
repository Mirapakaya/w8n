// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import type { AppFileUrlType } from "$lib/types/api";
import type { MascotMood } from "$lib/types/mascot";

export type DialogButton = {
    text: string,
    color?: "red",
    main: boolean,
    timeout?: number,
    action: () => unknown | Promise<unknown>,
    link?: string
};

export type SmallDialogIcons = "warn-red";

export type DialogPickerItem = {
    type?: 'photo' | 'video' | 'gif',
    url: string,
    thumb?: string,
};

type Dialog = {
    id: string,
    dismissable?: boolean,
};

type SmallDialog = Dialog & {
    type: "small",
    mascot?: MascotMood,
    icon?: SmallDialogIcons,
    title?: string,
    bodyText?: string,
    bodySubText?: string,
    buttons?: DialogButton[],
    leftAligned?: boolean,
};

type PickerDialog = Dialog & {
    type: "picker",
    items?: DialogPickerItem[],
    buttons?: DialogButton[],
};

type SavingDialog = Dialog & {
    type: "saving",
    bodyText?: string,
    url?: string,
    file?: File,
    urlType?: AppFileUrlType,
};

export type DialogInfo = SmallDialog | PickerDialog | SavingDialog;

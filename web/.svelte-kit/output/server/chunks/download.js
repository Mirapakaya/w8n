import { g as get } from "./index.js";
import { s as settings, d as device } from "./settings.js";
import { t } from "./translations.js";
import { c as createDialog } from "./dialogs.js";
const openSavingDialog = ({ url, file, body, urlType }) => {
  const dialogData = {
    type: "saving",
    id: "saving",
    file,
    url,
    urlType
  };
  if (body) dialogData.bodyText = body;
  createDialog(dialogData);
};
const openFile = (file) => {
  const a = document.createElement("a");
  const url = URL.createObjectURL(file);
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e4);
};
const shareFile = async (file) => {
  return await navigator?.share({
    files: [file]
  });
};
const openURL = (url, hasDialog = false) => {
  if (!["http:", "https:"].includes(new URL(url).protocol)) {
    return alert("error: invalid url!");
  }
  const open = window.open(url, "_blank", "noopener,noreferrer");
  if (!open && !hasDialog) {
    return openSavingDialog({
      url,
      body: get(t)("dialog.saving.blocked")
    });
  }
};
const shareURL = async (url) => {
  return await navigator?.share({ url });
};
const copyURL = async (url) => {
  return await navigator?.clipboard?.writeText(url);
};
const downloadFile = ({ url, file, urlType }) => {
  if (!url && !file) throw new Error("attempted to download void");
  const pref = get(settings).save.savingMethod;
  if (pref === "ask") {
    return openSavingDialog({ url, file, urlType });
  }
  if (!navigator?.userActivation?.isActive) {
    return openSavingDialog({
      url,
      file,
      body: get(t)("dialog.saving.timeout"),
      urlType
    });
  }
  try {
    if (file) {
      const iosFileShareSizeLimit = 1024 * 1024 * 256;
      if (device.is.iOS) {
        if (file.size < iosFileShareSizeLimit) {
          return shareFile(file);
        } else {
          return openFile(file);
        }
      }
      if (pref === "share" && device.supports.share) {
        return shareFile(file);
      } else if (pref === "download") {
        return openFile(file);
      }
    }
    if (url) {
      if (pref === "share" && device.supports.share) {
        return shareURL(url);
      } else if (pref === "download" && device.supports.directDownload && !(device.is.iOS && urlType === "redirect")) {
        return openURL(url);
      } else if (pref === "copy" && !file) {
        return copyURL(url);
      }
    }
  } catch {
  }
  return openSavingDialog({ url, file, urlType });
};
export {
  openURL as a,
  shareURL as b,
  copyURL as c,
  downloadFile as d,
  openFile as o,
  shareFile as s
};
//# sourceMappingURL=download.js.map

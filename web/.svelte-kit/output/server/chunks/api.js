import { g as get } from "./index.js";
import { s as settings } from "./settings.js";
const expiryToHours = (expiry) => {
  switch (expiry) {
    case "1h":
      return 1;
    case "1d":
      return 24;
    case "4d":
      return 96;
    case "7d":
      return 96;
    default:
      return 24;
  }
};
const apiBase = () => {
  const s = get(settings);
  if (s.processing.enableCustomInstances && s.processing.customInstanceURL) {
    const custom = s.processing.customInstanceURL.replace(/\/+$/, "");
    return custom.endsWith("/api/v1") ? custom : `${custom}/api/v1`;
  }
  return "/api/v1";
};
const authHeaders = () => {
  const s = get(settings);
  if (s.processing.enableCustomApiKey && s.processing.customApiKey) {
    return {
      Authorization: `Api-Key ${s.processing.customApiKey}`
    };
  }
  return {};
};
async function uploadEncryptedShareFiles(params) {
  const form = new FormData();
  for (const item of params.files) {
    form.append("files", item.blob, item.name);
  }
  form.append("encrypted", String(params.encrypted));
  if (params.iv) {
    form.append("iv", params.iv);
  }
  const res = await fetch(`${apiBase()}/share/upload`, {
    method: "POST",
    headers: {
      ...authHeaders()
    },
    body: form
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "file upload failed");
  }
  return data;
}
async function getShareMeta(code) {
  const res = await fetch(
    `${apiBase()}/share/info/${encodeURIComponent(code.trim())}`,
    {
      headers: {
        ...authHeaders()
      }
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "share code not found or expired");
  }
  return data;
}
async function downloadShareBytes(code) {
  const res = await fetch(
    `${apiBase()}/share/download/${encodeURIComponent(code.trim())}`,
    {
      headers: {
        ...authHeaders()
      }
    }
  );
  if (!res.ok) {
    throw new Error("download failed or expired");
  }
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}
async function createGhostNote(params) {
  const res = await fetch(`${apiBase()}/ghost/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders()
    },
    body: JSON.stringify({
      ciphertext: params.ciphertext,
      iv: params.iv,
      burnAfterRead: params.burnAfterRead,
      maxReads: params.maxReads ?? (params.burnAfterRead ? 1 : 25),
      ttlHours: Math.min(96, Math.max(1, params.ttlHours ?? 24))
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "could not save note");
  }
  return data;
}
async function readGhostNote(code) {
  const res = await fetch(
    `${apiBase()}/ghost/read/${encodeURIComponent(code.trim())}`,
    {
      method: "POST",
      headers: {
        ...authHeaders()
      }
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "note not found or already burned");
  }
  return data;
}
async function createTextDrop(params) {
  const res = await fetch(`${apiBase()}/drop`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders()
    },
    body: JSON.stringify(params)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "could not create text drop");
  }
  return data;
}
async function shortenUrl(url, customSlug) {
  const res = await fetch(`${apiBase()}/link/shorten`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders()
    },
    body: JSON.stringify({ url, customSlug })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "could not shorten link");
  }
  return data;
}
async function getLinkStats(slug) {
  const res = await fetch(
    `${apiBase()}/link/stats/${encodeURIComponent(slug.trim())}`,
    {
      headers: {
        ...authHeaders()
      }
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "short link not found");
  }
  return data;
}
export {
  createTextDrop as a,
  getLinkStats as b,
  createGhostNote as c,
  downloadShareBytes as d,
  expiryToHours as e,
  getShareMeta as g,
  readGhostNote as r,
  shortenUrl as s,
  uploadEncryptedShareFiles as u
};

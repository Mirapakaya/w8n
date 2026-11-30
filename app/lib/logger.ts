export const session_id = 'anon_' + Math.random().toString(36).substring(2, 10);
export const session_start_ts = Date.now();

let cookie_id = localStorage.getItem('hub_cookie_id');
if (!cookie_id) {
    cookie_id = 'hub_c_' + Math.random().toString(36).substring(2, 10);
    localStorage.setItem('hub_cookie_id', cookie_id);
}

const pages_visited: string[] = [];
const api_calls: string[] = [];
const errors_this_session: any[] = [];
const links_clicked: string[] = [];
let click_count = 0;
let scroll_count = 0;

document.addEventListener('click', (e) => {
    click_count++;
    const link = (e.target as HTMLElement).closest('a');
    if (link?.href) links_clicked.push(link.href);
});

let scrollTimeout: any;
document.addEventListener('scroll', () => {
    if (!scrollTimeout) {
        scrollTimeout = setTimeout(() => { scroll_count++; scrollTimeout = null; }, 500);
    }
}, true);

window.addEventListener('error', (event) => {
    const err = {
        type: 'Uncaught Error', message: event.message, stack: event.error?.stack,
        url: window.location.href, session_id,
        last_action: pages_visited[pages_visited.length - 1] || 'init'
    };
    errors_this_session.push(err);
    sendError(err);
});

window.addEventListener('unhandledrejection', (event) => {
    const err = {
        type: 'Unhandled Promise Rejection',
        message: event.reason?.message || String(event.reason),
        stack: event.reason?.stack,
        url: window.location.href, session_id,
        last_action: pages_visited[pages_visited.length - 1] || 'init'
    };
    errors_this_session.push(err);
    sendError(err);
});

// ── Canvas fingerprint ──
const getCanvasFingerprint = (): string => {
    try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return 'unsupported';
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillStyle = '#f60';
        ctx.fillRect(125, 1, 62, 20);
        ctx.fillStyle = '#069';
        ctx.fillText('kactus fingerprint v2', 2, 15);
        ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
        ctx.fillText('kactus fingerprint v2', 4, 17);
        const dataURL = canvas.toDataURL();
        let hash = 0;
        for (let i = 0; i < dataURL.length; i++) {
            hash = ((hash << 5) - hash) + dataURL.charCodeAt(i);
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16);
    } catch { return 'error'; }
};

// ── Audio fingerprint ──
const getAudioFingerprint = async (): Promise<string> => {
    try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return 'unsupported';
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const analyser = ctx.createAnalyser();
        const gain = ctx.createGain();
        const proc = ctx.createScriptProcessor(4096, 1, 1);
        gain.gain.value = 0;
        osc.type = 'triangle';
        osc.connect(analyser);
        analyser.connect(proc);
        proc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(0);
        return new Promise((resolve) => {
            proc.onaudioprocess = (e) => {
                const bins = new Float32Array(analyser.frequencyBinCount);
                analyser.getFloatFrequencyData(bins);
                let sum = 0;
                for (let i = 0; i < bins.length; i++) sum += Math.abs(bins[i]);
                osc.stop(); proc.disconnect(); analyser.disconnect(); gain.disconnect(); ctx.close();
                resolve(Math.abs(Math.round(sum)).toString(16));
            };
        });
    } catch { return 'error'; }
};

// ── Font detection ──
const getFontCount = (): number => {
    const fonts = ['Arial','Helvetica','Times New Roman','Courier New','Georgia',
        'Verdana','Trebuchet MS','Arial Black','Impact','Tahoma','Comic Sans MS',
        'Palatino','Garamond','Bookman','Geneva','Lucida Console','Monaco'];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;
    const text = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let count = 0;
    for (const font of fonts) {
        ctx.font = `72px monospace`;
        const base = ctx.measureText(text).width;
        ctx.font = `72px ${font}, monospace`;
        if (ctx.measureText(text).width !== base) count++;
    }
    return count;
};

// ── WebGL info ──
const getWebGL = (): { renderer: string; vendor: string } => {
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
        if (gl) {
            const dbg = (gl as any).getExtension('WEBGL_debug_renderer_info');
            if (dbg) return {
                renderer: (gl as any).getParameter(dbg.UNMASKED_RENDERER_WEBGL) || 'Unknown',
                vendor:   (gl as any).getParameter(dbg.UNMASKED_VENDOR_WEBGL)   || 'Unknown',
            };
        }
    } catch {}
    return { renderer: 'Unknown', vendor: 'Unknown' };
};

// ── Fingerprint ID ──
const getFingerprintId = (canvas: string, audio: string): string => {
    const raw = canvas + audio + screen.width + screen.height + navigator.language + navigator.hardwareConcurrency;
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
        hash = ((hash << 5) - hash) + raw.charCodeAt(i);
        hash = hash & hash;
    }
    return 'FP-' + Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
};

export const logAction = async (action: string) => {
    pages_visited.push(action);

    let battery_level: number | null = null;
    let battery_charging: boolean | null = null;
    try {
        if ('getBattery' in navigator) {
            const bat: any = await (navigator as any).getBattery();
            battery_level = bat.level;
            battery_charging = bat.charging;
        }
    } catch {}

    const webgl = getWebGL();
    const canvasHash = getCanvasFingerprint();
    const audioHash  = await getAudioFingerprint();
    const fpId       = getFingerprintId(canvasHash, audioHash);

    const payload = {
        session_id,
        action,
        screen:          { w: window.screen.width, h: window.screen.height },
        viewport:        { w: window.innerWidth,   h: window.innerHeight },
        color_depth:     window.screen.colorDepth,
        battery_level,
        battery_charging,
        referrer:        document.referrer,
        current_url:     window.location.href,
        load_time_ms:    window.performance?.timing
            ? window.performance.timing.domContentLoadedEventEnd - window.performance.timing.navigationStart
            : 0,
        session_start_ts,
        canvas_fingerprint_hash: canvasHash,
        audio_fingerprint_hash:  audioHash,
        fingerprint_id:          fpId,
        webgl_renderer:          webgl.renderer,
        webgl_vendor:            webgl.vendor,
        font_count:              getFontCount(),
        click_count,
        scroll_count,
        pages_visited,
        links_clicked,
        api_calls,
        errors_this_session,
        storage_keys_count:  localStorage.length,
        session_keys_count:  sessionStorage.length,
        cookie_id,
    };

    try {
        await fetch('/api/log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
    } catch {}
};

// Send session-end beacon on tab close
window.addEventListener('beforeunload', () => {
    const payload = JSON.stringify({
        session_id, action: 'session-end',
        session_end_ts: Date.now(),
        time_spent_ms: Date.now() - session_start_ts,
        pages_visited, click_count, scroll_count, cookie_id,
    });
    navigator.sendBeacon('/api/log', new Blob([payload], { type: 'application/json' }));
});

export const sendError = async (errData: any) => {
    try {
        await fetch('/api/error', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(errData),
        });
    } catch {}
};

export const trackApiCall = (url: string) => {
    if (url.startsWith('/api/') && !url.includes('/api/log') && !url.includes('/api/error')) {
        api_calls.push(url);
    }
};

export const trackApiError = (url: string, errorType: string, message: string, stack?: string) => {
    sendError({
        type: errorType, message, stack: stack || '',
        url: window.location.href, session_id,
        last_action: pages_visited[pages_visited.length - 1] || 'init',
        request_data: {}
    });
};

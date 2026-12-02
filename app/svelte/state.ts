import { writable } from 'svelte/store';

export type ThemeMode = 'auto' | 'dark' | 'light';

export interface W8nSettings {
  theme: ThemeMode;
  reduceMotion: boolean;
  defaultMode: 'auto' | 'note' | 'warp' | 'link';
  burnAfterReading: boolean;
  ttlHours: number;
  clearClipboardOnPaste: boolean;
}

const STORAGE_KEY = 'w8n_settings_v1';

const defaultSettings: W8nSettings = {
  theme: 'dark',
  reduceMotion: false,
  defaultMode: 'auto',
  burnAfterReading: true,
  ttlHours: 24,
  clearClipboardOnPaste: false,
};

function loadInitialSettings(): W8nSettings {
  if (typeof window === 'undefined') return defaultSettings;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
}

export const settings = writable<W8nSettings>(loadInitialSettings());

settings.subscribe((val) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
    const resolvedTheme =
      val.theme === 'auto'
        ? window.matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark'
        : val.theme;
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
    document.documentElement.classList.toggle('light', resolvedTheme === 'light');
  } catch {
    // ignore storage quota errors
  }
});

export const currentPath = writable<string>(
  typeof window !== 'undefined' ? window.location.pathname : '/'
);

export function navigate(to: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== to) {
    window.history.pushState({}, '', to);
  }
  currentPath.set(to);
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    currentPath.set(window.location.pathname);
  });
}

export interface W8nDialogState {
  id: string;
  type: 'small' | 'picker';
  meowbalt?: 'smile' | 'think' | 'question' | 'fast' | 'error';
  title?: string;
  bodyText?: string;
  codeText?: string;
  linkUrl?: string;
  buttons?: {
    text: string;
    color?: 'red' | '';
    main: boolean;
    action: () => void;
  }[];
}

export const activeDialog = writable<W8nDialogState | null>(null);

export function createDialog(dialog: W8nDialogState): void {
  activeDialog.set(dialog);
}

export function closeDialog(): void {
  activeDialog.set(null);
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{html,ts,tsx,js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
        display: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          '"IBM Plex Mono"',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      colors: {
        w8n: {
          canvas: 'var(--bg-canvas)',
          surface: 'var(--bg-surface)',
          elevated: 'var(--bg-elevated)',
          glass: 'var(--bg-glass)',
          fg: 'var(--fg-primary)',
          secondary: 'var(--fg-secondary)',
          muted: 'var(--fg-muted)',
          accent: 'var(--accent-primary)',
          accentHover: 'var(--accent-hover)',
          emerald: 'var(--accent-emerald)',
          border: 'var(--border-subtle)',
          borderStrong: 'var(--border-strong)',
        },
        brand: {
          accent: '#F43F5E',
          emerald: '#10B981',
        },
        dark: {
          bg: '#090A0D',
          card: '#12151C',
          elevated: '#181C26',
          border: 'rgba(255, 255, 255, 0.08)',
        },
      },
    },
  },
  plugins: [],
};

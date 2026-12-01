# w8n Design System — Dark-First Privacy SaaS

**Brand:** `w8n` (watermelon — numeronym `w` + 8 letters + `n`, always lowercase)
**Default Theme:** Dark (`dark` class applied by default on first visit and every route; user choice persisted in `localStorage` under `w8n_theme`).

---

## 1. Semantic Color Tokens

### A. Dark Theme (Default — 60-30-10 Allocation)
- **60% Dominant Neutral Canvas**:
  - `--bg-canvas`: `#090A0D` (Deep Carbon Obsidian)
  - `--bg-subtle`: `#0D0F14` (Secondary Section Field)
- **30% Structural Surfaces & Borders**:
  - `--bg-surface`: `#12151C` (Primary Card / Workspace Panel)
  - `--bg-elevated`: `#181C26` (Interactive Control / Input / Hover Surface)
  - `--border-subtle`: `rgba(255, 255, 255, 0.07)` (1px Hairline Divider)
  - `--border-strong`: `rgba(255, 255, 255, 0.14)` (Active / Hover Control Boundary)
  - `--text-primary`: `#F3F4F6` (High-legibility primary prose & headings)
  - `--text-secondary`: `#9CA3AF` (Supporting body copy & descriptions)
  - `--text-muted`: `#6B7280` (Quiet metadata, timestamps, byte counts)
- **10% High-Intent Accent & Semantic States**:
  - `--accent-watermelon`: `#F43F5E` (Primary CTA, active focus ring, key highlights)
  - `--accent-watermelon-hover`: `#E11D48`
  - `--accent-watermelon-soft`: `rgba(244, 63, 94, 0.12)`
  - `--status-e2ee` (Rind Emerald): `#10B981` (Verified Client-Side E2EE / Local-Only badge text & icon)
  - `--status-warning`: `#F59E0B` (Expiring soon / Third-party relay disclosure)
  - `--status-danger`: `#EF4444` (Burn after read / Destructive wipe / Error state)

### B. Light Theme (Intentional Manual Switch Option)
- `--bg-canvas`: `#F6F6F4` (Warm Technical Stone)
- `--bg-surface`: `#FFFFFF` (Crisp Card Surface)
- `--bg-elevated`: `#EFECE6` (Control / Input Surface)
- `--border-subtle`: `rgba(15, 17, 21, 0.08)`
- `--border-strong`: `rgba(15, 17, 21, 0.16)`
- `--text-primary`: `#0F1115`
- `--text-secondary`: `#4B5563`
- `--text-muted`: `#6B7280`
- `--accent-watermelon`: `#E11D48` (Adjusted for >4.5:1 WCAG AA contrast on light surfaces)

---

## 2. Typography System (The 2+1 Font Rule)

1. **Display & Structural Headings**: `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif`
   - Hero Display: `clamp(2rem, 3.5vw, 3rem)`, weight `700`, tracking `-0.03em`, `text-wrap: balance`.
   - Page Title (H1): `24px` (`1.5rem`), weight `700`, tracking `-0.025em`.
   - Section Heading (H2): `16px` (`1rem`), weight `600`, tracking `-0.01em`.
2. **Body & UI Controls**: `'DM Sans', 'Plus Jakarta Sans', sans-serif`
   - Body Prose: `14.5px`, line-height `1.6`, measure `65ch` max.
   - Control Labels: `13px`, weight `500`, `whitespace-nowrap shrink-0`.
3. **Cryptographic Data, Codes, Timers & Metrics**: `'IBM Plex Mono', monospace` with `font-variant-numeric: tabular-nums`
   - Share Codes, Hashes, Byte Sizes, Countdown Timers, Passwords, Code Pastes.

---

## 3. Spatial Grid, Radii & Elevation Math

- **Desktop Viewport Presence (`1440px`)**:
  - Persistent Left Workspace Sidebar (`240px` width on desktop `lg:flex`) + Top Bar (`56px` height) + Main Content Container (`max-w-6xl` / `1152px` for multi-panel tools, full-bleed for Whiteboard / Chat / Meet).
- **Mobile Viewport Presence (`390px`)**:
  - Compact Top Bar (`52px`) + Bottom Navigation Bar (`56px`) = `108px` total sticky height (`12.8%` of `844px` viewport height — strictly within the $\le 15\%$ mobile sticky cap).
- **Nested Radius Math**:
  - Outer Workspace Card: `rounded-[14px]` (`14px`) with `p-5` (`20px`) or `p-6` (`24px`).
  - Inner Control / Input / Code Box: `rounded-[9px]` (`9px`).
- **Zero-Pill Metadata Discipline**:
  - Static metadata (encryption mode, retention TTL, byte size, read count) is rendered as clean inline text separated by `·` (e.g., `AES-256-GCM Client E2EE · 96h TTL · Burn-on-read`), never wrapped in candy pill badges.

---

## 4. Privacy & Security Transparency Component Standard

Every tool screen includes a **Privacy & Data Flow Bar** right under the tool title stating:
1. **Execution & Crypto Scope**:
   - `Local-Only (In-Browser)` — data never leaves the browser (`Key Gen`, `QR Maker`, `File Converter` image/PDF modes).
   - `Client-Side E2EE (Zero-Knowledge)` — encrypted in browser via WebCrypto AES-256-GCM before upload; decryption key remains in URL `#fragment` (`Ghost Note`, `Warp Share E2EE`, `Text Drop E2EE`).
   - `Ephemeral Server/P2P Relay` — routed via WebRTC/Socket.IO with auto-expiry (`Secret Chat`, `Whiteboard`, `Voice Memo`, `Screen Rec`, `Trim Link`).
   - `Third-Party Provider Disclosed` — explicitly names external API processor (`Burner Mail via mail.tm`, `Secure Meet via Jitsi WebRTC`, `Media Extractor`).
2. **Retention & Expiry**: Exact countdown or TTL (`96h auto-purge` / `1-read self-destruct` / `Session-only`).

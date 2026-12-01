# Blintzy Visual Reference Audit & w8n Design Translation

**Inspection Date:** 2026-11-30
**Primary Reference Inspected:** `https://blintzy.com/`
**Inspection Method:** Live headless Chromium inspection via `playwright-cli` at desktop (`1440×900`) and DOM accessibility tree snapshot (`blintzy-desktop.png`).
**Target Brand:** **w8n** (watermelon — numeronym `w` + 8 letters + `n`, always lowercase).

---

## 1. Concrete Observations from Live Inspection of `https://blintzy.com/`

### A. Layout Structure & Navigation
- **Top Navigation Bar**: Clean three-zone horizontal header with generous breathing room:
  - **Left Zone**: Brand lockup with compact geometric badge (`B`) + crisp brand title.
  - **Center Zone**: Floating pill/segmented container (`border: 1px solid`, subtle surface fill) housing 5–6 concise navigation links (`Services`, `Workflow`, `How It Works`, `Why BLINTZY`, `Ecosystem`, `FAQ`) in single-line medium weight type.
  - **Right Zone**: Quiet secondary link + high-contrast primary action button with directional arrow icon.
- **Viewport Proportions & Grid**:
  - Wide `1200px–1280px` max-width container centered in a `1440px` viewport with generous horizontal padding (`24px–48px`).
  - **Two-Column Hero Split**: Left column (~50% width) carries a quiet status eyebrow, high-impact 2-line display headline with accent color on the second line, concise subhead, structured capability tags, primary + secondary CTA row, and a hairline divider above a 3-item trust/mechanism strip (`PDF Cloud Upload`, `Classroom Desk Delivery`, `Transparent Per-Page Pricing`).
  - **Right Column Interactive Preview Card**: Framed device/application workspace preview showing real functional UI cards (`Custom Prints`, `Lab Manuals`, live progress bar `Order #BZ-4108`) floating over an architectural isometric grid.
- **Below-the-Fold Rhythm**:
  - Structured bento/grid cards with `1px` hairline borders, consistent `12px–16px` border radius, clear numerical step indicators, comparison matrix, and clean multi-column footer (`Platform`, `Services`, `Legal & Trust`).

### B. Typography, Spacing & Hierarchy
- **Display Typography**: High-contrast geometric/neo-grotesque sans-serif for headlines (`700–800` weight, tight tracking `-0.03em`, line-height `1.08`).
- **Body & UI Typography**: Crisp, legible sans-serif at `14px–16px` with relaxed line-height (`1.55–1.65`) and disciplined `60ch–70ch` measure.
- **Technical / Order Metadata**: Monospace / tabular numerals (`Order #BZ-4108`, `12 Pages · Duplex`) used strictly for codes, counts, timestamps, and progress indicators.
- **Card Density**: Container outer padding (`20px–24px`) is consistently larger than inner grid gaps (`12px–16px`), avoiding cramped text or nested card-in-card clutter.

### C. Surfaces, Borders, Radii & Elevation
- **Single-Elevation Discipline**: Cards rely on crisp `1px` borders and subtle surface luminance shifts rather than heavy drop shadows or blurry glassmorphism.
- **Corner Radii**: Outer workspace containers use `14px–16px` radii; inner controls and inputs use `8px–10px` radii ($r_{\text{inner}} = r_{\text{outer}} - \text{padding}$).
- **Motion & Micro-interactions**: Fast, restrained transitions (`150ms–200ms cubic-bezier(0.16, 1, 0.3, 1)`), subtle border brightening on hover, and clear active states.

---

## 2. Translation into Original `w8n` Dark-First Visual Language

While `blintzy.com` uses a light canvas with an orange accent for campus logistics, **w8n** translates Blintzy's structural clarity, architectural grid discipline, segmented navigation, and live workspace preview into a **deliberately engineered Dark-First privacy SaaS aesthetic** with a **restrained watermelon accent**:

| Design Dimension | Blintzy Observation | w8n (watermelon) Dark-First Translation |
| :--- | :--- | :--- |
| **Brand Identity** | `BLINTZY` uppercase + square icon | **`w8n`** always lowercase in geometric display type (`Plus Jakarta Sans` / `Outfit`) + minimalist geometric monogram mark. Zero fruit cartoons. |
| **Default Theme** | Light canvas (`#FFFFFF` / `#F8FAFC`) | **Mandatory Dark-First default** (`#090A0C` carbon obsidian canvas, `#111318` elevated surface, `#171A21` interactive panel). Optional intentional light mode (`#F7F7F5` stone canvas, `#FFFFFF` card surface) persisted in `localStorage` (`w8n-theme`). |
| **Accent Palette** | Vibrant orange (`#FF6B00`) | **Restrained Watermelon Rose/Coral** (`#F43F5E` primary accent / `#FB7185` dark-mode luminous highlight) paired with subtle **Rind Emerald** (`#10B981`) strictly for verified cryptographic/E2EE status indicators. |
| **Top Bar Contract** | 3-zone header: Brand — Nav Links — Primary CTA | Strict 3-zone header: `w8n` wordmark — 5 core category/nav links (`Workspace`, `Encrypted Notes`, `Warp Share`, `Ephemeral Comms`, `Security & Docs`) — Theme Switch + Primary Action (`New Secret Drop`). |
| **Hero & Workspace Integration** | Split hero with live interactive app preview card | **Split Command Workspace + Tool Matrix**: Above-the-fold combines concise privacy architecture framing with an immediately usable **Quick-Launch & Live Verification Console**, followed by the categorized 14-tool grid with instant search, keyboard shortcuts, and explicit privacy/encryption boundary disclosures (`Client-Side E2EE`, `Local-Only In-Browser`, `Ephemeral Server Relay`, `Third-Party Proxy Disclosed`). |
| **Tool Screen Architecture** | Clean workspace cards with step/status metadata | Every tool route features a consistent **Tool Header + Privacy Boundary Disclosure Bar + Primary Interactive Workspace + Live Status/History Drawer + Explicit Expiry & Wipe Controls**. |

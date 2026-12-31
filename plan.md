# MeraParcha (मेरा पर्चा) — Execution Plan

**Product:** MeraParcha — Offline-First, Hindi-First Voice Billing & Digital *Parchi* PWA  
**Target:** `360×800px` Android-first PWA (`vite-plugin-pwa`, React + TypeScript + Tailwind CSS)  
**Source of Truth:** `MERA_PARCHA_PRD.md` & `meraparcha_design_system.md`

---

## 1. Architecture & Core Decisions

| Layer | Choice | Notes |
|---|---|---|
| **Frontend** | React + TypeScript + Vite + Tailwind CSS | Configured with tokens from `meraparcha_design_system.md` |
| **Offline / PWA** | `vite-plugin-pwa` (Workbox) | App shell + assets cached for 100% offline launch |
| **Local DB** | IndexedDB via **Dexie.js** | `0 ms` offline writes (`shops`, `parchis`, `saved_items`), `versionchange` safe |
| **Cloud DB & Sync** | **Neon (PostgreSQL)** + `/api/*` | Serverless endpoints (`create`, `verify`, `sync`) with `15s` timeout |
| **Voice Input** | Web Speech API (`hi-IN` / `en-IN`) + Deterministic Parser | Item-first, unit-aware parser (`"चीनी 1 किलो 68"`, `"चायपत्ती 250g 80"`) |
| **Printing** | `58mm`/`80mm` `@media print` + Web Bluetooth ESC/POS | Works with Android Print/RawBT & direct BLE thermal printers (`<canvas>` Hindi raster) |
| **Sharing** | `wa.me` + `navigator.share` | 1-tap WhatsApp text *parchi* + Image/PDF receipt export |

---

## 2. Phased Execution Roadmap

### Phase 0: Project Scaffold, Design System & Backend Setup
- [ ] Initialize Vite + React + TypeScript project in workspace.
- [ ] Install dependencies: `tailwindcss`, `dexie`, `lucide-react` (or Material Symbols), `vite-plugin-pwa`, `html-to-image` / `jspdf` (for receipt image/PDF share), `vitest`.
- [ ] Port all design tokens from `meraparcha_design_system.md` into `tailwind.config` & CSS (`#FCF9F2` surface, `#005C55` primary, `#C2410C` voice, `#15803D` success, `#B45309` warning, `Noto Sans Devanagari`, `JetBrains Mono`, `48px+` touch targets).
- [ ] Provision Neon PostgreSQL schema (`shops`, `parchis`, `saved_items`) and scaffold `/api/create`, `/api/verify`, `/api/sync`.

### Phase 1: App Shell, i18n, Dexie DB & Onboarding
- [ ] Set up Dexie.js database (`shops`, `parchis`, `saved_items`) with `versionchange` safety and `sync_status` (`pending` | `synced`).
- [ ] Implement `hi` (default) / `en` i18n dictionary and 1-tap language toggle.
- [ ] Build 3-tab mobile navigation shell (`पर्चा बनाएं`, `पुराने पर्चे`, `सेटिंग्स`) with `360×800px` ergonomics.
- [ ] Build **Screen 1 — Onboarding & Shop Restore**:
  - No-login 3-field setup (Shop Name, optional Owner Name, 4-digit PIN).
  - Unique Shop Code generation (`MP-XXXX`) + 1-tap **"WhatsApp पर सेव करें"**.
  - Restore Existing Shop flow (Shop Code + 4-digit PIN → pull from Neon).

### Phase 2: Quick Parchi Builder & Item-First Hindi Voice Parser
- [ ] Build **Screen 2 — `पर्चा बनाएं` (New Parchi)**:
  - Hold & Resume strip (1-tap hold current bill, 1-tap resume held bill).
  - Live paper-style *parchi* pad showing Item, Qty/Unit, and `₹` integer Amount, with **inline tap-to-edit** on any row (edit qty or `₹` in 1 tap without deleting).
  - Inline manual entry row with `+` add button, `+/-` qty stepper, and 1-tap **`saved_items` autocomplete** (remembers item + unit + `last_rate`).
  - Payment status pills (`नकद` / `UPI` / `उधार / बाकी`) and collapsible Customer Name/Phone.
  - Sticky `visualViewport`-aware Grand Total footer docked above the Android soft keyboard.
- [ ] Build **Deterministic Item-First & Unit-Aware Voice Parser** + **Screen 3 (Voice Listening State)**:
  - `hi-IN` Web Speech API integration (`🎤 बोलकर पर्ची में जोड़ें`).
  - Normalize Hindi number words (`एक`, `दो`, `पचास`, `सौ`, `डेढ़ सौ`) and colloquial weights (`आधा किलो` → `500g`, `पाव` → `250g`, `डेढ़ किलो` → `1.5 kg`).
  - Separate unit-bound numbers (`किलो/kg`, `ग्राम/g/gm`, `लीटर/l`, `ml`, `पैकेट`, `पीस`, `दर्जन`) from the final standalone `₹` price.
  - Handle no-unit (`"साबुन 40"`) and no-price (`"मैगी"` → lookup `saved_items` `last_rate`) cases gracefully.

### Phase 3: Parchi Preview, Printing, Sharing & History
- [ ] Build **Screen 4 — Parchi Preview, Print & Share**:
  - Clean receipt card (Shop Name, Bill `#`, Date/Time, Itemized table, Grand Total `₹`, Payment badge, optional UPI ID, *"MeraParcha से बनाया गया"* footer).
  - **Primary CTA — 1-Tap Print Parchi (`प्रिंट करें`):**
    - `58mm` (default) / `80mm` `@media print` thermal layout for Android Print Service / RawBT.
    - Direct **Web Bluetooth** ESC/POS printer support with `<canvas>` monochrome rasterization for crisp Hindi text.
  - **Secondary Share CTAs:** 1-tap **WhatsApp Text Share** (`wa.me`) and **Image / PDF Share** via `navigator.share`.
- [ ] Build **Screen 5 — `पुराने पर्चे` (History)**:
  - Today's Billing Summary Card (Total bills, Total `₹`, Paid vs. Unpaid split).
  - Search by Bill #, Customer Name, or Item + Date filter chips (`आज` / `कल` / `सभी`).
  - **1-tap "Mark Paid" (`बाकी मिला`)** action on unpaid (`उधार / बाकी`) bill cards (flip to `नकद` or `UPI` in 1 tap).
  - View, edit items, or soft-delete (`is_deleted` tombstone) with confirmation modal.

### Phase 4: Neon Cloud Sync, Settings & Backup
- [ ] Build **Screen 6 — `सेटिंग्स` (Settings)**:
  - Language toggle (`हिन्दी / English`).
  - Printer paper size preference (`58mm` default / `80mm`) + optional BLE thermal printer pairing.
  - Shop Profile & UPI ID editor + Shop Code share + **Change 4-digit PIN**.
  - Restore lockout UI (`failed_attempts` / `locked_until` cooldown timer during Shop Restore).
  - Offline / Cloud Sync status indicator + manual **सिंक करें** trigger.
  - JSON Backup Export & Restore (with schema validation).
- [ ] Implement background Neon sync (`15s` timeout, retry on reconnect, `pending` → `synced` reconciliation).

### Phase 5: Testing, Mobile Keyboard QA & Deployment
- [ ] Write Vitest unit tests:
  - Item-first Hindi voice parser (`चीनी 1 किलो 68`, `चायपत्ती 250g 80`, `आधा किलो दाल 70`, `साबुन 40`, Hinglish & noise words).
  - Whole-rupee (`₹`) bill total calculations & Hold/Resume state.
  - JSON Backup & Restore validation.
- [ ] Test offline persistence (kill/reload browser, airplane mode) and `360×800px` Android soft-keyboard sticky footer behavior.
- [ ] Deploy to Vercel and verify live PWA installability on Android Chrome.

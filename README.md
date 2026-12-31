<p align="center">
  <img src="public/logo.jpg" alt="MeraParcha Logo" width="110" style="border-radius: 20px;" />
</p>

<h1 align="center">MeraParcha (मेरा पर्चा)</h1>

<p align="center">
  <strong>Offline-First Hindi Voice Billing &amp; Digital <em>Parchi</em> PWA for Indian Retail Shopkeepers</strong>
</p>

MeraParcha is a mobile-first Progressive Web App (`360×800px` Android-optimized) that turns spoken Hindi into clean, itemized bills (*parchis*) in seconds—complete with **58mm/80mm thermal printing**, **dynamic bill-specific UPI QR codes**, **1-tap WhatsApp sharing**, and **`0 ms` offline-first storage**.

---

## The Problem

Local retail shopkeepers in Tier-2 and Tier-3 India (kirana, general stores, medical, hardware, clothing) face three daily friction points at the counter:

1. **Handwritten Paper *Parchis* Are Slow & Untrackable:** Writing items and totaling prices by hand takes too long during rush hours, and there is no daily sales or *udhaar* (unpaid) record.
2. **Existing Billing / POS Apps Are Overkill:** Traditional billing software requires desktop hardware, barcode scanners, GST/HSN setup, or uploading 500+ SKUs before creating a single bill.
3. **Typing Hindi on a Phone Keyboard Is Painful:** Searching or typing Devanagari item names at a busy counter is slow, and cloud-only apps stall whenever shop internet drops.

---

## The Solution

MeraParcha replaces paper *parchis* with a **5-second voice-first counter companion**:

- **Speak Naturally in Hindi → Get Clean Hinglish Bills:** Built around real Indian counter speech (*"चीनी 1 किलो 68, बादाम आधा किलो 500, चायपत्ती 250 ग्राम 80"*), the deterministic parser extracts items, converts units to compact English (`1kg`, `500g`, `250g`), and transliterates item names into **Hinglish** (`Cheeni`, `Badam`, `Chaipatti`) so any typo is effortless to edit on a standard phone keyboard.
- **Zero-Setup, No-Login Onboarding:** Start in 30 seconds with just a **Shop Name** and **4-digit PIN**—generating a unique **Shop Code (`MP-XXXX`)** to restore all bills on any future phone.
- **Walk-In Print + Regular Customer Share:** Print `58mm`/`80mm` physical slips in 1 tap, show a **dynamic UPI QR code** pre-filled with the exact bill amount, or send the itemized bill on WhatsApp.

---

## What We Built (V1 Features)

### 1. First-Time Experience & No-Login Onboarding
- **Splash & 3-Slide Interactive Tour:** Visual walkthrough showing voice-to-bill, `58mm`/`80mm` print + WhatsApp/UPI, and offline reliability.
- **1-Tap Demo Shop:** Pre-loads a sample kirana store (`Gupta General Store`) with saved items, paid/unpaid bills, and a held bill for instant exploration.
- **Shop Code & Restore:** Generates `MP-XXXX` with 1-tap Copy and WhatsApp backup, plus PIN-protected Restore (`5` wrong attempts trigger a 5-minute cooldown).

### 2. Mic-First Voice Billing & Quick Parchi Builder
- **Item-First, Unit-Aware Voice Parser (`hi-IN`):** Understands Hindi/Hinglish numbers (`पचास`, `paanchsau`), colloquial weights (`आधा किलो` → `500g`, `पाव` → `250g`, `डेढ़ किलो` → `1.5kg`), and normalizes units (`किलो` → `kg`, `ग्राम` → `g`, `लीटर` → `L`, `पैकेट` → `pkt`).
- **Hinglish Output for Easy Editing:** Automatically converts Devanagari item names to Hinglish (`Cheeni`, `Aata`, `Daal`, `Sabun`) while keeping the app UI Hindi-first (with 1-tap English toggle).
- **Inline Tap-to-Edit:** Tap any row on the *parchi* to edit item name, quantity/unit, or `₹` amount inline.
- **1-Tap `saved_items` Autocomplete:** Automatically learns item names, units, and last rates as you bill.
- **Hold & Resume:** Pause an in-progress bill in 1 tap to serve another customer and resume later.
- **Keyboard-Safe Sticky Footer:** Keeps Grand Total (`₹`) and primary CTA visible above the Android soft keyboard (`visualViewport`-aware).

### 3. Parchi Preview, Dynamic UPI QR, Print & Share
- **Torn-Paper Receipt Preview:** Displays Shop Name, Bill `#`, Date/Time, itemized table, Grand Total (`₹`), and Payment badge (`नकद` / `UPI` / `उधार`).
- **Dynamic UPI Payment QR:** Automatically generates an NPCI `upi://pay` QR code with the shop's UPI ID and exact bill total (`₹`)—included on screen, in shared PNG images, and on thermal prints.
- **Universal `58mm` / `80mm` Printing:** Supports direct **Web Bluetooth (BLE)** ESC/POS printing (via `<canvas>` rasterization) and **Android Print / RawBT** (`@media print`).
- **1-Tap WhatsApp & Image Share:** Send formatted text bills via `wa.me` or share receipt PNGs via `navigator.share`.

### 4. History, Daily Summary & Settings
- **Today's Summary Card:** Shows total bills, total `₹` sales, and `नकद / UPI` vs. `बाकी (उधार)` split.
- **1-Tap "Mark Paid" (`बाकी मिला`):** Settle unpaid *udhaar* bills directly from History in 1 tap.
- **Search, Filters & Held Tab:** Search by Bill `#`, Customer, or Item; filter by `आज` / `कल` / `सभी`; switch to Held Bills; edit or soft-delete (`is_deleted`).
- **Settings:** `हिन्दी / EN` toggle, Neon cloud sync status & manual sync, Shop Profile & UPI ID, `58mm`/`80mm` & BLE printer pairing, Change 4-digit PIN, JSON Backup & Restore, and Switch/Reset Shop.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend & PWA** | React 18, TypeScript, Vite, Tailwind CSS, `vite-plugin-pwa` (Workbox) |
| **Local Database** | IndexedDB via `Dexie.js` (`0 ms` offline writes, `versionchange` safe) |
| **Cloud Database** | Neon (Serverless PostgreSQL) |
| **Backend API** | Vercel Serverless Functions (`/api/create`, `/api/verify`, `/api/sync`) using `pg` |
| **Voice & Transliteration** | Web Speech API (`hi-IN`) + Deterministic Parser + Devanagari-to-Hinglish Transliterator |
| **QR, Image & Print** | `qrcode`, `html-to-image`, `@media print` (`58mm`/`80mm`), Web Bluetooth ESC/POS |
| **Testing** | Vitest |

---

## Project Structure

```text
MeraParcha/
├── api/                     # Vercel serverless endpoints (Neon Postgres)
│   ├── _db.ts               # Shared pg Pool connection helper
│   ├── create.ts            # Register/update shop
│   ├── verify.ts            # Restore shop + PIN lockout verification
│   └── sync.ts              # Sync shops, parchis, and saved_items
├── public/
│   └── logo.jpg             # App & PWA icon
├── sql/
│   └── schema.sql           # Neon PostgreSQL schema (shops, parchis, saved_items)
├── src/
│   ├── components/          # UI screens (Splash, Welcome, Onboarding, MicHome, Voice, Editor, Preview, History, Settings)
│   ├── db/dexie.ts          # IndexedDB schema & helpers
│   ├── i18n/translations.ts # Hindi & English UI strings
│   ├── types/index.ts       # TypeScript domain models
│   └── utils/               # voiceParser, transliterate, printer, sync, backup, demoSeed
├── neon.ts                  # Neon project/branch policy config
├── vercel.json              # SPA + /api/* routing config
├── MERA_PARCHA_PRD.md       # Product Requirements Document
├── meraparcha_design_system.md
├── user_stories.md
└── plan.md
```

---

## Local Development

### Prerequisites
- Node.js `v20+` (tested on `v22.18.0`)
- A Neon PostgreSQL database (optional for offline-only local testing; required for `/api/*` sync & restore)

### Setup
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (.env.local)
# DATABASE_URL=postgresql://<user>:<password>@<neon-pooler-host>/<db>?sslmode=require

# 3. Apply database schema to Neon (if using cloud sync)
# Run sql/schema.sql against your Neon branch

# 4. Start local dev server
npm run dev
```

### Scripts
```bash
npm test      # Run Vitest unit tests (voice parser, Hinglish transliteration, backup validation)
npm run build # Type-check (tsc -b) and build production PWA bundle
```

---

## Deployment (Vercel + Neon)

1. Import the GitHub repository into **Vercel**.
2. Add `DATABASE_URL` in **Vercel → Project Settings → Environment Variables**.
3. Deploy—`vercel.json` routes `/api/*` to the serverless functions and serves the offline-capable React PWA for all other routes.

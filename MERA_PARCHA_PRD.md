# Product Requirements Document (PRD)
# MeraParcha – Offline-First Voice Billing & Parchi App

**Version:** 1.0  
**Product:** MeraParcha (मेरा पर्चा)  
**Platform:** Mobile-first Progressive Web App (PWA)  
**Primary Market:** Local retail shops in India (Kirana, General Store, Clothing, Medical, Hardware)  
**Currency:** INR (₹) — whole rupees only (or clean integer totals)  
**Language:** Hindi-first (हिन्दी) with 1-tap English toggle  
**Development Approach:** MVP-first, phased implementation

---

## 1. Product Overview

**MeraParcha** is a lightweight, offline-first mobile app that helps local Indian shopkeepers create itemized customer bills (*parchis*) in seconds—especially by **speaking in Hindi** (`🎤 बोलकर पर्ची बनाएं`)—and share them instantly on WhatsApp or save them for daily records.

### Product Vision

Replace handwritten paper *parchis* and expensive counter POS machines with a 5-second, Hindi-first mobile billing companion that works reliably even without internet.

### Core Principles

1. **Voice-first & speed-first:** Speaking items must be faster than writing on paper.
2. **Hindi-first simplicity:** Everyday Hindi labels (`पर्चा बनाएं`, `कुल रकम`, `बाकी/नकद`); zero accounting jargon.
3. **Offline-first:** All bills save locally in `0 ms` to IndexedDB and sync to Neon Postgres in the background.
4. **Mobile-first ergonomics:** Designed for `360×800px` Android screens, `48px+` touch targets, and keyboard-safe sticky footers.
5. **No bloat:** Keep MeraParcha focused strictly on **quick billing (*parchi*)**—separate from MeraMunim's Udhaar Khata.

---

## 2. Target Users

- **Primary user:** Local kirana, general store, medical, hardware, or retail shopkeeper in Tier-2/3 India (e.g., UP) using an Android smartphone.
- **User characteristics:**
  - Busy at the counter with multiple customers waiting.
  - Comfortable with Hindi voice notes and WhatsApp, not complex Excel/ERP software.
  - Needs quick itemized bills (*parchis*) without setting up 500 SKUs/barcodes upfront.

---

## 3. V1 Functional Scope

### Module 1: Quick Parchi (Voice + Tap Billing)

Create an itemized bill in under 10 seconds:

- **Voice-to-Parcha (`🎤 बोलकर पर्ची बनाएं`):**
  - Uses `hi-IN` Web Speech API to parse spoken items, quantities, and prices (e.g., `"2 चीनी 90, 1 तेल 150, 1 साबुन 40"` → 3 line items + auto-summed total `₹280`).
- **Quick Manual Entry:**
  - Item name (with autocomplete from previously billed items so common items take 1 tap), Quantity (default `1`), Rate / Amount (whole ₹).
- **Hold & Resume Parchi:**
  - Put an in-progress bill on hold with 1 tap while attending another customer, and resume anytime.
- **Bill Summary & Status:**
  - Optional Customer Name / Phone.
  - Payment status: **Paid (`नकद` / `UPI`)** or **Unpaid (`उधार / बाकी`)**.

### Module 2: Print, Share & Receipt View

- **Clean Parchi Preview:**
  - Shop Name, Bill Number (e.g., `#104`), Date & Time, Itemized table (Item, Qty/Unit, Amount), Grand Total (`₹`).
- **1-Tap Print Parchi (`🖨️ प्रिंट करें`) — Primary Walk-In Action:**
  - **58mm / 80mm Thermal Print-Ready Layout (`@media print`):** Works with Android Print Service / RawBT for any budget Bluetooth/USB thermal printer.
  - **Direct BLE Thermal Printing (`Web Bluetooth` + `<canvas>` raster ESC/POS):** Prints crisp Hindi (`हिन्दी`) & English receipts directly from Android Chrome to BLE thermal printers.
- **1-Tap WhatsApp Text Parchi (For Regular/Udhaar Customers):**
  - Opens WhatsApp (`wa.me`) directly with a neatly formatted itemized text bill + optional shop UPI ID + subtle *"MeraParcha से बनाया गया"* footer.
- **PDF / Image Parchi Share (`navigator.share`):**
  - Share a clean receipt image/PDF via Android's native Share sheet.

### Module 3: Parchi History & Today's Summary

- **Today's Billing Card:** Total bills created today + Total billed amount (`₹`) + Paid vs. Unpaid split.
- **Search & Filter:** Search past parchis by Bill #, Customer Name, or Item; filter by Today / Yesterday / All Dates.
- **Edit & Delete:** Tap any parchi to view, edit items, or soft-delete (with confirmation).

### Module 4: Onboarding & Settings

- **No-Login Setup:** Shop Name, optional Owner Name, 4-digit PIN → generates unique **Shop Code** + 1-tap **"WhatsApp पर सेव करें"**.
- **Restore Existing Shop:** Enter Shop Code + 4-digit PIN on any new phone to pull all parchis from Neon.
- **Settings:** Language switch (**हिन्दी / English**), Shop Details, Shop Code share, UPI ID, Cloud Sync status, and JSON Backup & Restore.

---

## 4. Application Navigation

Minimal 3-tab bottom navigation:

1. **पर्चा बनाएं (New Parchi)** — Primary billing screen + Hold bills strip
2. **पुराने पर्चे (History)** — Today's summary + searchable bill history
3. **सेटिंग्स (Settings)** — Language, Shop Code, UPI ID, Cloud Sync, Backup & Restore

---

## 5. Technical Architecture

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript + Tailwind CSS |
| Local Database | IndexedDB via Dexie.js (0ms offline writes, `versionchange` safe) |
| Cloud Database | Neon (PostgreSQL) |
| Sync API | Serverless `/api/*` (`create`, `verify`, `sync`) |
| Voice Input | Web Speech API (`hi-IN` / `en-IN`) + deterministic parser |
| Offline Caching | `vite-plugin-pwa` (Workbox Service Worker) |

---

## 6. Database Schema (Local IndexedDB + Neon PostgreSQL)

1. **`shops`**
   - `id` (UUID), `shop_code` (unique), `pin_hash`, `shop_name`, `owner_name?`, `upi_id?`, `language` (`hi` | `en`), `failed_attempts`, `locked_until`, `created_at`, `updated_at`
2. **`parchis` (Bills)**
   - `id` (UUID), `shop_code`, `bill_number` (int), `bill_date` (`YYYY-MM-DD`), `customer_name?`, `customer_phone?`, `items` (JSON array: `{ name, qty, rate, total }`), `total_amount` (int ₹), `payment_status` (`paid_cash` | `paid_upi` | `unpaid`), `is_deleted` (boolean tombstone), `sync_status` (`pending` | `synced`), `created_at`, `updated_at`, `server_updated_at`
3. **`saved_items` (Quick Autocomplete)**
   - `id` (UUID), `shop_code`, `name`, `last_rate` (int ₹), `usage_count`, `updated_at`

---

## 7. Out of Scope for V1

- GST tax slabs, HSN codes, and GSTR-1/2/3B filing.
- Full warehouse/SKU inventory & barcode scanning.
- Multi-staff role permissions & payroll.
- Payment gateway integration (saved for V2/V3).

---

## 8. Development Phases

- **Phase 0:** Repo setup, Design System tokens, Neon schema & `/api` scaffold.
- **Phase 1:** App shell, Hindi/English i18n, Dexie DB, and Shop Onboarding / Restore.
- **Phase 2:** Quick Parchi builder (manual items, autocomplete, Hold & Resume) + Hindi Voice-to-Parcha parser.
- **Phase 3:** Parchi Receipt Preview, 1-tap 58mm/80mm Print (OS Print + BLE ESC/POS), WhatsApp Text Parchi, Image/PDF Share, and History/Search.
- **Phase 4:** Neon background sync, `15s` timeout + `versionchange` safety, JSON Backup & Restore.
- **Phase 5:** Unit tests (voice parser, bill totals, backup validation), mobile keyboard QA, and Vercel deployment.

---

## 9. Acceptance Criteria

1. Shopkeeper can speak 3–5 items in Hindi and generate a complete bill in under 10 seconds.
2. App works 100% offline, persists bills across restarts, and syncs to Neon when online.
3. Shopkeeper can hold an unfinished bill, serve another customer, and resume it.
4. Printing a 58mm/80mm *parchi* works in 1 tap (via Android Print / thermal bridge or BLE ESC/POS), and sharing on WhatsApp/Image/PDF works in 1 tap.
5. Bottom action buttons remain visible above the Android soft keyboard at all times.

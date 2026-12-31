# MeraParcha (मेरा पर्चा) — V1 User Stories

This document lists all V1 user stories for **MeraParcha**, an offline-first, Hindi-first voice billing & digital *parchi* PWA for local Indian retail shopkeepers.

---

## Epic 1: Welcome, Onboarding & Shop Recovery

- **US-1.1 — Splash & Value Intro**
  - *As a* first-time shopkeeper, *I want* to see a clear, simple introduction in Hindi or English explaining voice billing, 58mm/80mm printing, and offline reliability, *so that* I immediately understand how MeraParcha helps my shop.
- **US-1.2 — No-Login Shop Setup (30 Seconds)**
  - *As a* busy shopkeeper, *I want* to set up my shop using only Shop Name, optional Owner Name, and a 4-digit PIN (without email, phone OTP, or GSTIN), *so that* I can start billing immediately.
- **US-1.3 — Unique Shop Code & Backup**
  - *As a* shopkeeper, *I want* a unique Shop Code (`MP-XXXX`) generated after setup with 1-tap Copy and WhatsApp Save, *so that* I never lose access to my shop data.
- **US-1.4 — Restore Shop on a New Phone**
  - *As a* returning shopkeeper, *I want* to enter my Shop Code and 4-digit PIN on a new phone to restore all my past *parchis*, *so that* switching phones doesn't lose my billing history.
- **US-1.5 — PIN Lockout Protection**
  - *As a* shopkeeper, *I want* brute-force protection (`failed_attempts` and a visible `locked_until` cooldown timer) on Shop Restore, *so that* unauthorized users cannot guess my 4-digit PIN.

---

## Epic 2: Mic-First Home & Voice-to-Parcha

- **US-2.1 — Giant Mic-First Home Screen**
  - *As a* counter shopkeeper, *I want* a clean single-focus mic screen with an example prompt and a quiet manual-entry fallback, *so that* I can start a voice bill in 1 tap.
- **US-2.2 — Item-First, Unit-Aware Hindi Voice Billing**
  - *As a* shopkeeper, *I want* to speak items naturally in Hindi/Hinglish (e.g., *"चीनी 1 किलो 68, चायपत्ती 250 ग्राम 80, आधा किलो दाल 70, साबुन 40"*) and see them parsed live into structured rows with auto-summed `₹` totals, *so that* I can create a bill in under 10 seconds.
- **US-2.3 — Graceful Offline Mic Fallback**
  - *As a* shopkeeper working without internet, *I want* a clear non-blocking message if speech recognition requires connectivity, *so that* I can seamlessly switch to 1-tap autocomplete or manual entry without losing my bill.

---

## Epic 3: Quick Parchi Builder (Manual, Autocomplete & Hold)

- **US-3.1 — Live Paper Parchi Pad & Manual Entry**
  - *As a* shopkeeper, *I want* to add items manually with Item Name, Qty/Unit stepper, `₹` integer amount, and a visible `+` button, *so that* I can build or adjust any bill quickly.
- **US-3.2 — Inline Tap-to-Edit on Bill Rows**
  - *As a* shopkeeper, *I want* to tap any item row on the *parchi* to edit its quantity/unit or `₹` amount inline (instead of deleting and re-adding), *so that* I can fix misheard voice entries in 1 second.
- **US-3.3 — 1-Tap Saved Items Autocomplete**
  - *As a* shopkeeper, *I want* previously billed items (`saved_items`) to appear as 1-tap quick chips and autocomplete suggestions with their last unit and rate, *so that* common items take 1 tap.
- **US-3.4 — Hold & Resume Multiple Bills**
  - *As a* shopkeeper handling multiple waiting customers, *I want* to put an unfinished *parchi* on hold in 1 tap and resume it later from the Hold strip or History's Held tab, *so that* I never lose an in-progress bill.
- **US-3.5 — Payment Status & Optional Customer Info**
  - *As a* shopkeeper, *I want* to mark a bill as Paid (`नकद` / `UPI`) or Unpaid (`उधार / बाकी`) and optionally attach Customer Name/Phone, *so that* my daily cash and udhaar split stays accurate.
- **US-3.6 — Keyboard-Safe Sticky Total Footer**
  - *As a* shopkeeper typing on an Android phone, *I want* the Grand Total (`₹`) and primary action button to stay visible above the soft keyboard, *so that* I can always see the total and finish the bill.

---

## Epic 4: Parchi Preview, Thermal Printing & Sharing

- **US-4.1 — Torn-Paper Parchi Preview**
  - *As a* shopkeeper, *I want* a clean, familiar paper-style receipt preview showing Shop Name, Bill `#`, Date/Time, itemized table, Grand Total (`₹`), payment badge, and optional UPI ID, *so that* I can verify the bill before printing or sharing.
- **US-4.2 — 1-Tap 58mm / 80mm Thermal Printing**
  - *As a* shopkeeper serving walk-in customers, *I want* to print a `58mm` or `80mm` physical *parchi* in 1 tap (via direct BLE ESC/POS with `<canvas>` Hindi rasterization, or Android Print Service / RawBT fallback), *so that* every walk-in customer gets a paper bill in seconds.
- **US-4.3 — 1-Tap WhatsApp & PDF/Image Share**
  - *As a* shopkeeper serving regular or udhaar customers, *I want* to share the itemized *parchi* + UPI ID on WhatsApp in 1 tap (`wa.me`) or export it as an Image/PDF via Android's native Share sheet, *so that* customers can also receive digital bills.

---

## Epic 5: History, Daily Summary & Udhaar Settlement

- **US-5.1 — Today's Billing Summary Card**
  - *As a* shopkeeper, *I want* to see today's total bills count, total `₹` billed, and Paid (`नकद / UPI`) vs. Unpaid (`बाकी / उधार`) split at a glance, *so that* I know my daily sales immediately.
- **US-5.2 — Search, Filter & Held Bills Tab**
  - *As a* shopkeeper, *I want* to switch between Saved Bills and Held Bills, search by Bill `#`, Customer Name, or Item, and filter by `आज` (Today), `कल` (Yesterday), or `सभी` (All), *so that* I can find any *parchi* in seconds.
- **US-5.3 — 1-Tap "Mark Paid" (`बाकी मिला`) on Unpaid Bills**
  - *As a* shopkeeper, *I want* a 1-tap button on unpaid (`उधार / बाकी`) bill cards in History to mark them Paid (`नकद` or `UPI`), *so that* I can settle returning customers' dues without opening the full editor.
- **US-5.4 — Edit & Soft-Delete Bills**
  - *As a* shopkeeper, *I want* to edit a past *parchi* or soft-delete it (`is_deleted` tombstone) with a confirmation dialog, *so that* mistakes are easy to fix safely.

---

## Epic 6: Settings, Offline Sync & Backup

- **US-6.1 — 1-Tap Hindi / English Language Toggle**
  - *As a* shopkeeper, *I want* to switch the entire app between **हिन्दी** and **English** in 1 tap, *so that* anyone at my counter can use it comfortably.
- **US-6.2 — 100% Offline Billing & Neon Background Sync**
  - *As a* shopkeeper in a low-network area, *I want* all bills to save locally in `0 ms` to IndexedDB and sync automatically to Neon PostgreSQL when online (with a visible sync status and manual **सिंक करें** button), *so that* I never lose a bill.
- **US-6.3 — Printer Preferences (58mm / 80mm & BLE Pairing)**
  - *As a* shopkeeper, *I want* to select my thermal paper width (`58mm` or `80mm`) and pair my Bluetooth printer in Settings, *so that* every print matches my hardware.
- **US-6.4 — Shop Profile, UPI ID & Change 4-Digit PIN**
  - *As a* shopkeeper, *I want* to update my Shop Name, Owner Name, UPI ID, and 4-digit PIN from Settings, *so that* my receipts and recovery credentials stay up to date.
- **US-6.5 — JSON Backup & Restore**
  - *As a* shopkeeper, *I want* to export and restore a full JSON backup of my shop's *parchis* and saved items, *so that* I always have an extra local safety copy.

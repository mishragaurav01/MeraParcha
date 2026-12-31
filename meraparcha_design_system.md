---
name: "MeraParcha — Counter Parchi Design System"
description: "Warm ivory paper-parchi utility paired with deep teal trust, tactile 14px cards, 48px+ touch targets, and crisp Devanagari typography for Indian shopkeepers."
---

## Overview

MeraParcha (मेरा पर्चा) is an offline-first, Hindi-first voice billing and digital *parchi* PWA built for busy local shopkeepers in Tier-2 and Tier-3 Indian cities. The design language marries the immediate familiarity of a warm ivory paper *parchi* with the speed and clarity of modern UPI/WhatsApp apps. Every surface is high-contrast for bright, sunlit or fluorescent-lit shop counters, with generous `48px+` touch targets, whole-integer `₹` amounts, and zero accounting jargon.

## Colors

The palette pairs **Warm Ivory** (`#FCF9F2`) paper-inspired surfaces with **Deep Teal** (`#005C55` / `#0F766E`) for primary actions and **Marigold Ochre** (`#904D00` / `#D97706`) for secondary highlights. Semantic status colors are reserved strictly for meaning: **Trust Green** for Paid (नकद / UPI), Synced, and WhatsApp sharing; **Amber Ochre** for Unpaid (उधार / बाकी) and Offline pending states; **Terracotta Vermilion** for active voice listening; and **Crimson** for destructive delete actions.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  voice: "#C2410C"
  on-voice: "#FFFFFF"
  voice-container: "#FFEDD5"
  on-voice-container: "#7C2D12"
  light:
    primary: "#005C55"
    on-primary: "#FFFFFF"
    primary-container: "#0F766E"
    on-primary-container: "#A3FAEF"
    secondary: "#904D00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FE932C"
    on-secondary-container: "#663500"
    tertiary: "#7F4025"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#9C573A"
    on-tertiary-container: "#FFE5DB"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FCF9F2"
    on-background: "#1C1C18"
    surface: "#FCF9F2"
    surface-dim: "#DCDAD3"
    surface-bright: "#FCF9F2"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F6F3EC"
    surface-container: "#F0EEE7"
    surface-container-high: "#EBE8E1"
    surface-container-highest: "#E5E2DB"
    on-surface: "#1C1C18"
    surface-variant: "#D9E5E2"
    on-surface-variant: "#3E4947"
    outline: "#6E7977"
    outline-variant: "#BDC9C6"
    inverse-surface: "#31312C"
    inverse-on-surface: "#F3F0EA"
    inverse-primary: "#80D5CB"
  dark:
    primary: "#80D5CB"
    on-primary: "#003733"
    primary-container: "#0F766E"
    on-primary-container: "#A3FAEF"
    secondary: "#FFB77D"
    on-secondary: "#4D2600"
    secondary-container: "#D97707"
    on-secondary-container: "#3C1C00"
    tertiary: "#FFB598"
    on-tertiary: "#552007"
    tertiary-container: "#9C573A"
    on-tertiary-container: "#FFE5DB"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131410"
    on-background: "#E5E2DB"
    surface: "#131410"
    surface-dim: "#131410"
    surface-bright: "#3A3935"
    surface-container-lowest: "#0E0E0B"
    surface-container-low: "#1C1C18"
    surface-container: "#20201C"
    surface-container-high: "#2A2A26"
    surface-container-highest: "#353530"
    on-surface: "#E5E2DB"
    surface-variant: "#3E4947"
    on-surface-variant: "#BDC9C6"
    outline: "#889391"
    outline-variant: "#3E4947"
    inverse-surface: "#E5E2DB"
    inverse-on-surface: "#31312C"
    inverse-primary: "#006A63"
```

## Typography

**Noto Sans Devanagari** serves as the primary typeface for both Hindi headlines and body copy, paired with **Inter** for crisp Latin numerals and **JetBrains Mono** for bill numbers (`#104`), Shop Codes (`MP-4829`), and timestamps. Line-heights are deliberately generous (`1.35–1.55`) so Devanagari upper *matras* (इ, ई, ऐ, अं) and lower *matras* (उ, ऊ, ऋ) never clip in compact cards or `48px` buttons. All currency amounts (`₹`) use `tabular-nums` and integer-only formatting.

```yaml
typography:
  display-lg:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.25px
  display-lg-mobile:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.2px
  headline-lg:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  label-md:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
```

## Layout & Spacing

Designed mobile-first for `360×800px` Android screens in portrait orientation with a `16px` page margin and `12px` card spacing. Every interactive button, toggle, pill, and list row maintains a minimum `48px` (`min-h-[48px]`) touch target. The primary billing screen reserves a sticky, keyboard-safe action footer (`₹` Grand Total + Save/Share CTA) docked directly above the soft keyboard or 3-tab bottom navigation bar.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`surface` `#FCF9F2` -> `surface-container-lowest` `#FFFFFF` for elevated *parchi* cards -> `surface-container-low` `#F6F3EC` for grouped rows) paired with crisp `1px` `outline-variant` (`#BDC9C6`) borders so cards remain legible under harsh outdoor sunlight. Primary tactile buttons and the sticky total footer use a subtle bottom-lip shadow (`shadow-sm`) rather than heavy diffused drop shadows.

## Shapes

Tactile `14px` (`md`) cards and inputs give the app a friendly, sturdy counter-tool feel, while status badges, payment pills, and the hero voice mic button use `full` (`9999px`) pill geometry for instant tap recognition.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 14px
  lg: 18px
  full: 9999px
```

## Motion & Micro-interaction

Motion is brisk and functional so shopkeepers never wait on transitions between customers. Button presses and pill toggles respond in `100ms`; bottom sheets and *parchi* previews enter in `220ms` with a decelerating curve; the active voice listening ring pulses gently only while the microphone is actively recording.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, direct, everyday spoken Hindi (e.g., *"बोलकर पर्ची बनाएं"*, *"कुल रकम"*, *"पर्चा सेव और शेयर करें"*). Zero accounting jargon (never use *इन्वॉइस*, *लेजर*, or *डेबिट/क्रेडिट*).
- **Currency & numbers:** Whole INR (`₹`) integers only (`₹280`, never `₹280.00`).
- **Action labels:** Concrete verb phrases naming the outcome (*"WhatsApp पर भेजें"*, *"नया पर्चा बनाएं"*, *"होल्ड करें"*).
- **Empty & offline states:** Reassuring, action-oriented Hindi copy explaining that bills work 100% offline and sync automatically when internet returns.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

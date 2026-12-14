---
name: "TripMate AI"
description: "Light, warm, nature-inspired TravelTech design system for Vietnamese travelers combining editorial clarity with modern SaaS precision."
---

## Overview

TripMate AI is an AI-powered travel planning and group trip management platform built for Vietnamese travelers—from solo explorers and students to couples, families, and friend groups. The visual language blends the warmth and photography-first editorial feel of modern travel platforms with the clarity and structured utility of a contemporary SaaS workspace.

The interface prioritizes generous whitespace, crisp typographic hierarchy, and WCAG AA contrast on a light, warm off-white canvas (`#F7F9F8`). Deep Teal (`#087F73`) anchors primary actions and brand trust, Mint Green (`#E5F5EF`) softens secondary containers and active states, and Warm Orange (`#F59E0B`) highlights AI insights and key moments without visual noise.

## Colors

The palette preserves TripMate AI's exact brand tokens in a light-mode-first system, pairing Deep Teal with warm neutral surfaces and accessible foreground colors.

- **Deep Teal (`primary`):** `#087F73` (hover `#06665D`). Anchors primary CTAs, active navigation states, and key brand moments. Pairs with `#FFFFFF` (`on-primary`) for >= 4.5:1 contrast.
- **Mint Green (`secondary`):** `#E5F5EF`. Soft, nature-inspired surface for secondary buttons, active sidebar pills, and subtle highlight cards. Pairs with `#142D29` (`on-secondary`).
- **Warm Orange (`accent`):** `#F59E0B`. Reserved for AI badges, star ratings, and high-priority callouts. Pairs with `#142D29` (`on-accent`) on filled badges, or `#855300` (`accent-text`) for text on light backgrounds.
- **Surfaces & Neutrals:** Main background `#F7F9F8` (`background`), elevated cards `#FFFFFF` (`surface`), primary text `#142D29` (`on-surface`), secondary text `#64748B` (`on-surface-muted`), and hairline borders `#E2E8F0` (`border`).
- **Semantic States:** Success `#16A34A` (with `#F0FDF4` container), Warning `#F59E0B` (with `#FFFBEB` container), and Error `#DC2626` (with `#FEF2F2` container).

```yaml
colors:
  primary: "#087F73"
  on-primary: "#FFFFFF"
  primary-hover: "#06665D"
  primary-container: "#E5F5EF"
  on-primary-container: "#142D29"
  secondary: "#E5F5EF"
  on-secondary: "#142D29"
  accent: "#F59E0B"
  on-accent: "#142D29"
  accent-container: "#FFEEDE"
  on-accent-container: "#472A00"
  accent-text: "#855300"
  background: "#F7F9F8"
  on-background: "#142D29"
  surface: "#FFFFFF"
  on-surface: "#142D29"
  surface-subtle: "#F2FFFB"
  on-surface-muted: "#64748B"
  border: "#E2E8F0"
  border-strong: "#BDC9C6"
  success: "#16A34A"
  on-success: "#272727"
  success-container: "#DCFCE7"
  on-success-container: "#05201C"
  warning: "#F59E0B"
  on-warning: "#142D29"
  warning-container: "#FEF3C7"
  on-warning-container: "#472A00"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#410002"
```

## Typography

**Plus Jakarta Sans** serves as the unified variable typeface for both `headline` and `body` roles, delivering crisp Vietnamese diacritics, generous x-height, and clean geometric proportions across editorial landing headers and dense trip-planning tables. **Red Hat Mono** handles `mono` figures such as VND budgets, trip codes, and tabular metrics.

Every display and headline level above `32px` includes a `-mobile` counterpart for `390px` viewports.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 52px
    fontWeight: 800
    lineHeight: 60px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop (`1440px`) and laptop (`1280px`) layouts use a **12-column Fixed-Max-Width Grid** (`max-w-[1280px]` centered for marketing/discovery pages, or a fixed `260px` sidebar + fluid main workspace for authenticated app screens). Tablet (`768px`) collapses 3- and 4-column card grids to 2 columns and converts the sidebar into a slide-over drawer. Mobile (`390px`) stacks to 1 column with `16px` page gutters and a compact top bar.

All spacing strictly follows an `8px` base grid (with a `4px` half-step for micro-alignments).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast and crisp 1px hairline borders (`#E2E8F0`)** rather than heavy drop shadows. Elevated cards (`#FFFFFF`) sit cleanly on `#F7F9F8` backgrounds with subtle ambient shadows (`0 2px 8px rgba(20, 45, 41, 0.04)`) only on interactive cards, floating search bars, and dropdown menus. Excessive gradients and heavy glassmorphism are avoided.

## Shapes

Rounded corners soften the interface to feel approachable and editorial. Cards use `16px` (`lg`) to `20px` (`xl`) radius, interactive inputs and buttons use `12px` (`md`), and status pills/avatars use `9999px` (`full`). Nested elements step their radius down proportionally (`inner ≈ outer − padding`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, natural, and understated. Button hovers and tab switches respond in `120ms`, while drawers and modals decelerate smoothly over `240ms`. Only `transform`, `opacity`, and color properties animate; layout-shifting transitions are prohibited.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All user-facing copy is written in **natural, friendly, trustworthy Vietnamese**.

- **Tone of voice:** Warm, clear, and practical—like a well-traveled Vietnamese friend who organizes everything effortlessly. Avoid stiff machine-translated phrasing or hype buzzwords.
- **Capitalisation:** Sentence case for headings, buttons, navigation items, and form labels (e.g., `Lên kế hoạch ngay`, `Khám phá địa điểm`).
- **Action labels:** Use clear verb phrases (`Tạo chuyến đi mới`, `Lưu vào lịch trình`, `Tìm phòng trên Booking.com`).
- **Numbers & currency:** Format Vietnamese Dong with dot separators and `₫` or `VNĐ` (e.g., `4.500.000₫`), dates as `DD/MM/YYYY`, and apply `tabular-nums` to all budgets and metrics.
- **Transparency & Trust:** Clearly label AI-generated suggestions, estimated costs, and external booking redirects (Booking.com, Agoda, Traveloka) so travelers always know what is verified and where booking occurs.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Do's and Don'ts

- **Do** use realistic Vietnamese destinations, authentic local dishes, and plausible VND budgets.
- **Do** maintain WCAG AA contrast (`>= 4.5:1`) on all text, buttons, and badges over imagery (use dark scrims over hero photos).
- **Don't** use generic Tailwind colors (`bg-teal-600`, `text-gray-500`) or arbitrary hexes—use only the tokens defined in `tailwind.config.js`.
- **Don't** use excessive gradients, neon glows, or `backdrop-blur` glassmorphism.
- **Don't** fabricate real-time hotel room availability, live prices, or fake booking confirmations; always clearly note external booking redirects.

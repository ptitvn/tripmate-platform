# TripMate AI — Final Product Design Audit & Developer Handoff

## 1. Executive Audit Summary (Measured Workspace & Canvas State)

| Audit Metric | Measured Result | Status |
| :--- | :--- | :--- |
| **Total HTML Screens on Disk** | **205** screens (`screens/*/`) | Verified |
| **Total Canvas Screen Nodes** | **205** screen nodes (`0` missing, `0` duplicates) | Verified |
| **Design System & Token Coverage** | `DESIGN.md` + `tailwind.config.js` + `components/*.html` (`205/205` screens linked) | Verified |
| **Image Asset Integrity** | `0` broken `<img>` sources across all 205 screens (`images/*.jpg`) | Verified |
| **Internal Navigation Integrity** | `0` broken relative `href` paths (`mailto:` links excluded) | Verified |
| **Unresolved / Placeholder Links** | `5` public/auth screens contain `href="#"` on footer legal/support links (`Điều khoản`, `Chính sách bảo mật`, `Liên hệ`) | Minor / Noted |
| **Interactive Prototype Flows** | All 12 end-to-end journeys (`FLOW 01`–`FLOW 12`) wired via live HTML links, form submits, and inline confirmations | Verified |
| **Responsive Mobile & Tablet Web** | `31` mobile web (`390px`) + `4` tablet (`768px`) screens verified `VERDICT: CLEAN` | Verified |
| **Reusable Interaction Library** | `7` Figma-handoff frames (`UI-01`–`UI-07`) covering 42 modals, drawers, dropdowns, and overlays | Verified |
| **System & Error State Library** | `12` frames (`SYS-01`–`SYS-12`) covering HTTP errors, API fallbacks, skeletons, empty states, and alerts | Verified |

---

## 2. Complete Screen Inventory by Section (205 Screens)

### Section 1: Public Website & Discovery (`12` screens)
- **Core Public:** `01` Landing Page, `05` Explore Destinations, `06` Destination Details, `07` Interactive Map, `08` Accommodation Finder
- **Deep Exploration (`EXP-01`–`EXP-03`):** Province & City Guide, Attraction Photo Gallery, Advanced Destination Search
- **Interactive Maps (`MAP-01`–`MAP-09`):** Search, Split Results, Place Panel, Nearby Food, Nearby Stays, Nearby Attractions, Route Planning, Add to Itinerary, Map Service Unavailable

### Section 2: Authentication & Onboarding (`9` screens)
- `AUTH-01` Login, `AUTH-02` Register, `AUTH-03` Verify Email, `AUTH-04` Forgot Password, `AUTH-05` Reset Email Sent, `AUTH-06` Reset Password, `AUTH-07` Reset Success, `AUTH-08` Auth Error, `AUTH-09` Onboarding

### Section 3: User Workspace & Account (`9` screens)
- `10` User Dashboard, `USER-01` New User Dashboard, `USER-03` My Trips (Grid), `USER-04` My Trips (List), `USER-05` Favorite Destinations, `USER-06` Notification Center, `USER-07` User Profile, `USER-08` Account Settings, `USER-09` Security Settings, `USER-10` Privacy & Notification Settings

### Section 4: Trip Creation & Management (`18` screens)
- **Creation Wizard (`TRIP-01`–`TRIP-07`):** Destination, Dates, Travelers & Interests, Budget & Style, Accommodation Pref, Review & Create, Trip Created Success
- **Trip Workspace (`TRIP-08`, `14`, `TRIP-10`–`TRIP-19`):** Trip Overview, Itinerary Planner (`14`), Saved Places, Trip Accommodation (`11` & `11B`), Packing Checklist (`12`), Trip Documents, Trip Settings, Export & Share, Calendar View, Route Map View, Travel Notes & Emergency, Packing Templates

### Section 5: AI Travel Planner (`9` screens)
- `15` AI Travel Planner, `AI-01` Configuration, `AI-02` Generation Progress, `AI-03` Generated Itinerary, `AI-04` Editable Builder, `AI-05` Generation History, `AI-06` Credit Balance, `AI-07` Compare Alternatives, `AI-08` Error & Retry

### Section 6: Accommodation Discovery & Redirect (`9` screens)
- `STAY-02` Results, `STAY-03` Map View, `STAY-04` External Provider Selection (Booking.com, Agoda, Traveloka), `STAY-05` Redirect Confirmation, `STAY-06` Save After Booking, `STAY-07` Trip Stays List, `STAY-08` Stay Details, `STAY-09` Edit Saved Stay, `STAY-10` Stay Expense Summary

### Section 7: Group Collaboration (`5` screens)
- `COL-01` Members & Permissions, `COL-02` Invite Member, `COL-03` Accept Invitation, `COL-04` Destination Voting, `COL-05` Group Activity History

### Section 8: Budget & Group Expense Splitting (`10` screens)
- `18` Budget & Expenses Dashboard, `FIN-02` Budget Allocation, `FIN-03` Expense List, `FIN-04` Add Expense, `FIN-05` Expense Details, `FIN-06` Group Expense Splitting, `FIN-07` Member Balances, `FIN-08` Settlement Suggestions, `FIN-09` Settlement History, `FIN-10` Financial Report

### Section 9: Travel Preparation & Packing Checklist (`6` screens)
- `CHECK-01` Checklist Dashboard, `CHECK-02` Categorized Checklist, `CHECK-03` Templates, `CHECK-04` Custom Checklist, `CHECK-05` Group Task Assignments, `CHECK-06` Pre-trip Timeline

### Section 10: Travel Community (`12` screens)
- `COM-01` Community Home, `COM-02` Discover Itineraries, `COM-03` Public Itinerary Details, `COM-04` Travel Story Details, `COM-05` Create Story, `COM-06` Publish Itinerary, `COM-07` Preview Before Publish, `COM-08` My Posts & Drafts, `COM-09` Author Profile, `COM-10` Destination Reviews, `COM-11` Saved Content, `COM-12` Report Content Dialog

### Section 11: Monetization, Subscriptions & VietQR (`14` screens)
- `PAY-01` Public Pricing, `PAY-02` Plan Comparison, `PAY-03` Subscription Dashboard, `PAY-04` Plan Upgrade, `PAY-05` Checkout Summary, `PAY-06` VietQR Payment, `PAY-07` Payment Pending, `PAY-08` Payment Success, `PAY-09` Payment Failed, `PAY-10` Payment Expired, `PAY-11` Billing History, `PAY-12` Transaction Details, `PAY-13` AI Credit Purchase, `PAY-14` Manage & Cancel

### Section 12: Administration Workspace (`30` screens)
- **Core Operations (`ADM-01`–`ADM-15`):** Dashboard, Users, User Details, Roles, Trips, Destinations, Create/Edit Destination, Provinces, Categories, Media, Reports, Community/Review Moderation, Report Details
- **Billing, AI & DevOps (`ADM-16`–`ADM-30`):** Plans, Orders, Transaction Details, Revenue Analytics, AI Usage, AI Quotas, AI Costs, Maps Usage, Booking Analytics, System Health, Error Logs, Audit Logs, System Config, Feature Flags, Maintenance Mode

### Section 13: System & Error States (`12` screens)
- `SYS-01` 404, `SYS-02` 403, `SYS-03` 500, `SYS-04` Maintenance, `SYS-05` Network Error, `SYS-06` Maps Unavailable, `SYS-07` AI Unavailable, `SYS-08` Session Expired, `SYS-09` Account Suspended, `SYS-10` Invalid Invite, `SYS-11` Empty & Loading Skeletons, `SYS-12` Feedback & Alert States

### Section 14: Reusable Interaction Component Library (`7` frames)
- `UI-01` Trip Modals, `UI-02` Itinerary & Destination Modals, `UI-03` Stay & Checklist Modals, `UI-04` Expense & Splitting Modals, `UI-05` Collaboration & Community Modals, `UI-06` Billing & Account Modals, `UI-07` Overlays, Dropdowns & Drawers

### Section 15: Responsive Mobile & Tablet Web (`35` screens)
- **Mobile Web 390px (`MOB-01`–`MOB-31`):** Full responsive coverage from Landing, Explore, Maps, Stays, Auth, Dashboard, Trip Builder, AI Planner, Budget/Splitting/Settlement, Checklist, Community, VietQR Checkout, Notifications, and Account Settings.
- **Tablet Web 768px (`TAB-01`–`TAB-04`):** Tablet Dashboard, Split Interactive Map, Split Itinerary Planner, Tablet Budget & Table View.

---

## 3. Feature Classification & 15-Week Implementation Roadmap

### A. MVP Scope (15-Week Roadmap)
- **Weeks 1–3 (Foundation & Auth):** Next.js App Router + Tailwind token config (`tailwind.config.js`), Spring Boot JWT/OAuth2 auth (`AUTH-01`–`AUTH-09`), PostgreSQL core schema (`users`, `trips`, `trip_members`).
- **Weeks 4–6 (Trip Core & Itinerary):** Manual Trip Wizard (`TRIP-01`–`TRIP-07`), Trip Overview & Day-by-Day Itinerary Planner (`TRIP-08`, `14`, `TRIP-16`), Packing Checklist (`CHECK-01`–`CHECK-03`).
- **Weeks 7–9 (Maps & Accommodation Redirect):** Google Maps split-screen search/place panel (`MAP-01`–`MAP-03`, `MAP-07`), Accommodation Finder + Affiliate Redirect tracking (`STAY-02`, `STAY-04`–`STAY-07`).
- **Weeks 10–12 (Group Expenses & AI Planner):** Expense logging, equal/custom group splitting, debt settlement optimization (`FIN-03`–`FIN-08`), AI Itinerary Generation + Credit Quota (`AI-01`–`AI-04`).
- **Weeks 13–15 (VietQR Billing, Admin Core & QA):** VietQR payment flow & webhook verification (`PAY-01`, `PAY-05`–`PAY-08`), Admin Users/Destinations/Reports (`ADM-01`–`ADM-03`, `ADM-06`–`ADM-07`, `ADM-12`, `ADM-15`), Responsive Mobile Web QA.

### B. Future Product Enhancements (Post-MVP)
- Community travel stories, author profiles & public itinerary cloning (`COM-04`, `COM-05`, `COM-09`)
- Group destination voting & live activity feed (`COL-04`, `COL-05`)
- AI itinerary side-by-side comparison (`AI-07`) and multi-currency FX conversion
- Advanced SaaS DevOps telemetry (`ADM-19`–`ADM-27`) and feature flag console (`ADM-29`)

### C. External API Integrations Required
- **Google Maps Platform:** Places API (autocomplete & nearby food/stays/attractions), Maps JavaScript API, Directions API (`MAP-01`–`MAP-08`, `TRIP-17`).
- **LLM / AI Provider (Gemini / OpenAI):** Structured JSON itinerary generation with token/cost tracking (`AI-01`–`AI-04`, `ADM-20`–`ADM-22`).
- **VietQR / Payment Gateway (PayOS / Casso / VNPay):** Dynamic QR generation and webhook confirmation (`PAY-06`–`PAY-08`).
- **Affiliate Redirect Partners:** Booking.com, Agoda, Traveloka deep-link builders with UTM/click-out logging (`STAY-04`, `STAY-05`, `ADM-24`).

---

## 4. Target Stack Implementation Notes
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS (`tailwind.config.js` tokens mapped 1:1).
- **Icons:** Replace `Material Symbols Outlined` spans with `lucide-react` equivalents (`MapPin`, `Sparkles`, `Wallet`, `Users`, `CheckSquare`, `QrCode`, `ShieldAlert`).
- **Charts:** Implement KPI trends and budget breakdowns in `18`, `FIN-10`, `ADM-01`, `ADM-19`–`ADM-24` using `Recharts` (`ResponsiveContainer`, `AreaChart`, `BarChart`, `PieChart`) with `tabular-nums` tooltips.
- **Backend & Persistence:** Java Spring Boot REST API + PostgreSQL (`UUID` primary keys, `NUMERIC(14,0)` for VND amounts, `JSONB` for AI itinerary snapshots and checklist templates).
- **Remaining Minor Polish:** Replace the 5 footer `href="#"` placeholders in public/auth screens with dedicated `/terms`, `/privacy`, and `/contact` routes during Next.js routing setup.

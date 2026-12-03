# BuildSmart Kenya · Platform Blindspots & Architectural Brand Lockdown

Address key operational and compliance blindspots on the platform while cementing BuildSmart Kenya's brand identity. This initiative removes theme switching in favor of a permanent deep architectural navy and gold aesthetic, integrates KRA eTIMS-compliant fiscal verification QR seals on quotes and PDFs, introduces an NCA/JBC-aligned Contractor Milestone Escrow & Retention agreement, and enables offline PWA capabilities for remote Kenyan building sites.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following decisions were confirmed for this implementation:

- **Confirmed Decision 1: Theme Elimination & Visual Lockdown**: The light/dark mode switch will be permanently decommissioned. The entire application interface will be locked into the signature high-contrast deep architectural navy (`#07101D`, `#0B192C`) and metallic gold (`#D4AF37`, `#F3E5AB`) palette.
- **Confirmed Decision 2: KRA eTIMS Fiscal QR Verification**: Every generated quote and branded PDF schedule will display an official KRA eTIMS Control Unit verification box with fiscal device control numbers and a scan-ready QR code linking to tax invoice validation.
- **Confirmed Decision 3: Contractor Milestone Escrow & Retention**: A formal 5-stage milestone payment schedule (Mobilization, Substructure, Superstructure, Practical Completion, and 5% Defects Liability Retention held for 90 days) will be provided with an interactive contract modal that can be attached to any quote.
- **Confirmed Decision 4: Offline PWA & Field Connectivity**: BuildSmart Kenya will be configured as an installable Progressive Web App with service worker caching for offline access to material schedules, rate sheets, and quotes on rural building sites with intermittent cellular data.

---

## 1. Overview & Core Concept

### What It Does
1. **Unified Brand Posture**: Eliminates theme ambiguity and contrast glitches by locking the site permanently into a disciplined, high-end architectural identity inspired by blueprint drafts, dark steel structures, and warm brass accents.
2. **KRA eTIMS Fiscal Compliance**: Adds a verifiable eTIMS tax invoice badge and QR code on all customer quotes and PDFs, providing corporate and diaspora home builders with legal proof of VAT/withholding compliance.
3. **Milestone Escrow Protection**: Protects both clients and local artisans against payment defaults or abandoned works through a standardized National Construction Authority (NCA) / Joint Building Council (JBC) aligned milestone escrow agreement.
4. **Offline Site Resilience**: Equips engineers, fundis, and quantity surveyors to open BuildSmart Kenya directly on their mobile home screen in remote plots (e.g. Kajiado, Kilifi, Naivasha) even when 4G connectivity drops.

### Target Audience & Persona
- **Diaspora & Domestic Home Builders**: Seeking verifiable fiscal documents and guaranteed contractor delivery before disbursing funds.
- **Kenyan Contractors & Sub-Trades**: Requiring clear mobilization stages and prompt escrow payouts upon certified stage completion.
- **Site Supervisors & Quantity Surveyors**: Needing reliable on-site access to material specs, quantities, and calculator presets without cellular data buffering.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Clean Top Navigation (Theme Toggle Removal)**:
   - The sun/moon toggle button is removed from `Header.tsx`.
   - The top navigation strictly adheres to the 3-Zone Top Bar Contract: Brand Wordmark (Zone 1) → Single-line Navigation Links (Zone 2) → Currency Selector & Primary Action (Zone 3), plus a subtle PWA "Install App" button for mobile/desktop browsers.

2. **KRA eTIMS Fiscal Seal on Quote Preview & PDF**:
   - In both `QuoteLogoStudio` and `FullHouseWizard`, the document review tab renders a standardized "KRA eTIMS Fiscal Control Unit" box.
   - Displays Trader PIN (`P051XXXXXXZ`), CU Serial Number (`KRA-CU-BSK-01994`), Fiscal Date/Time, VAT Breakdown (Taxable vs 16% VAT), and a scannable verification QR seal.
   - The generated PDF downloads render the matching high-resolution vector QR seal at the footer of the schedule.

3. **Contractor Milestone Escrow & Retention Agreement**:
   - A new action on quotes: *"Milestone Escrow Terms"*.
   - Opens an interactive modal breaking down the project grand total into:
     - Stage 1: Site Mobilization & Setting Out (20%)
     - Stage 2: Foundation & Substructure Ring Beam (30%)
     - Stage 3: Superstructure Walling & Roofing (30%)
     - Stage 4: Practical Completion & Handover (15%)
     - Stage 5: Defects Liability Escrow Retention (5% held for 90 days)
   - Both parties can toggle agreement terms, view digital sign-off clauses, and export the formal escrow annexure.

4. **PWA Installation & Offline Indicator**:
   - A quiet install button in the header (`Install App` on Chrome/Edge/Android; step-by-step modal on iOS Safari).
   - If cellular connection drops while on a remote building plot, a non-intrusive bottom toast appears: *"Offline Mode — Cached material rates & specs active"*.

### Visual Identity & Theme
- **Dominant Canvas (60%)**: Deep Architectural Obsidian & Steel Navy (`#07101D`, `#0B192C`).
- **Structural Surfaces (30%)**: Card containers in `#0D1E36` with hairline metallic borders (`border-white/10` and `border-[#D4AF37]/30`).
- **Accents (10%)**: Kenyan Construction Ochre (`#B8470F`) for primary booking buttons, and Warm Gold (`#D4AF37`, `#F3E5AB`) for certification stamps, badges, and trust markers.
- **Typography**: `Plus Jakarta Sans` for clean, professional geometric headers; `font-mono tabular-nums` for all price figures, currency amounts, and eTIMS control unit numbers.

---

## 3. Key Product Decisions & Trade-Offs

- **Permanent Dark Architectural Theme vs. Dual Theme Switcher**:
  - *Chosen Approach*: Permanently remove `ThemeToggle.tsx` and lock `document.documentElement.classList.add('dark')`.
  - *Why*: The platform's construction site visual assets, crane photography, gold emblems, and quote watermarks were engineered specifically for dark architectural elegance. Maintaining an under-utilized light mode creates contrast bugs and visual clutter.
- **Standard JBC 5-Stage Escrow Schedule vs. Custom Milestones**:
  - *Chosen Approach*: Implement the recognized Kenyan Joint Building Council (JBC) standard percentages (20/30/30/15/5%) with customizable dates and amounts.
  - *Why*: Standard percentages eliminate friction between clients and contractors by referencing established industry norms.
- **Vite PWA Service Worker with Stale-While-Revalidate**:
  - *Chosen Approach*: Standard Web App Manifest + lightweight Service Worker caching HTML, CSS, JavaScript, and rate calculations in browser Cache Storage.
  - *Why*: Provides near-instant loading and 100% offline availability of calculators on remote job sites without draining user mobile data.

---

## 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│                        BuildSmart Kenya Web App                        │
│                                                                        │
│  ┌────────────────────┐   ┌───────────────────┐   ┌─────────────────┐  │
│  │     Header.tsx     │   │ QuoteLogoStudio   │   │ FullHouseWizard │  │
│  │ (No Theme Toggle,  │   │  & StoredQuotes   │   │  (House Specs)  │  │
│  │   + PWA Install)   │   └─────────┬─────────┘   └────────┬────────┘  │
│  └────────────────────┘             │                      │           │
│                                     ▼                      ▼           │
│                    ┌──────────────────────────────────┐                │
│                    │     KRA eTIMS Verification Seal   │                │
│                    │  • QR Generator (SVG/Canvas)     │                │
│                    │  • CU Serial & 16% VAT Breakdown │                │
│                    │  • PDF Export Synchronization    │                │
│                    └────────────────┬─────────────────┘                │
│                                     │                                  │
│                                     ▼                                  │
│                    ┌──────────────────────────────────┐                │
│                    │ Contractor Escrow Milestone Modal│                │
│                    │  • 5-Stage Payment Schedule      │                │
│                    │  • 5% Retention 90-Day Escrow    │                │
│                    │  • Digital Sign-off Agreement    │                │
│                    └──────────────────────────────────┘                │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │               Service Worker & PWA Caching Layer                 │  │
│  │  • manifest.json (standalone, theme #0B192C)                     │  │
│  │  • CacheStorage for offline material specs & rate engines        │  │
│  │  • Connectivity Watchdog (Offline indicator banner)              │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

### State & Components Mapping
1. **`src/components/ThemeToggle.tsx` & `src/components/Header.tsx`**:
   - Retire `ThemeToggle.tsx`.
   - Remove `<ThemeToggle />` from `Header.tsx`.
   - Add `<PWAInstallButton />` to Header desktop & mobile views.
2. **`src/components/EtimsQrSeal.tsx` (New Component)**:
   - Renders a compliant fiscal seal box with dynamic QR matrix, trader tax PIN, control unit invoice sequence, and legal tax disclaimer.
   - Synchronized with `src/lib/brandedPdf.ts` to render the matching fiscal seal on executive summary PDFs.
3. **`src/components/ContractorEscrowModal.tsx` (New Component)**:
   - Modal taking `quote: StoredQuote` and calculating the 5 milestone installments with retention dates.
   - Enables digital sign-off and terms copy for WhatsApp/email sharing.
4. **`src/lib/pwa.ts` & `src/components/OfflineIndicator.tsx` (New Files)**:
   - Connectivity detector hook `useOnlineStatus` and install prompt hook `usePWAInstall`.
   - Manifest configuration and Service Worker registration.

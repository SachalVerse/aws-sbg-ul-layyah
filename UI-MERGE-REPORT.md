# UI Merge Report: AWS SBG Layyah × FAST PWR

> How elements from the FAST PWR website were uniquely mixed into our AWS SBG University of Layyah website.

---

## 1. FAST PWR Elements Adopted

| Feature | FAST PWR Source | Our Implementation |
|---|---|---|
| **Stats / Proof Band** | Dark stats bar with 3 columns: Meetup members, Events, Campus | Black stats bar on homepage — orange numbers, gray labels, vertical dividers |
| **Scroll-Triggered Reveals** | `.reveal-item` + `IntersectionObserver` + staggered `--reveal-index` delays | `RevealOnScroll` client component — same observer pattern, 80ms stagger |
| **Card Hover Accent** | Path items get a 3px left-border that scales in from top on hover | `.card-accent` pseudo-element — orange instead of mint, same `scaleY` animation |
| **Identity Board** | Dark sidebar panel in hero showing group identity + stats | `identity-board` — black panel with icon, 3 stats, next session CTA, orange accents |
| **Path / Step Layout** | Two-column path section: sticky intro + numbered path list with left-border hover | `path-layout` grid — sticky "CHOOSE YOUR PATH" header + 3 path items (01, 02, 03) with icon boxes |
| **Activity Timeline** | Activity feed with date + title + link rows | `activity-grid` — primary card with `activity-row` items (date, title, tag), right sidebar |
| **Builder Board** | Dark sidebar panel showing current project focus | `builder-board` — black panel with icon, description, task buttons, link |
| **Reduced Motion** | All motion gated behind `prefers-reduced-motion` | `.reveal-item` override + existing reduced-motion guard |

## 2. What Stayed (Our Identity)

| Element | Reason |
|---|---|
| **Brutalist borders** (`border-3 border-black`, `border-2 border-black`) | Core visual differentiator |
| **Hard drop shadows** (`shadow-[4px_4px_0_#000]`) | Signature brutalist stamp |
| **Color palette** (purple `#4b3ccf`, orange `#f1671d`, blue, pink, green, navy `#13132b`, cream) | Warm, playful — contrasts FAST PWR's cool mint/graphite |
| **Gaming language** (Quests, XP, Passport, Builders, Server, Raid, Tier) | Community personality and energy |
| **Terminal UI** (`bg-[#1c1c2e]` with `>` prompts, red/yellow/green dots, `font-mono`) | Unique feature FAST PWR doesn't have |
| **Emoji as icons** (🦾, ☁️, ⌨️, 🔷, 🎯, 📡, ⚡, 🏆) | Lightweight, expressive, no SVG pipeline |
| **Sharp corners** (`border-radius: 0`) | Brutalist consistency |
| **Font stack** (Arial/Helvetica + Courier New) | Readability + retro terminal feel |
| **Animated decorations** (floating emoji, pulse-glow squares, dashed borders) | Adds visual energy and playfulness |

## 3. Homepage Section Map

```
┌──────────────────────────────────────────────────────────────┐
│  HERO                                                        │
│  ┌─────────────────────┐  ┌────────────────────┐             │
│  │ Badge               │  │ IDENTITY BOARD     │  ← FAST PWR │
│  │ Headline (brutalist)│  │ 🔷 AWS SBG · LAYYAH│    concept   │
│  │ Description         │  │ Stats: 1,100+ / 8+  │    + our    │
│  │ [JOIN] [EVENTS]     │  │ NEXT: Cloud 101     │    styling  │
│  └─────────────────────┘  │ [REGISTER →]        │             │
│                           └────────────────────┘             │
├──────────────────────────────────────────────────────────────┤
│  STATS BAR  [1,100+] [8+] [1]              ← FAST PWR proof  │
├──────────────────────────────────────────────────────────────┤
│  TERMINAL  "What is this group?"           ← OUR unique only │
├──────────────────────────────────────────────────────────────┤
│  CHOOSE YOUR PATH                           ← FAST PWR path  │
│  ┌────────────┐  ┌──────────────────────┐     layout + our   │
│  │ Sticky     │  │ 01 ☁️ DISCOVER CLOUD │     numbered items │
│  │ intro      │  │ 02 ⌨️ BUILD PROJECTS │                    │
│  │ + CTA      │  │ 03 🔷 SHIP & GROW    │                    │
│  └────────────┘  └──────────────────────┘                    │
├──────────────────────────────────────────────────────────────┤
│  THE TRIMESTER JOURNEY                     ← OUR journey +  │
│  🎯 Phase 01 → 📡 Phase 02 → ⚡ Phase 03 → 🏆 Phase 04  │   better styling │
├──────────────────────────────────────────────────────────────┤
│  CURRENT ACTIVITY                            ← FAST PWR feed │
│  ┌────────────────────┐  ┌────────────────┐     + builder    │
│  │ 14 MAY Launch Day  │  │ BUILDER BOARD  │     board        │
│  │ 28 MAY Cloud 101   │  │ 🔨 Focus       │                  │
│  │ 11 JUN Buildathon  │  │ Tasks + link   │                  │
│  └────────────────────┘  └────────────────┘                  │
├──────────────────────────────────────────────────────────────┤
│  CTA  [JOIN THE GROUP NOW]  [LEARNING HUB]  ← OUR styling   │
└──────────────────────────────────────────────────────────────┘
```

## 4. File-by-File Change Log

### `app/_components/RevealOnScroll.tsx` (NEW)
```tsx
'use client';
// IntersectionObserver-based scroll reveal
// - threshold: 0.1, rootMargin: -40px
// - adds .is-visible class once
// - sets --reveal-index for stagger delay
// - auto-disconnects after trigger
```

### `app/globals.css` — New Classes

| Class | Purpose |
|---|---|
| `.identity-board` | Hero right panel — dark bg, border-3, orange stats, next-session card |
| `.path-layout` | 2-column grid (35% / 65%) for "Choose Your Path" |
| `.path-intro` | Sticky left column |
| `.path-list` | Stacked list with `border-top-2` |
| `.path-item` | Grid row (48px num / 48px icon / 1fr content) with orange left-border hover |
| `.path-number` | Orange tabular number (01, 02, 03) |
| `.activity-section` | `bg-[#e9e7dc]` wrapper |
| `.activity-grid` | 2-column grid (1fr / 320px) |
| `.activity-primary` | White card with border-3 + overflow hidden |
| `.activity-list` | Stacked rows with `border-top-2` |
| `.activity-row` | Grid row (100px date / 1fr title / auto tag) + hover bg |
| `.builder-board` | Dark sidebar panel with border-3, task buttons |
| Responsive: `@media (max-width: 980px)` — both `.path-layout` and `.activity-grid` collapse to 1 column |

### `app/page.tsx` (Homepage) — Major Restructure

- **Hero**: Added `identity-board` panel replacing the emoji box — shows group stats, next session, and a register button
- **Stats bar**: Kept as-is from light merge
- **Terminal**: Kept as-is (our unique feature)
- **"Why Join?" → "CHOOSE YOUR PATH"**: Replaced 3 column cards with `path-layout` — sticky intro on left, 3 numbered path items on right with hover accent, icon boxes, and descriptions
- **Trimester Journey**: Kept horizontal phases, wrapped with RevealOnScroll
- **"Current Activity"**: New section — `activity-grid` with primary event list (3 rows with date/title/tag) + `builder-board` sidebar (focus project, task buttons, link)
- **CTA**: Kept as-is

### `app/layout.tsx` — Removed `animate-fade-in` on `<main>` (now per-section via scroll)

### Other Pages (events, team, contact, passport-gateway)
- All maintain `RevealOnScroll` wrappers from light merge
- Card elements use `card-accent` for orange left-border hover effect
- No structural changes — these pages were already polished

## 5. CSS Architecture (Unique Mix)

```css
/* FAST PWR inspired: scroll reveals */
.reveal-item {
  opacity: 0; transform: translateY(20px);
  transition: opacity .5s ease-out, transform .5s ease-out;
  transition-delay: calc(var(--reveal-index, 0) * 80ms);
}
.reveal-item.is-visible { opacity: 1; transform: translateY(0); }

/* FAST PWR inspired: left-border card hover */
.card-accent::before {
  width: 3px; background: var(--color-orange);
  transform: scaleY(0); transform-origin: top;
  transition: transform .25s cubic-bezier(0.22, 1, 0.36, 1);
}
.card-accent:hover::before { transform: scaleY(1); }

/* FAST PWR inspired: path list */
.path-item::before {
  width: 3px; background: #f1671d;
  transform: scaleY(0); transform-origin: top;
}
.path-item:hover::before { transform: scaleY(1); }

/* OUR style: thick borders, no radius */
.identity-board { border: 3px solid #000; }
.activity-primary { border: 3px solid #000; }
.builder-board { border: 3px solid #000; }
.path-list { border-top: 2px solid #000; }
.path-item { border-bottom: 2px solid #000; }
```

## 6. Comparison: Before vs After

| Aspect | Before (Light Merge) | After (Unique Mix) |
|---|---|---|
| **Hero** | Headline + emoji box | Headline + identity board (stats + next session) |
| **Feature section** | 3 column cards (Why Join) | 2-column path layout (Choose Your Path) with numbered items |
| **Activity** | None on homepage | Event timeline + builder board panel |
| **Card hover** | `hover:-translate-y-1` only | Same + orange left-border scale-in |
| **Section count** | 6 sections | 7 sections |
| **CSS classes added** | 3 (reveal-item, stat-item, card-accent) | 14 (added identity-board, path-layout, path-item, path-number, activity-grid, activity-row, builder-board, etc.) |

## 7. Build Result

```
✓ All 8 routes static
✓ 0 TypeScript errors
✓ 0 build warnings
✓ Compiled in ~4s
```

## 8. Files Modified

| Action | File |
|---|---|
| CREATED | `app/_components/RevealOnScroll.tsx` |
| MODIFIED | `app/globals.css` |
| MODIFIED | `app/layout.tsx` |
| MODIFIED | `app/page.tsx` |
| MODIFIED | `app/events/page.tsx` |
| MODIFIED | `app/team/page.tsx` |
| MODIFIED | `app/contact/page.tsx` |
| MODIFIED | `app/passport-gateway/page.tsx` |
| MODIFIED | `UI-MERGE-REPORT.md` |

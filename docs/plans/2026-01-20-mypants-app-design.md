# MyPants App Design

A mobile-first app for tracking pants wear and wash cycles with smart suggestions and gamification.

## Overview

Users can catalog their pants collection, log wear and wash events, view statistics, and earn achievements for consistent wardrobe management.

## Data Model

### Pants Table

| Field | Type | Description |
|-------|------|-------------|
| `userId` | `Id<"users">` | Owner reference |
| `name` | `string` | Display name ("Blue Levi's") |
| `color` | `string` | Color description |
| `brand` | `string` | Brand name |
| `photoId` | `Id<"_storage">` | Reference to uploaded photo |
| `createdAt` | `number` | Timestamp when added |

### Events Table

Event-sourced design for full history preservation.

| Field | Type | Description |
|-------|------|-------------|
| `pantsId` | `Id<"pants">` | Which pants |
| `userId` | `Id<"users">` | Owner |
| `type` | `"wear" \| "wash"` | Event type |
| `timestamp` | `number` | When it happened |

Wear and wash counts are derived by counting events. This approach allows:
- Full history for stats and charts
- Easy addition of new event types (repair, retire)
- Pattern analysis for smart suggestions

### Achievements Table

| Field | Type | Description |
|-------|------|-------------|
| `userId` | `Id<"users">` | Owner |
| `achievementType` | `string` | Achievement identifier |
| `unlockedAt` | `number` | When earned |

### User Profile Extension

Stored in the existing `users` table:
- `displayName` - optional display name
- `washThreshold` - learned wash preference (auto-calculated)

## Navigation & Screens

### Bottom Tab Bar

4 tabs with icons:

1. **Closet** (home) - Pants collection grid
2. **Add** (plus) - Add new pants
3. **Stats** (chart) - Analytics and achievements
4. **Profile** (user) - Account settings

### Closet Screen

- Grid view of pants cards with photos
- Each card shows: photo, name, wear count, wash indicator
- Quick-action buttons: "Wear" and "Wash"
- Filter/sort: most worn, least worn, needs wash
- Tap card to open detail view

### Add Pants Screen

- Camera opens immediately on tab selection
- Upload fallback button available
- After capture: form for name, color, brand
- Save redirects to Closet

### Pants Detail Screen

- Large photo display
- Full event timeline (wear/wash history)
- Stats for this specific pair
- Edit and delete actions

### Stats Screen

- Quick stats: total pants, wears this week, current streak
- Wear frequency chart (last 30 days, CSS-based bars)
- Wardrobe rotation/diversity score (0-100 gauge)
- Achievements section with locked/unlocked badges
- Callouts: "Most loyal pants", "Neglected pants"

### Profile Screen

- Display name and email
- Dark/light mode toggle
- Sign out button
- Future: export data, notification preferences

## Smart Wash Suggestions

### Learning Phase

- System stays silent until 3+ wash cycles completed per pants
- Observes pattern: how many wears between washes
- Per-pants learning (jeans might go 5 wears, dress pants 2)

### Suggestion Logic

- Calculate average wears-before-wash per pants
- At 80% of average: gentle "might be time" indicator
- At 100%+: stronger visual cue on card
- No push notifications, visual only

### Visual Indicators

| State | Indicator |
|-------|-----------|
| Clean | No indicator |
| Approaching wash | Small subtle droplet icon |
| Past typical wash | Yellow/orange droplet icon |

### Behavior

- New pants: no suggestions until pattern established
- User can ignore suggestions (no nagging)
- System adjusts learning based on actual behavior

## Gamification

### Streaks

- "Wear streak" - consecutive days logging wear
- Resets at midnight (user timezone)
- Displayed on Stats page

### Achievements

| Achievement | Trigger |
|-------------|---------|
| First Steps | Add first pair of pants |
| Wardrobe Started | Add 5 pairs |
| Collector | Add 10 pairs |
| First Wear | Log first wear |
| Week Warrior | 7-day wear streak |
| Month Master | 30-day wear streak |
| Full Rotation | Wear every pair once in a month |
| Balanced Wardrobe | No pair exceeds 30% of monthly wears |
| Clean Machine | Wash 10 pairs total |
| Favorites | Wear same pants 20 times |

### Wardrobe Diversity Score

- 0-100 scale measuring wear distribution evenness
- 100 = perfect rotation across all pants
- Lower if over-relying on few pairs
- Displayed as gauge/meter on Stats page

### Achievement UX

- Toast notification on unlock
- Badge in Achievements section with unlock date
- Locked achievements show grayed with hint

## Visual Design

### Tech Stack

- shadcn/ui components
- Tailwind CSS
- CSS variables for theming

### Color Palette

| Token | Light Mode | Dark Mode |
|-------|------------|-----------|
| `--primary` | `#1e3a5f` (dark jean blue) | `#3b82c4` (lighter jean) |
| `--background` | `#f8fafc` (off-white) | `#0f172a` (deep navy) |
| `--card` | White + glassmorphism | Slate + glassmorphism |
| `--accent` | `#6b8cae` (warm denim) | `#60a5fa` (bright) |
| `--success` | Green (clean) | Green |
| `--warning` | Amber (wash needed) | Amber |

### Glassmorphism

- `backdrop-blur-md` on cards and tab bar
- Light: `bg-white/70 border border-white/20`
- Dark: `bg-slate-800/70 border border-slate-700/30`
- Subtle shadows for depth

### Components

- Bottom tab bar: glassmorphism, fixed, safe-area padding
- Pants cards: rounded-xl, photo top half, info below
- Achievement badges: circular with icons, glow on unlock
- System font stack for performance

## Project Structure

### Backend (convex/)

```
convex/
├── schema.ts          # pants, events, achievements tables
├── auth.ts            # Existing auth (keep as-is)
├── auth.config.ts     # Existing config (keep as-is)
├── http.ts            # Existing HTTP routes (keep as-is)
├── pants.ts           # CRUD operations
├── events.ts          # Wear/wash logging
├── stats.ts           # Stats queries, streaks, scores
├── achievements.ts    # Achievement logic
└── files.ts           # Photo upload handling
```

### Frontend (src/)

```
src/
├── main.tsx
├── App.tsx                 # Router + tab layout
├── index.css               # Global styles, CSS variables
├── lib/
│   └── utils.ts            # shadcn utils
├── components/
│   ├── ui/                 # shadcn components
│   ├── TabBar.tsx
│   ├── PantsCard.tsx
│   ├── AchievementBadge.tsx
│   └── WashIndicator.tsx
├── pages/
│   ├── Closet.tsx
│   ├── AddPants.tsx
│   ├── PantsDetail.tsx
│   ├── Stats.tsx
│   └── Profile.tsx
└── hooks/
    └── useCamera.ts
```

### Dependencies to Add

- `react-router-dom` - routing
- shadcn/ui components via CLI
- No charting library (CSS-based initially)

## Implementation Order

1. **Schema & Backend** - Define tables, basic CRUD
2. **Navigation Shell** - Tab bar, routing, page scaffolds
3. **Closet & Add** - Core pants management
4. **Wear/Wash Events** - Event logging, history
5. **Stats Page** - Basic stats, charts
6. **Smart Suggestions** - Wash indicator logic
7. **Achievements** - Gamification layer
8. **Polish** - Glassmorphism, animations, edge cases

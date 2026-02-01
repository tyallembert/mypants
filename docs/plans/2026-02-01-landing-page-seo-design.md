# Landing Page & SEO Design

## Overview

Add a public landing page at `/` that showcases the app to new visitors, then move all authenticated content under `/app/*`. Follow up with full SEO and PWA setup.

## Route Structure

**Current:**
- `/` → Closet (authenticated)
- `/add`, `/stats`, `/profile`, `/pants/:id` (authenticated)
- `/login`, `/signup` (public)

**New:**
- `/` → Landing page (public)
- `/login`, `/signup` (public)
- `/app` → Closet (authenticated)
- `/app/add`, `/app/stats`, `/app/profile`, `/app/pants/:id` (authenticated)

After login, users redirect to `/app` instead of `/`.

## Landing Page Design

### Layout

```
┌─────────────────────────────────────────┐
│  [MyPants]              [Login] [Signup]│
├─────────────────────────────────────────┤
│                                         │
│         (animated PantsIcon)            │
│                                         │
│     "Stop the sniff test."              │
│     Track your pants. Know when         │
│     they need a wash.                   │
│                                         │
│        [Get Started]                    │
│                                         │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │ Track   │ │ Know    │ │ See     │   │
│  │ Wears   │ │ When to │ │ Your    │   │
│  │         │ │ Wash    │ │ Stats   │   │
│  └─────────┘ └─────────┘ └─────────┘   │
│                                         │
├─────────────────────────────────────────┤
│  Simple footer                          │
└─────────────────────────────────────────┘
```

### Visual Style

- Playful but modern - PantsIcon character as the focal point
- Clean shadcn components throughout
- Fun, casual copy ("Stop the sniff test.")

### Animations

**PantsIcon Hero:**
- Gentle floating/bobbing motion (up/down ~5px, 3s loop)
- Slight rotation sway (±3 degrees)
- Excited bounce on hover

**Feature Cards:**
- Subtle hover lift with shadow increase
- Icons with accent colors

**Page Load:**
- Simple fade-in using existing `motion` library

### Mobile Responsive

- Hero stacks vertically, PantsIcon stays prominent
- Feature cards stack in single column
- Header: logo + single "Login" button

## Feature Highlights

1. **Track Wears** - Log when you wear each pair
2. **Know When to Wash** - See wears since last wash at a glance
3. **See Your Stats** - View your wearing patterns and favorites

## SEO & PWA

### index.html Updates

- Title: "MyPants - Track Your Wardrobe"
- Meta description focusing on the value prop
- Open Graph tags for social sharing
- Twitter Card tags

### PWA Manifest

- `manifest.json` with app name, icons, theme color
- Icon sizes: 192x192, 512x512
- Proper favicon

## Files to Change

**New:**
- `src/pages/Landing.tsx`
- `public/manifest.json`
- App icons in `public/`

**Modified:**
- `src/App.tsx` - Route restructuring
- `src/components/TabBar.tsx` - Update links to `/app` prefix
- `index.html` - SEO meta tags, manifest link
- Any pages with internal links

## Dependencies

No new dependencies - uses existing:
- `motion` for animations
- shadcn components (Card, Button)
- PantsIcon component

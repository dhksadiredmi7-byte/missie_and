# AmishGhar — React Web App

A React + Vite + Tailwind CSS rewrite of the **AmishGhar** (originally Android Kotlin + Jetpack Compose) fashion, lifestyle, and homestyle Amish Food storefront.

## Getting Started

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

## Demo Sign-In

The Sign-In screen comes pre-filled with demo credentials:
- **Email:** `admin@amish.app`
- **Password:** `goodmood` (any password of 4+ characters works)

## Ported Features

- **Onboarding** — 3-slide carousel with progress segments, Skip, Next, and Get started.
- **Sign In / Create Account** — Split editorial hero slideshow (`Clothes`, `Men`, `Women`), password toggle, Clear, and Forgot password modal.
- **Home** — EN / বাংলা language toggle, Notifications bell with unread badge, flat-rate `৳100` highlight card, auto-advancing hero slideshow, 4 quick links, Fresh Daily Clothes & Amish Food carousels, newsletter signup, and footer.
- **Looks & Look Detail** — Category filters (`All`, `Men`, `Women`, `Everyday`, `Travel`, `Evening`, `Work`), save hearts, flat-rate `৳100` banner, look detail view with share/save, styling note, and Shop this look quick-add list.
- **Amish Food** — Category filters (`All`, `Traditional`, `Snacks`, `Sweets`, `Drinks`), save hearts, Taka pricing, serving details, and descriptions.
- **Add Studio** — Segmented `Clothes` | `Amish Food` form with local photo upload preview (`FileReader`), optional image URL, category selection, Taka pricing, and confirmation banner.
- **About & Settings** — Dark editorial brand card, live item stats, visit/contact info, System/Light/Dark appearance switcher, and navigation to Saved, Orders, Bag, Notifications, Currency & region, Work with us, Privacy/Terms/Contact, Reset demo data, and Sign out.
- **Brand Customizer** — Live preview card, `X / 6 changed` counter, 5 presets (`Espresso`, `Riviera`, `Terracotta`, `Olive`, `Rosé`), primary/secondary/tint swatches, glow & roundness sliders, heading font selector (`Playfair`, `Fraunces`, `Jakarta`), and `brand.ts` export modal.
- **Shopping Bag & Checkout** — Product detail with color swatches and quantity stepper, floating added-to-bag banner, free-shipping progress bar (`$75.00`), editable delivery address, delivery/payment options, draggable Slide-to-Pay bar, and demo order confirmation.
- **Journal Detail & Vlog Player** — Travel post detail with notes and interactive vlog player with play/pause scrubber and clickable chapters.

## Limitations & Notes

- All persistence uses browser `localStorage` (`amishghar_state_v1`) in place of Android `SharedPreferences`.
- Checkout, payment, password reset, newsletter signup, and inquiry submissions run locally in demo mode with no real charges or external backend calls.
- Uploaded photos are stored as browser data URLs in session/localStorage (very large images may exceed browser storage quota).
- Static assets for the hero, clothes, and Amish Food highlights are bundled locally under `src/assets/images/`; remaining items use bespoke SVG/gradient artwork cards.

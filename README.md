# Maisie — Native Android (Kotlin + Jetpack Compose)

A complete, compilable Material 3 clone of the **Maisie** fashion, lifestyle, beauty, and slow-travel creator app demo (`https://demo.codeandchill.store/maisie/`).

## How to Open & Run in Android Studio

1. Extract `Maisie_Android.zip` to a local folder.
2. Open **Android Studio** (Ladybug / Meerkat or newer recommended).
3. Click **Open** and select the extracted `Maisie_Android` folder.
4. Wait for Gradle Sync to complete (requires JDK 17; Android Studio bundles one automatically).
5. Select an Android Emulator or physical device (API 26+) and click **Run ▶**.

> **Offline-ready:** All screens use bespoke editorial gradient & vector artwork cards alongside warm typography so the app looks complete even with no internet connection.

## Demo Sign-In

The Sign-In screen comes pre-filled with demo credentials:
- **Email:** `admin@amish.app`
- **Password:** `goodmood` (any non-empty password works)

## Implemented Screens & Flows

- **Onboarding (3-slide carousel)** — progress segments, `Skip` pill, `Next →` / `Get started →`.
- **Sign In** — full-bleed header, bottom-sheet form, password visibility toggle, `Clear`, `Forgot password?` sheet, and `Create an account` toggle.
- **Home** — hero header with live notification badge (`2 new`), 2×2 quick links (`My Outfits`, `Travel Blog`, `Beauty Favs`, `Work With Me`), Featured Vlog card, `Shop My Favorites` carousel with quick Add-to-Bag, newsletter CTA, and footer.
- **Looks** — category filter chips (`All`, `Everyday`, `Travel`, `Evening`, `Work`) and 2-column masonry grid with save hearts.
- **Look Detail** — hero fading to background, glass `<`, Share, and Heart buttons, date & likes, `"STYLING NOTE"` quote card with script signature, and `"Shop this look"` list.
- **Journal** — segmented `Travel` | `Vlogs` toggle, editorial travel cards with read time & location pills, Travel Post Detail, vlogs with watch progress (`47% watched`), and interactive Vlog Player screen.
- **Shop** — search bar, category chips (`All`, `Accessories`, `Bags`, `Beauty`, `Fragrance`, `Shoes`), piece counter, Sort bottom sheet (`Featured`, `Price: low to high`, `Price: high to low`, `Top rated`), product grid, and Beauty Edit banner.
- **Product Detail** — hero, brand eyebrow, rating, color swatch pills, `"Why I love it"` quote card, bulleted details, sticky quantity stepper + `Add` CTA, and floating green `"Added to bag"` bar.
- **Bag** — free-shipping progress bar (`$75.00` threshold), line-item qty steppers & remove button, subtotal/shipping/total, and `Checkout →`.
- **Checkout** — delivery address editor, delivery method radio options (`Standard`, `Express`), payment method radio options, demo disclaimer, draggable **Slide to pay** control, and Order Confirmed state.
- **Me** — profile card (`Ava Morgan`), stat tiles (`Orders`, `Saved`, `Newsletter`), `YOUR THINGS` links, live `APPEARANCE` switcher (`System` | `Light` | `Dark`), `SETTINGS`, `Reset demo data`, and `Sign out`.
- **Brand Settings Customizer** — live preview card, `X / 6 changed` badge, 5 presets (`Espresso`, `Riviera`, `Terracotta`, `Olive`, `Rosé`), primary/secondary/tint color selectors, glow & roundness sliders, heading font selector (`Playfair` | `Fraunces` | `Jakarta`), and export code modal.
- **Secondary Screens** — Saved items, Orders history, Notifications, Notification settings, Currency & region, Work with me inquiry form, Privacy, Terms, and Contact.

## Tech Stack

- **Kotlin 2.1.0** + **Jetpack Compose** (Material 3, Compose BOM `2024.12.01`)
- **Navigation Compose** with floating 5-tab circular icon bottom bar
- **MVVM** with `StateFlow` + `SharedPreferences` local persistence
- **Google Fonts** (`Playfair Display`, `Fraunces`, `Plus Jakarta Sans`) with clean serif/sans fallbacks
- **minSdk 26 / targetSdk 35 / compileSdk 35 / Java 17**

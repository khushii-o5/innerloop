# Innerloop Architecture & Flow Summary

This summary breaks down how the current prototype of Innerloop is structured, highlighting how the "No Auth" Free-Tier Supabase strategy actually powers the live collaborative components.

## 1. Directory Structure

- `/app`: Contains all screens managed by Expo Router.
  - `_layout.tsx`: Disables standard headers and wraps everything with our `<AuthProvider>`.
  - `login.tsx`: The beautiful Brutalist gateway. This interacts with Context to establish your local device identity.
  - `(tabs)/_layout.tsx`: Enforces that no user sees the inner app unless their profile is loaded in Context.
  - `(tabs)/index.tsx`: The Lobby. Uses Supabase Real-Time subscriptions to instantly track your group’s `crossword_status`.
  - `(tabs)/crossword.tsx`: The primary interaction engine containing 4 separate visual "Phases"—collecting, locked, clue writing, and solving.
- `/components`: The design system blocks (`BrutalistButton`, `TextureBackground`, `RitualCard`).
- `/constants/theme.ts`: A pure central dictionary containing the Gen-Z Brutalist & Vintage Color palette and Typography tokens.
- `/context/AuthContext.tsx`: Manages the generation and fetching of your hidden local `UUID` to communicate with the cloud securely.
- `/lib/supabase.ts`: The initialization block connecting to your live Supabase DB.
- `/lib/crossword.ts`: The algorithm wrapper that consumes `crossword-layout-generator` to turn DB rows into a JSON grid.

## 2. Technical Working & Data Flow

Because we bypassed forced Auth (like Email or Google sign-in), the system uses *Device-Anchored Identities*:

1. **Gatekeeping (Login)**: When you type "Rahul" and group "ABCD", the `AuthContext` generates a brand new `UUID`, creates a row in the Supabase `users` table, and ensures `groups` table has the "ABCD" row. It then caches this locally via `AsyncStorage`. So if you close the app and reopen it, it instantly pulls the cache and knows who you are without asking you to login again.
2. **Weekly Rituals (The Crossword Flow)**:
   - **Phase 1: COLLECTING**: All users in "ABCD" see the typewriter card. When you submit "BOMBAY", it inserts a row into `weekly_words` (with your UUID and group ID).
   - **Phase 2: CLUE**: When the group admin (or Developer) pushes the dev button `SKIP TO CLUES`, Supabase triggers an update. Real-Time pings all apps in the group and shifts their UI to the Turmeric-colored "Ticket Card". Users type clues which map specifically to their previous word `id` and save into `weekly_clues`.
   - **Phase 3: LIVE**: When switching to Live, our algorithmic function fetches everyone's words + clues, generates a mathematical 2D matrix JSON specifying where each word intersects, and saves that directly into `crosswords.grid_data`. The UI reads this JSON and renders the physical brutalist grid immediately to everyone.

## 3. Resolving the "2 Words" Testing Issue

The algorithm mathematically requires a minimum of 2 words crossing each other to draw the physical layout properly on the grid canvas.

You stated you were unable to test this flow properly locally because you were stuck behind your singular local app instance!

**The Fix:**
I have just added a **"DEV: INJECT MOCK FRIEND"** module directly into the `crossword.tsx` locked screen! When you click it, it natively mimics a completely different user joining your cloud group, supplying the word "MOCKING", and submitting the clue "A fake word injected by the developer".

**Try testing the crossword generation again by pressing that button before proceeding through the phases!**

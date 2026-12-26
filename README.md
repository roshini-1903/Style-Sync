# Style Sync

A fashion styling and wardrobe web app with an animated old-money wardrobe landing page and 11 styling modules.

## Run locally
Open `index.html` in a browser. For real account login, configure `auth-config.js` with a Supabase Project URL and public anon/publishable key. The **Try demo account** button works without Supabase but is browser-local only.

## Project structure
- `index.html` — landing page, wardrobe animation and account form
- `app.html` — main styling app
- `auth-config.js` — Supabase public client configuration (fill in before deploying)
- `SETUP.md` — Supabase Auth and Render deployment instructions
- `assets/boutique-bg.jpg` — landing-page image asset
- `css/style.css` — styling
- `js/auth.js` — Supabase email/password signup and sign-in; local demo mode
- `js/core.js` — wardrobe state, color science and outfit builder
- `js/modules.js` — app modules and sign-out
- `pages/outfit_recommendations.html` — outfit engine / chatbot page

## Storage
Supabase Auth stores account credentials and handles sessions. Wardrobe data remains in browser `localStorage` for now, so it is local to each browser/device. See `SETUP.md` for configuration and deployment steps.

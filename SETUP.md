# Style Sync — real account setup (Supabase + Render)

The project now uses Supabase Auth for real email/password accounts. User wardrobe content is still saved in that user's browser localStorage; this auth upgrade does not sync wardrobe data across devices.

## 1) Create the authentication project
1. Create a project at https://supabase.com/ and wait for it to finish provisioning.
2. In Supabase, open **Project Settings → API** (or API Keys in the newer dashboard).
3. Copy the Project URL and the public `anon` / publishable key.
4. Edit `auth-config.js` in the project root and replace the placeholder URL and key.
   - The public anon/publishable key is intended for browser use.
   - NEVER use or publish the `service_role` secret key in frontend code.
5. In Supabase **Authentication → URL Configuration**, set Site URL to your deployed Render URL, for example `https://your-service.onrender.com`.
6. Add the same Render URL to the allowed redirect URLs if your project requires it.
7. For email confirmation, configure SMTP/email delivery in Supabase. The default provider may have limited sending; test the confirmation email. You can turn off email confirmation in Auth settings for a quick development test, but enabling it is recommended for production.

## 2) Deploy on Render
1. Push the complete project folder contents to the root of your GitHub repository, preserving `assets/`, `css/`, `js/`, and `pages/` folders.
2. Render → **New → Static Site** → connect your GitHub repository.
3. Branch: `main` (or the branch you use).
4. Root Directory: leave blank if `index.html` is in the repository root. If your repository contains a parent `style-sync/` folder, set Root Directory to `style-sync`.
5. Build Command: leave blank. Publish Directory: `.`
6. Deploy. Make sure `auth-config.js` has your real Supabase URL and public key before testing.

## 3) Test
- Open the Render URL, choose Create account, use a real email, and create a password (8+ characters).
- If email confirmation is enabled, confirm the email then sign in.
- Sign out and sign back in to test.
- Try the demo button separately; it creates a local demo session, not a Supabase account.

## Notes / security
- Supabase manages account registration, password storage, login sessions and sign-out. Passwords are not stored by this site's JavaScript.
- This is a static frontend and uses Supabase's public client key; keep database/service-role secrets on a server only.
- Wardrobe pieces, outfits, and profile data currently remain in browser localStorage keyed by account email. They are not backed up or shared between browsers/devices. A future cloud-sync feature would require database tables and Row Level Security policies.
- The frontend requires an internet connection to load the Supabase JS CDN and authenticate.

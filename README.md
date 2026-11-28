# MineCyber

A lightweight Minecraft Bedrock addon-sharing website built with plain HTML, CSS and vanilla JavaScript. No frontend build step, React, or Node.js app is required.

## 1. Preview the site

You can open `index.html` directly in Firefox to preview the layout and sample addon cards. In preview mode, the sample addons are local demo content; account login, uploads and downloads are not connected until Supabase is configured.

For a local web origin (recommended when setting up OAuth), open a terminal in this folder and run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## 2. Connect Supabase

1. Create a new Supabase project.
2. Open **SQL Editor** and run all of `supabase/schema.sql`.
3. Open `config.js` and enter your Supabase Project URL and anon/public key:

   ```js
   window.MINECYBER_CONFIG = {
     supabaseUrl: "https://YOUR_PROJECT.supabase.co",
     supabaseAnonKey: "YOUR_SUPABASE_ANON_PUBLIC_KEY"
   };
   ```

4. In Supabase **Authentication → Providers**, enable Google and configure your Google OAuth Client ID and Client Secret. Add your local site URL and your deployed website URL to the allowed redirect URLs.
5. The SQL file creates the cover, addon-file and payment-proof storage buckets. Addon files are private; the download Edge Function creates short-lived links only after checking the account and download quota.

Only the Supabase anon/public key belongs in `config.js`. Never put the Supabase service-role key, Google client secret, or any private credential in browser files.

## 3. Deploy the secure download function

The daily limit must be enforced by the backend. Deploy the included Edge Function with the Supabase CLI:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy download-addon
```

The function uses Supabase's server-side environment variables. It verifies the user's session, calls the atomic `reserve_addon_download` database function, then creates a 60-second signed URL for the private addon file. If signing fails, the reservation is refunded.

The database function serializes each user's download requests and allows five successful downloads per day, resetting at midnight in `Asia/Yangon`. Active Premium members and the Owner have unlimited downloads.

## 4. Create the first Owner

1. Register your own MineCyber account using your Gmail address.
2. In Supabase **SQL Editor**, run this once, replacing the email:

   ```sql
   update public.profiles
   set role = 'owner'
   where email = 'YOUR_GMAIL@gmail.com';
   ```

3. Sign out and sign back in. The top navigation will show the Owner upload button and the Owner panel.

The Owner can assign Admin roles, suspend/restore accounts, grant/remove Premium, review payment proofs, and manage any addon. Admins can upload and manage only their own posts. The database policies enforce these permissions.

## 5. Premium payments

Premium costs **5,000 MMK for one month**. This version uses owner-reviewed payment proof rather than pretending an online payment has succeeded. The user submits a transaction reference and screenshot; the Owner approves it in the Owner panel. Approval adds one month to the existing Premium expiry. A real Myanmar-compatible payment gateway can be connected later.

## 6. Project files

- `index.html` — page structure and dialogs
- `style.css` — lightweight dark glass design and responsive layout
- `script.js` — search, details, auth, upload, version updates, downloads, Premium and Owner tools
- `config.js` — public Supabase URL and anon key only
- `supabase/schema.sql` — tables, RLS policies, storage buckets and protected database functions
- `supabase/config.toml` — Supabase CLI project/function configuration
- `supabase/functions/download-addon/index.ts` — authenticated, quota-checked private download endpoint

## Important

The website has a working static preview without credentials. Real shared accounts, Google OAuth, database content, uploads, version history, payment review and secure downloads require the Supabase setup above. Do not deploy it as a public production service before configuring the project, deploying the Edge Function, verifying the first Owner account, and testing every permission level.
# MineCyber

A lightweight Minecraft Bedrock addon-sharing website built with plain HTML, CSS and vanilla JavaScript.

## Publish the public website for free

Use Netlify's Free plan for this project. It allows commercial projects, unlike GitHub Pages' business-use restriction. This branch includes `netlify.toml`, which copies only the four browser files into the public output folder.

1. Open [Netlify](https://app.netlify.com/) and sign in.
2. Choose **Add new project → Import an existing project → GitHub**.
3. Select `AndrewHorrison/mlbb-link-cloud-build`.
4. Choose `blockhub-website` as the production branch.
5. Publish the project. Netlify reads `netlify.toml`; no framework or package installation is needed.
6. Set the site's visibility to public. Netlify assigns a free `*.netlify.app` address.

Future commits to `blockhub-website` automatically redeploy the site.

## Files

- `index.html` — website structure
- `style.css` — responsive liquid-glass styling
- `script.js` — addon browsing, accounts, upload and details
- `config.js` — public Supabase URL/key configuration
- `supabase/schema.sql` — database tables, policies, security functions and the global Liquid Glass setting
- `supabase/functions/download-addon/index.ts` — authenticated, quota-checked Google Drive streaming download

## Preview locally

Keep the four frontend files together and open `index.html` in Firefox. For local OAuth testing, run `python3 -m http.server 8000` in this folder and visit `http://localhost:8000`.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. `config.js` is preconfigured with the MineCyber Supabase Project URL and its public publishable key. Never put a service-role key or any secret in this browser file.
4. In Supabase Dashboard → Authentication → URL Configuration, set **Site URL** to `https://minecyper-website.vercel.app`. Add `https://minecyper-website.vercel.app/**` and `http://localhost:3000/**` to the Redirect URLs list. Email/password signup is the active login method. Google sign-in stays hidden until Google OAuth is configured in Authentication → Providers.
5. Create a private Google Drive folder for MineCyber archives. Create a Google Cloud service account, enable the Google Drive API, and share that folder with the service account email as **Viewer**. Do not make the folder or addon files public.
6. In Supabase Dashboard → Edge Functions → Secrets, set `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` from the service account JSON. Never commit the JSON or private key to GitHub.
7. Deploy the protected Drive download function with the Supabase CLI:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy download-addon
```

Never put service-role keys, secret API keys or Google private credentials in browser files.

## Owner and Admin accounts

The Owner Gmail is already set in `supabase/role-email-setup.sql`. Run that file in Supabase Dashboard → SQL Editor after running `supabase/schema.sql`. Add an Admin email later when it is known. Never put an account password in GitHub or the SQL file.

- `augustinejacyandrew@gmail.com` receives the **Owner** role and full account management.
- An Admin Gmail can be added later and will receive the **Admin** role, with permission to manage only its own addon posts.
- Every other Gmail receives the normal **User** role.
- The trigger assigns the role only after Supabase verifies the email (email confirmation or Google sign-in), including when an account verified after its first signup.
- The profile menu and account header show the role badge after login.

The email allowlist is private to the database; users cannot promote themselves from the website. Enable email confirmation for password-based accounts. Google sign-in uses the Google account's verified email.

If you have not connected Supabase yet, the public website can still show its preview, but real accounts and role badges will not work until Supabase is configured.

## Premium

Premium costs 5,000 MMK for one month. Payment uses an owner-reviewed payment proof flow, not automatic checkout. The Owner activates Premium after verifying payment. Renewals extend the existing expiration date. Every account receives a permanent MineCyber ID (for example, MC-100001). The ID is shown in the account menu and Premium checkout, and is attached automatically to each payment request so the Owner can match the receipt to the correct account.

## Security

Guests can browse but must sign in to download. Free users have five successful downloads per day, resetting at midnight Asia/Yangon. Premium and Owner accounts have unlimited downloads. Addon archives stay private in Google Drive and stream through the protected Edge Function after authentication and quota checks. Failed Drive downloads refund the reserved download.

## Storage budget

Supabase Free currently includes 500 MB database size, 1 GB file storage, 50,000 monthly active users and 10 GB total egress (5 GB cached + 5 GB uncached). Use Supabase Storage only for covers and screenshots, Postgres for text and metadata, and the private Drive folder for addon archives. Free projects can pause after one week of inactivity. Check the current plan quotas before launch. Google Drive personal accounts include up to 15 GB shared across Drive, Gmail and Photos. The protected streaming download passes archive bytes through the Supabase Edge Function, so those downloads also count toward Supabase egress. The Free Edge Function runtime has a 150-second wall-clock limit; very large files or slow connections may time out. This is a free-tier starter setup, not unlimited bandwidth.

## Production Auth URL

- Set the Supabase Auth **Site URL** to `https://minecyper-website.vercel.app` and allow `https://minecyper-website.vercel.app/**` plus `http://localhost:3000/**` under Authentication → URL Configuration. Hosted Supabase projects require email verification by default; the first owner account must create an account and verify the email before signing in.

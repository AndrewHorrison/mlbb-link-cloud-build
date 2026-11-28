# MineCyber

A lightweight Minecraft Bedrock addon-sharing website built with plain HTML, CSS and vanilla JavaScript.

## Public website (GitHub Pages)

This repository is public. The `blockhub-website` branch contains MineCyber and a GitHub Actions workflow for publishing it.

One-time setup:
1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the Source.
3. Open **Actions → Deploy MineCyber to GitHub Pages** and run the workflow if it has not started automatically.

After a successful deployment, the public website URL will be:

`https://andrewhorrison.github.io/mlbb-link-cloud-build/`

Every push to `blockhub-website` republishes the website.

## Files

- `index.html` — website structure
- `style.css` — responsive liquid-glass styling
- `script.js` — addon browsing, accounts, upload and details
- `config.js` — public Supabase URL/key configuration
- `supabase/schema.sql` — database tables, policies and security functions
- `supabase/functions/download-addon/index.ts` — protected download function

## Preview locally

Keep the four frontend files together and open `index.html` in Firefox. For local OAuth testing, run `python3 -m http.server 8000` in this folder and visit `http://localhost:8000`.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. Put your Supabase Project URL and publishable/anon key into `config.js`.
4. Enable Google OAuth and add localhost and your GitHub Pages URL to allowed redirect URLs.
5. Deploy the protected download function with the Supabase CLI:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy download-addon
```

Never put service-role keys, secret API keys or Google private credentials in browser files.

## Owner account

Register your account, then run this once in Supabase SQL Editor, replacing the email:

```sql
update public.profiles set role = 'owner' where email = 'YOUR_GMAIL@gmail.com';
```

Admins can manage only their own addon posts. The Owner can manage all addons and accounts.

## Premium

Premium costs 5,000 MMK for one month. Payment uses an owner-reviewed payment proof flow, not automatic checkout. The Owner activates Premium after verifying payment. Renewals extend the existing expiration date.

## Security

Guests can browse but must sign in to download. Free users have five successful downloads per day, resetting at midnight Asia/Yangon. Premium and Owner accounts have unlimited downloads. Private addon files are served through the protected Edge Function.
# MineCyber

A lightweight Minecraft Bedrock addon-sharing website built with plain HTML, CSS, and vanilla JavaScript.

## Public website (GitHub Pages)

This repository is public. A workflow deploys the site from the \`blockhub-website\` branch.

One-time setup:
1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Open **Actions → Deploy MineCyber to GitHub Pages** and run the workflow if it did not start automatically.

After a successful deployment, the public website URL is:

\`https://andrewhorrison.github.io/mlbb-link-cloud-build/\`

Every push to \`blockhub-website\` republishes the website.

## Files

- \`index.html\` — site structure
- \`style.css\` — responsive liquid-glass styling
- \`script.js\` — addon browsing, accounts, upload and details
- \`config.js\` — public Supabase URL/key configuration
- \`supabase/schema.sql\` — database tables, access policies and security functions
- \`supabase/functions/download-addon/index.ts\` — protected download function

## Preview locally

Keep the four frontend files together and open \`index.html\` in Firefox. For local Google OAuth testing:

\`\`\`bash
python3 -m http.server 8000
\`\`\`

Open \`http://localhost:8000\`.

## Supabase setup

1. Create a Supabase project.
2. Run \`supabase/schema.sql\` in the SQL Editor.
3. Put your Supabase Project URL and publishable/anon key into \`config.js\`.
4. Enable Google OAuth and add localhost and your GitHub Pages URL to allowed redirect URLs.
5. Deploy the Edge Function:

\`\`\`bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy download-addon
\`\`\`

Only the public publishable/anon key belongs in frontend files. Never commit service-role keys or Google private credentials.

## Owner account

Register your account, then run this once in Supabase SQL Editor:

\`\`\`sql
update public.profiles set role = 'owner' where email = 'YOUR_GMAIL@gmail.com';
\`\`\`

Admins can manage only their own posts; the Owner can manage any addon and account roles.

## Premium

Premium is 5,000 MMK per month. The app uses owner-reviewed payment proof, not automatic checkout. Owner verification is required before Premium activates. Renewals extend the current expiry date.

## Security notes

Guest users can browse but must sign in to download. Free users have five successful downloads per day, resetting at midnight Asia/Yangon. Premium and Owner accounts have unlimited downloads. Private addon files are served by the protected download Edge Function.

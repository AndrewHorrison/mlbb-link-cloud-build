# MineCyber — Minecraft Addon Sharing Website

This branch contains the MineCyber website source package. The project name and visible website branding are **MineCyber**.

## Download the website source

Download **[MineCyber-source.tar.gz](./MineCyber-source.tar.gz)** from this branch, then extract it into a folder:

```bash
mkdir minecyber
tar -xzf MineCyber-source.tar.gz -C minecyber
cd minecyber
npm install
cp .env.example .env.local
```

Fill in the Supabase and Google Drive environment variables in `.env.local`, then run:

```bash
npm run dev
```

Open http://localhost:3000.

## Included

- Next.js, React, TypeScript and Tailwind CSS app
- Minecraft Bedrock addon discovery, previews and details
- Google OAuth through Supabase
- Private Google Drive file storage integration
- Free users: five successful downloads per UTC day
- Premium users: unlimited downloads
- Admins: upload addons only
- Owner: upload, edit/delete any addon, manage users and Premium access
- Top navigation **+** button for Admin/Owner upload
- Supabase schema and setup instructions

## Important setup notes

This source is an application starter and needs external credentials before its integrations work. Configure Supabase, Google OAuth, Google Drive service account credentials, and the private Drive folder. Live payment checkout is not configured; the owner can grant/revoke Premium manually.

Never commit `.env.local`, Google service-account private keys, or Supabase service-role keys.

## Branch safety

The website is on `blockhub-website`. The repository's `main` branch was not changed.

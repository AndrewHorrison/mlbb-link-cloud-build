# MineCyber Telegram Login Setup

The Telegram login button is included in the existing sign-in modal. It remains disabled until the Owner configures the credentials below.

## 1. Create and link the Telegram bot

1. Open [@BotFather](https://t.me/BotFather) and create or choose the MineCyber login bot.
2. Copy the bot token and note the bot username (without the leading `@`).
3. Send `/setdomain` to BotFather and register `minecyber-website.vercel.app` for that bot.

## 2. Add Vercel Production environment variables

In the Vercel project **minecyber** → Settings → Environment Variables, add:

- `TELEGRAM_BOT_TOKEN`: the secret bot token from BotFather.
- `TELEGRAM_BOT_USERNAME`: the bot username without `@`.
- `SUPABASE_SECRET_KEY`: the Supabase server-side secret key (`sb_secret_…`). This is preferred.

For a project still using the legacy key format, use `SUPABASE_SERVICE_ROLE_KEY` instead of `SUPABASE_SECRET_KEY`. If the Supabase dashboard exposes a named `SUPABASE_SECRET_KEYS` JSON map, the API accepts its `default` key.

Never put any of these secret values in `config.js`, browser JavaScript, or GitHub.

## 3. Redeploy and verify

Redeploy the Production environment after saving the variables. Open the MineCyber sign-in dialog; the Telegram button should then appear. The backend validates the widget's signed data using the SHA-256 hash of the bot token and HMAC-SHA-256, checks the authorization timestamp, and blocks replayed login payloads.

This intentionally uses the Bot-Token hash flow requested for MineCyber. Telegram's current Log In With Telegram documentation also describes its newer OpenID Connect flow; the classic JavaScript Login Widget's hash-validation documentation is archived.

Official docs:
- https://core.telegram.org/widgets/login/
- https://core.telegram.org/bots/telegram-login

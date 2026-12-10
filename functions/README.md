# Server part (Cloudflare Pages Functions)

- `_middleware.ts`: locks the whole site until launch (coming-soon page, password, or open).
- `api/auth/*`, `api/account/*`, `api/sync.ts`: accounts (email + password, Google), sessions, progress sync (D1).
- `api/entitlements.ts`, `api/voucher.ts`, `api/mocks.ts`: passes, vouchers, mock tests only after the pass check.
- `api/ai.ts`: AI feedback (Writing, Speaking) and AI-written practice items. The browser sends only
  structured data; the server looks the item up, builds the prompt from the trainer's templates
  (`_content/toefl-prompts.ts` is generated from the prototype engine at build time,
  `_lib/ielts-prompts.ts`), checks login, pass and allowance, then calls Claude.

Secrets (Cloudflare dashboard): `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `VOUCHERS`, `SITE_PASSWORD`.

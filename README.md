# Chatbot Agent Omnichannel

Omnichannel chatbot SaaS for sales teams. The first production app lives in `apps/web` and uses Next.js with Supabase Auth/database.

## Current Build Track

- Web dashboard first, mobile app later.
- Supabase Auth with Google login and Email OTP.
- Workspace-based customer accounts.
- Facebook connection UI for manual token onboarding.
- Google Sheets inventory source UI prepared for OAuth and fixed-template sync.
- Chatbot core remains a contract until the existing chatbot engine is provided.

## Development

```bash
npm install
cp apps/web/.env.example apps/web/.env.local
npm run dev
```

Open `http://localhost:3000`.

## Existing Tools

The previous Messenger scaffold and tunnel labs remain in `doc_and_tool/` for reference and incremental migration.

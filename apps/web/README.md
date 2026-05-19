# Web App

Next.js SaaS dashboard for the Ominichannel Chatbot project.

## Setup

```bash
cp apps/web/.env.example apps/web/.env.local
npm run dev
```

Required Supabase values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Before storing platform tokens, generate:

```bash
openssl rand -base64 32
```

Use that value for `APP_SECRET_ENCRYPTION_KEY`.

## Supabase

Apply the initial schema in:

```text
supabase/migrations/202605110001_initial_saas.sql
```

Enable Google provider and Email OTP in Supabase Auth, then add this redirect URL:

```text
http://localhost:3000/auth/callback
```

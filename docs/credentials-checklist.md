# Credentials Checklist (Get These Now)

## 1) Twilio (required for inbound calls)

1. Create or log into Twilio Console: <https://console.twilio.com/>
2. Buy a voice-capable number (Phone Numbers → Manage → Buy a number).
3. Copy:
   - Account SID → `TWILIO_ACCOUNT_SID`
   - Auth Token → `TWILIO_AUTH_TOKEN`
   - Purchased number in E.164 format (e.g. `+33...`) → `TWILIO_PHONE_NUMBER`
4. Optional but recommended:
   - API Key SID + Secret (Account → API keys) → `TWILIO_API_KEY`, `TWILIO_API_SECRET`

## 2) OpenAI (required for Realtime voice)

1. Open platform dashboard: <https://platform.openai.com/>
2. Create API key with access to Realtime models.
3. Save as:
   - `OPENAI_API_KEY`

## 3) PostgreSQL (required for persistence)

Use any Postgres instance (local Docker, Neon, Supabase, RDS, etc.) and copy the connection string:

- `DATABASE_URL=postgresql://<user>:<pass>@<host>:<port>/<db>?schema=public`

## 4) Email provider (required for action-needed notifications)

Recommended for MVP: Resend.

1. Create account: <https://resend.com/>
2. Create API key:
   - `RESEND_API_KEY`
3. Add sender/from address:
   - `NOTIFICATION_FROM_EMAIL`
4. Add inbox for fallback notifications:
   - `NOTIFICATION_FALLBACK_TO_EMAIL`

## 5) Public webhook URL (required for Twilio callbacks to local dev)

When app is running on port 3000:

```bash
ngrok http 3000
```

Copy the HTTPS URL and set:

- `TWILIO_WEBHOOK_BASE_URL=https://<ngrok-subdomain>.ngrok-free.app`

Then configure Twilio Voice webhook URL:

- `https://<ngrok-subdomain>.ngrok-free.app/api/twilio/voice`

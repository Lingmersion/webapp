# Multi-Tenant AI Voice Receptionist SaaS (MVP)

This repository is being built as a multi-tenant AI voice receptionist platform.
Tenant #1 is Lingmersion, but tenant behavior must stay data/config-driven.

## Current status

- Project rules loaded from `.cursor/rules/voice-receptionist.mdc`
- Phase 2 foundation in progress:
  - Next.js + TypeScript scaffold
  - Prisma schema for tenant-scoped core entities
  - Lingmersion seed placeholders in `prisma/seed.ts`
  - Credentials template in `.env.example`
- Phase 3 webhook scaffold complete:
  - Twilio voice webhook route at `POST /api/twilio/voice`
  - Trial-safe TwiML flow via `POST /api/twilio/voice/trial-router`
  - Production `<Connect><Stream>` path is implemented but gated by `TWILIO_TRIAL_MODE`

## Key architecture choices

- Services/departments are tenant-configured via `TenantService.code` (string),
  not a global enum.
- Calls reference a tenant service record via `Call.detectedServiceId`.
- `Call` and `Action` remain separate entities for post-call workflows.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment template:

   ```bash
   cp .env.example .env
   ```

3. Set required credentials in `.env` (see `docs/credentials-checklist.md`).

4. Generate Prisma client:

   ```bash
   npm run db:generate
   ```

5. Apply schema to your database:

   ```bash
   npm run db:push
   ```

6. Seed tenant placeholder configuration:

   ```bash
   npm run db:seed
   ```

7. Run the app:

   ```bash
   npm run dev
   ```

## Trial-safe local telephony checks

With `TWILIO_TRIAL_MODE=true`, inbound call handling stays on trial-compatible
TwiML (`<Say>` + `<Gather>`) and avoids blocked trial features.

1. Start app:

   ```bash
   npm run dev
   ```

2. Simulate inbound webhook:

   ```bash
   curl -s -X POST "http://localhost:3000/api/twilio/voice" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     --data "To=%2B33100000000&From=%2B33612345678&CallSid=CA_LOCAL_INBOUND"
   ```

3. Simulate service classification callback:

   ```bash
   curl -s -X POST "http://localhost:3000/api/twilio/voice/trial-router" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     --data "To=%2B33100000000&CallSid=CA_LOCAL_CLASSIFY&Digits=2&SpeechResult=sales"
   ```

4. Validate bridge mapping smoke test:

   ```bash
   npm run test:bridge-events
   ```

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
  - TwiML hello-world style response for inbound-call validation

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

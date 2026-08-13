# Phase 3 Status (Credential-Free Progress)

Phase 3 requires a Twilio webhook endpoint that can answer an inbound call with
valid TwiML. Trial-safe endpoints implemented:

- `POST /api/twilio/voice`
- `POST /api/twilio/voice/trial-router`

## What works without Twilio credentials

- The webhook route accepts Twilio form fields (`To`, `From`, `CallSid`).
- It attempts tenant resolution by called number (`To`).
- It returns valid TwiML with a short spoken greeting.
- In trial mode (`TWILIO_TRIAL_MODE=true`), it uses `<Gather>` to capture
  speech/DTMF and routes classification to `trial-router`.
- It emits lifecycle logs:
  - `call_received`
  - `tenant_resolve_attempted`
  - `tenant_resolved` or `tenant_not_found`
  - `twiml_response_generated`
  - `service_selected`

## What remains blocked until credentials/external setup

- None for basic inbound webhook/TwiML flow.
- Advanced realtime and transfer capabilities are listed in
  `docs/twilio-trial-blockers.md`.

## Local verification command

After `npm run dev`:

```bash
curl -s -X POST "http://localhost:3000/api/twilio/voice" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  --data "To=%2B33100000000&From=%2B33612345678&CallSid=CA_TEST_123"
```

Expected response: XML TwiML with `<Say>...</Say>` and `<Hangup/>`.

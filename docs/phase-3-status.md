# Phase 3 Status (Credential-Free Progress)

Phase 3 requires a Twilio webhook endpoint that can answer an inbound call with
valid TwiML. This has been implemented at:

- `POST /api/twilio/voice`

## What works without Twilio credentials

- The webhook route accepts Twilio form fields (`To`, `From`, `CallSid`).
- It attempts tenant resolution by called number (`To`).
- It returns valid TwiML with a short spoken greeting and hangup.
- It emits lifecycle logs:
  - `call_received`
  - `tenant_resolve_attempted`
  - `tenant_resolved` or `tenant_not_found`
  - `twiml_response_generated`

## What remains blocked until credentials/external setup

- Connecting a real Twilio number to this webhook.
- Validating an actual phone call end-to-end.

## Local verification command

After `npm run dev`:

```bash
curl -s -X POST "http://localhost:3000/api/twilio/voice" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  --data "To=%2B33100000000&From=%2B33612345678&CallSid=CA_TEST_123"
```

Expected response: XML TwiML with `<Say>...</Say>` and `<Hangup/>`.

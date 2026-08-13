# Twilio Trial vs Paid — What Is Blocked

This project keeps the production architecture (`<Connect><Stream>` and
`CHECK_HUMAN_FIRST` transfer with `<Dial><Number>`) but supports trial-safe
testing paths.

## Tested on trial/local now

- Inbound Twilio webhook endpoint:
  - `POST /api/twilio/voice`
- Trial-safe call flow using `<Say>` + `<Gather>`:
  - `POST /api/twilio/voice/trial-router`
- Basic service classification from speech/DTMF against tenant-configured
  service codes.
- Local bridge mapping logic smoke test:
  - `npm run test:bridge-events`

## Implemented but not live-testable on Twilio trial

1. **Media Streams realtime voice bridge**
   - Production path returns `<Connect><Stream .../>`.
   - Standalone WS bridge server implemented:
     - `npm run media-bridge:dev`
   - Blocker: Twilio trial account does not allow `<Stream>`.

2. **CHECK_HUMAN_FIRST transfer with `<Dial><Number>`**
   - Architecture routes implemented:
     - `POST /api/twilio/voice/escalate-check-human`
     - `POST /api/twilio/voice/transfer-status`
   - Blocker: Twilio trial account does not allow `<Dial><Number>`.

## Exactly what remains blocked by trial for final end-to-end demo

- Real-time two-way phone audio over Twilio Media Streams ↔ OpenAI Realtime.
- Human escalation phone transfer acceptance/decline through real `<Dial><Number>`.

Once account capabilities permit `<Stream>` and `<Dial><Number>`, these paths
can be activated by setting:

- `TWILIO_TRIAL_MODE=false`
- `TWILIO_WEBHOOK_BASE_URL=https://<public-host>`

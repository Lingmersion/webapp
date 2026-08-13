# MVP Build Phases

## MUST BUILD TODAY

1. Phase 1 — Inspect repo, finalize architecture and Prisma schema.
2. Phase 2 — Tenant model and Lingmersion seed config with placeholders only.
3. Phase 3 — Twilio number receives inbound call (hello world TwiML).
4. Phase 4 — Bridge Twilio Media Streams to OpenAI Realtime with stable two-way speech.
5. Phase 5 — Bilingual behavior (FR/EN) with in-call language switching and tenant knowledge lookup.
6. Phase 6 — Intent/service classification.
7. Phase 7 — Persist call, transcript, and summary to Postgres.
8. Phase 8 — Structured post-call action generation and server validation.
9. Phase 9 — Minimal dashboard (calls list + call detail).
10. Phase 10 — Action-required email notification.
11. Phase 11 — CHECK_HUMAN_FIRST escalation with transfer and take-message fallback.
12. Phase 12 — End-to-end scenario testing and fixes:
   - bilingual language switching
   - sales lead
   - booking flow
   - complaint flow
   - unknown answer escalation path
   - human accepts transfer
   - human unavailable, message fallback
   - dashboard/action/email verification

## POST-MVP

- Billing/subscriptions
- Advanced onboarding and permissions
- Multi-provider CRM/calendar expansion
- Advanced analytics and reporting
- Advanced knowledge ingestion and retrieval pipeline

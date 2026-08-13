type LifecycleEvent =
  | "call_received"
  | "tenant_resolve_attempted"
  | "tenant_resolved"
  | "tenant_not_found"
  | "tenant_resolution_failed"
  | "twiml_response_generated"
  | "service_selected"
  | "realtime_bridge_connected"
  | "realtime_bridge_failed"
  | "transfer_attempted"
  | "transfer_completed";

type LifecyclePayload = Record<string, unknown>;

export function logLifecycleEvent(event: LifecycleEvent, payload: LifecyclePayload) {
  const log = {
    at: new Date().toISOString(),
    event,
    payload
  };

  console.log(JSON.stringify(log));
}

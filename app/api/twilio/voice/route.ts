import { NextResponse } from "next/server";

import { logLifecycleEvent } from "@/modules/logging/lifecycle-logger";
import { safeResolveTenantByPhoneNumber } from "@/modules/tenants/tenant-service";
import {
  buildProductionRealtimeTwiml,
  buildTrialInboundTwiml,
  toWebSocketUrl
} from "@/modules/telephony/twiml-builder";

export const runtime = "nodejs";

function isTrue(value: string | undefined, defaultValue: boolean) {
  if (!value) {
    return defaultValue;
  }
  return value.toLowerCase() === "true";
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const to = String(formData.get("To") ?? "");
  const from = String(formData.get("From") ?? "");
  const callSid = String(formData.get("CallSid") ?? "");

  logLifecycleEvent("call_received", {
    callSid,
    from,
    to
  });

  logLifecycleEvent("tenant_resolve_attempted", { to });

  const tenant = to ? await safeResolveTenantByPhoneNumber(to) : null;
  if (tenant) {
    logLifecycleEvent("tenant_resolved", {
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      callSid
    });
  } else {
    logLifecycleEvent("tenant_not_found", {
      to,
      callSid
    });
  }

  const language = tenant?.defaultLanguage === "fr" ? "fr-FR" : "en-US";
  const twilioTrialMode = isTrue(process.env.TWILIO_TRIAL_MODE, true);

  const twiml = twilioTrialMode
    ? buildTrialInboundTwiml({
        greeting:
          language === "fr-FR"
            ? `Bonjour, vous êtes bien chez ${tenant?.name ?? "notre équipe"}.`
            : `Hello, you have reached ${tenant?.name ?? "our team"}.`,
        language,
        gatherActionPath: "/api/twilio/voice/trial-router"
      })
    : buildProductionRealtimeTwiml({
        language,
        greeting:
          language === "fr-FR"
            ? "Un instant, je vous mets en relation avec notre réceptionniste IA."
            : "One moment while I connect you to our AI receptionist.",
        streamUrl: toWebSocketUrl(
          process.env.TWILIO_WEBHOOK_BASE_URL ?? "http://localhost:3001",
          "/api/media-stream"
        )
      });

  logLifecycleEvent("twiml_response_generated", {
    callSid,
    language,
    tenantId: tenant?.id ?? null,
    twilioTrialMode
  });

  return new NextResponse(twiml, {
    status: 200,
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

import { NextResponse } from "next/server";

import { logLifecycleEvent } from "@/modules/logging/lifecycle-logger";
import { safeResolveTenantByPhoneNumber } from "@/modules/tenants/tenant-service";

export const runtime = "nodejs";

function xmlEscape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function buildPhase3Twiml({
  greeting,
  followUp,
  language
}: {
  greeting: string;
  followUp: string;
  language: "fr-FR" | "en-US";
}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="${language}">${xmlEscape(greeting)}</Say>
  <Pause length="1"/>
  <Say voice="alice" language="${language}">${xmlEscape(followUp)}</Say>
  <Hangup/>
</Response>`;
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
  const businessName = tenant?.name ?? "our team";
  const greeting =
    language === "fr-FR"
      ? `Bonjour, vous êtes bien chez ${businessName}.`
      : `Hello, you have reached ${businessName}.`;
  const followUp =
    language === "fr-FR"
      ? "Merci de votre appel. Notre réceptionniste IA sera activée à la prochaine phase."
      : "Thank you for your call. Our AI receptionist will be activated in the next phase.";

  const twiml = buildPhase3Twiml({ greeting, followUp, language });

  logLifecycleEvent("twiml_response_generated", {
    callSid,
    language,
    tenantId: tenant?.id ?? null
  });

  return new NextResponse(twiml, {
    status: 200,
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

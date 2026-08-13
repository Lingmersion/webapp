import { NextResponse } from "next/server";

import { logLifecycleEvent } from "@/modules/logging/lifecycle-logger";
import { buildTakeMessageFallbackTwiml } from "@/modules/telephony/twiml-builder";
import { safeResolveTenantByPhoneNumber } from "@/modules/tenants/tenant-service";

export const runtime = "nodejs";

function buildCompletedTransferTwiml(language: "fr-FR" | "en-US") {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="${language}">
    ${
      language === "fr-FR"
        ? "Transfert confirmé. Merci pour votre appel."
        : "Transfer confirmed. Thank you for your call."
    }
  </Say>
  <Hangup/>
</Response>`;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const callSid = String(formData.get("CallSid") ?? "");
  const dialCallStatus = String(formData.get("DialCallStatus") ?? "");
  const to = String(formData.get("To") ?? "");
  const tenant = to ? await safeResolveTenantByPhoneNumber(to) : null;
  const language = tenant?.defaultLanguage === "fr" ? "fr-FR" : "en-US";

  logLifecycleEvent("transfer_completed", {
    callSid,
    dialCallStatus,
    tenantId: tenant?.id ?? null
  });

  const transferSucceeded = dialCallStatus === "completed";
  const twiml = transferSucceeded
    ? buildCompletedTransferTwiml(language)
    : buildTakeMessageFallbackTwiml(language);

  return new NextResponse(twiml, {
    status: 200,
    headers: { "Content-Type": "text/xml; charset=utf-8" }
  });
}

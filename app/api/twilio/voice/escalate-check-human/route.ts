import { NextResponse } from "next/server";

import { logLifecycleEvent } from "@/modules/logging/lifecycle-logger";
import {
  buildCheckHumanFirstTransferTwiml,
  buildTakeMessageFallbackTwiml
} from "@/modules/telephony/twiml-builder";
import { safeResolveTenantByPhoneNumber } from "@/modules/tenants/tenant-service";

export const runtime = "nodejs";

function isTrialMode() {
  return (process.env.TWILIO_TRIAL_MODE ?? "true").toLowerCase() === "true";
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const to = String(formData.get("To") ?? "");
  const callSid = String(formData.get("CallSid") ?? "");
  const tenant = to ? await safeResolveTenantByPhoneNumber(to) : null;
  const language = tenant?.defaultLanguage === "fr" ? "fr-FR" : "en-US";

  const targetNumber =
    tenant?.escalationPhone ??
    process.env.LINGMERSION_ESCALATION_PHONE ??
    process.env.TWILIO_HUMAN_ESCALATION_PHONE ??
    "";

  logLifecycleEvent("transfer_attempted", {
    callSid,
    tenantId: tenant?.id ?? null,
    targetNumberConfigured: Boolean(targetNumber),
    trialMode: isTrialMode()
  });

  const twiml =
    isTrialMode() || !targetNumber
      ? buildTakeMessageFallbackTwiml(language)
      : buildCheckHumanFirstTransferTwiml({
          language,
          targetNumber,
          statusCallbackPath: "/api/twilio/voice/transfer-status"
        });

  return new NextResponse(twiml, {
    status: 200,
    headers: { "Content-Type": "text/xml; charset=utf-8" }
  });
}

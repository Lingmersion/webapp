import { NextResponse } from "next/server";

import { classifyServiceFromTrialInput } from "@/modules/classification/service-classifier";
import { logLifecycleEvent } from "@/modules/logging/lifecycle-logger";
import { buildTrialServiceReplyTwiml } from "@/modules/telephony/twiml-builder";
import {
  listTenantServices,
  safeResolveTenantByPhoneNumber
} from "@/modules/tenants/tenant-service";

export const runtime = "nodejs";

const FALLBACK_SERVICES: Array<{ code: string; displayName: string }> = [
  { code: "GENERAL_INFORMATION", displayName: "General Information" },
  { code: "SALES", displayName: "Sales" },
  { code: "BOOKING", displayName: "Booking" },
  { code: "COMPLAINT", displayName: "Complaint" },
  { code: "HUMAN_REQUEST", displayName: "Human Request" }
];

export async function POST(request: Request) {
  const formData = await request.formData();
  const to = String(formData.get("To") ?? "");
  const callSid = String(formData.get("CallSid") ?? "");
  const digits = String(formData.get("Digits") ?? "");
  const speechResult = String(formData.get("SpeechResult") ?? "");

  const tenant = to ? await safeResolveTenantByPhoneNumber(to) : null;
  const language = tenant?.defaultLanguage === "fr" ? "fr-FR" : "en-US";

  if (!tenant) {
    const fallbackCode = classifyServiceFromTrialInput({
      speechText: speechResult,
      digits,
      availableServiceCodes: FALLBACK_SERVICES.map((service) => service.code)
    });
    const fallbackService =
      FALLBACK_SERVICES.find((service) => service.code === fallbackCode) ?? null;

    const twiml = buildTrialServiceReplyTwiml({
      language,
      serviceDisplayName: fallbackService?.displayName ?? null,
      serviceCode: fallbackService?.code ?? null,
      fallback: !fallbackService
    });

    logLifecycleEvent("service_selected", {
      callSid,
      tenantFound: false,
      usedFallbackServiceCatalog: true,
      serviceCode: fallbackService?.code ?? null,
      classifierInput: {
        digits,
        speechResult
      }
    });

    return new NextResponse(twiml, {
      status: 200,
      headers: { "Content-Type": "text/xml; charset=utf-8" }
    });
  }

  const services = await listTenantServices(tenant.id);
  const serviceCode = classifyServiceFromTrialInput({
    speechText: speechResult,
    digits,
    availableServiceCodes: services.map((service) => service.code)
  });

  const matchedService = services.find((service) => service.code === serviceCode) ?? null;
  const twiml = buildTrialServiceReplyTwiml({
    language,
    serviceDisplayName: matchedService?.displayName ?? null,
    serviceCode: matchedService?.code ?? null,
    fallback: !matchedService
  });

  logLifecycleEvent("service_selected", {
    callSid,
    tenantId: tenant.id,
    serviceCode: matchedService?.code ?? null,
    serviceDisplayName: matchedService?.displayName ?? null,
    classifierInput: {
      digits,
      speechResult
    }
  });

  return new NextResponse(twiml, {
    status: 200,
    headers: { "Content-Type": "text/xml; charset=utf-8" }
  });
}

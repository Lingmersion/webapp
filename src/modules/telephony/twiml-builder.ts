function xmlEscape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function xmlSay(text: string, language: "fr-FR" | "en-US") {
  return `<Say voice="alice" language="${language}">${xmlEscape(text)}</Say>`;
}

function normalizePath(path: string) {
  return path.startsWith("/") ? path : `/${path}`;
}

export function toWebSocketUrl(baseUrl: string, path: string) {
  const url = new URL(normalizePath(path), baseUrl);
  if (url.protocol === "https:") {
    url.protocol = "wss:";
  } else if (url.protocol === "http:") {
    url.protocol = "ws:";
  }
  return url.toString();
}

export function buildTrialInboundTwiml({
  greeting,
  language,
  gatherActionPath
}: {
  greeting: string;
  language: "fr-FR" | "en-US";
  gatherActionPath: string;
}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${xmlSay(greeting, language)}
  <Pause length="1"/>
  <Gather input="speech dtmf" timeout="4" speechTimeout="auto" numDigits="1" method="POST" action="${xmlEscape(normalizePath(gatherActionPath))}">
    ${
      language === "fr-FR"
        ? xmlSay(
            "Dites brièvement votre demande, ou tapez 1 informations, 2 ventes, 3 réservation, 4 réclamation, 0 humain.",
            language
          )
        : xmlSay(
            "Please say your request briefly, or press 1 information, 2 sales, 3 booking, 4 complaint, 0 human.",
            language
          )
    }
  </Gather>
  ${
    language === "fr-FR"
      ? xmlSay(
          "Je n'ai pas entendu de réponse. Merci de rappeler dans quelques instants.",
          language
        )
      : xmlSay("I did not hear a response. Please call back in a moment.", language)
  }
  <Hangup/>
</Response>`;
}

export function buildTrialServiceReplyTwiml({
  language,
  serviceDisplayName,
  serviceCode,
  fallback
}: {
  language: "fr-FR" | "en-US";
  serviceDisplayName: string | null;
  serviceCode: string | null;
  fallback: boolean;
}) {
  if (fallback) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${
    language === "fr-FR"
      ? xmlSay(
          "Merci. Je n'ai pas pu classifier votre demande sur ce mode d'essai. Un suivi humain est requis.",
          language
        )
      : xmlSay(
          "Thank you. I could not classify your request in this trial mode. A human follow-up is required.",
          language
        )
  }
  <Hangup/>
</Response>`;
  }

  const serviceLabel = serviceDisplayName ?? serviceCode ?? "UNKNOWN_SERVICE";
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${
    language === "fr-FR"
      ? xmlSay(`Merci. Demande classée: ${serviceLabel}.`, language)
      : xmlSay(`Thank you. Request classified as: ${serviceLabel}.`, language)
  }
  ${
    language === "fr-FR"
      ? xmlSay(
          "Ce mode d'essai valide la réception des appels et la classification basique. La conversation IA complète est activée en phase suivante.",
          language
        )
      : xmlSay(
          "This trial flow validates inbound calling and basic classification. Full AI conversation is enabled in the next phase.",
          language
        )
  }
  <Hangup/>
</Response>`;
}

export function buildProductionRealtimeTwiml({
  language,
  greeting,
  streamUrl
}: {
  language: "fr-FR" | "en-US";
  greeting: string;
  streamUrl: string;
}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${xmlSay(greeting, language)}
  <Connect>
    <Stream url="${xmlEscape(streamUrl)}"/>
  </Connect>
</Response>`;
}

export function buildCheckHumanFirstTransferTwiml({
  language,
  targetNumber,
  statusCallbackPath
}: {
  language: "fr-FR" | "en-US";
  targetNumber: string;
  statusCallbackPath: string;
}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${
    language === "fr-FR"
      ? xmlSay("Tentative de transfert vers un agent humain.", language)
      : xmlSay("Attempting transfer to a human agent.", language)
  }
  <Dial timeout="18" action="${xmlEscape(normalizePath(statusCallbackPath))}" method="POST">
    <Number>${xmlEscape(targetNumber)}</Number>
  </Dial>
  ${
    language === "fr-FR"
      ? xmlSay(
          "Aucun agent n'est disponible. Nous prenons votre message.",
          language
        )
      : xmlSay("No agent is available. We will take your message.", language)
  }
  <Record maxLength="90" playBeep="true"/>
  <Hangup/>
</Response>`;
}

export function buildTakeMessageFallbackTwiml(language: "fr-FR" | "en-US") {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${
    language === "fr-FR"
      ? xmlSay(
          "Aucun agent n'est disponible. Merci de laisser votre message après le bip.",
          language
        )
      : xmlSay(
          "No agent is available. Please leave your message after the beep.",
          language
        )
  }
  <Record maxLength="90" playBeep="true"/>
  <Hangup/>
</Response>`;
}

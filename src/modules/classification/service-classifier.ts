type ClassificationInput = {
  speechText: string;
  digits: string;
  availableServiceCodes: string[];
};

const KEYWORD_MAP: Array<{ code: string; keywords: string[] }> = [
  { code: "GENERAL_INFORMATION", keywords: ["information", "info", "hours", "horaire"] },
  { code: "SALES", keywords: ["sales", "vente", "acheter", "pricing", "price", "devis"] },
  { code: "BOOKING", keywords: ["booking", "book", "reservation", "réservation", "rdv", "appointment"] },
  { code: "COMPLAINT", keywords: ["complaint", "reclamation", "réclamation", "problem", "issue"] },
  { code: "HUMAN_REQUEST", keywords: ["human", "person", "agent", "humain", "conseiller"] }
];

const DIGIT_CODE_MAP: Record<string, string> = {
  "0": "HUMAN_REQUEST",
  "1": "GENERAL_INFORMATION",
  "2": "SALES",
  "3": "BOOKING",
  "4": "COMPLAINT"
};

export function classifyServiceFromTrialInput({
  speechText,
  digits,
  availableServiceCodes
}: ClassificationInput): string | null {
  const normalizedCodes = new Set(availableServiceCodes.map((code) => code.toUpperCase()));

  const fromDigits = DIGIT_CODE_MAP[digits.trim()];
  if (fromDigits && normalizedCodes.has(fromDigits)) {
    return fromDigits;
  }

  const normalizedSpeech = speechText.trim().toLowerCase();
  if (!normalizedSpeech) {
    return null;
  }

  for (const mapping of KEYWORD_MAP) {
    if (!normalizedCodes.has(mapping.code)) {
      continue;
    }
    if (mapping.keywords.some((keyword) => normalizedSpeech.includes(keyword))) {
      return mapping.code;
    }
  }

  return null;
}

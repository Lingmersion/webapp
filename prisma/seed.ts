import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const lingmersionServices = [
  {
    code: "GENERAL_INFORMATION",
    displayName: "General Information",
    description: "General business questions and basic company information."
  },
  {
    code: "SALES",
    displayName: "Sales",
    description: "Lead qualification and sales enquiries."
  },
  {
    code: "BOOKING",
    displayName: "Booking",
    description: "Booking and appointment requests."
  },
  {
    code: "COMPLAINT",
    displayName: "Complaint",
    description: "Customer complaints requiring careful handling."
  },
  {
    code: "HUMAN_REQUEST",
    displayName: "Human Request",
    description: "Caller explicitly requests a human."
  }
];

const agentProfiles = [
  {
    key: "RECEPTION_ROUTER",
    displayName: "Reception Router",
    systemInstructions:
      "Greet callers politely, detect language (French/English), classify intent, and route to the right service or escalation path.",
    allowedToolsJson: ["knowledge_lookup", "classify_service", "escalate_human"],
    escalationRulesJson: {
      unknownAnswer: "ESCALATE_OR_TAKE_MESSAGE",
      sensitiveOperation: "REQUIRE_HUMAN"
    }
  },
  {
    key: "SALES_BOOKING",
    displayName: "Sales and Booking",
    systemInstructions:
      "Handle sales and booking requests, capture caller details, and never invent pricing/policy details missing from knowledge.",
    allowedToolsJson: ["knowledge_lookup", "capture_lead", "create_action"],
    escalationRulesJson: {
      unavailableInfo: "CREATE_FOLLOW_UP"
    }
  },
  {
    key: "SUPPORT_COMPLAINTS",
    displayName: "Support and Complaints",
    systemInstructions:
      "Handle support and complaint conversations empathetically without unauthorized promises, refunds, or legal admissions.",
    allowedToolsJson: ["knowledge_lookup", "create_action", "escalate_human"],
    escalationRulesJson: {
      compensationRequested: "REQUIRE_HUMAN"
    }
  }
];

const knowledgePlaceholders = [
  {
    title: "Business Hours",
    language: "fr",
    content:
      "À compléter: horaires officiels de Lingmersion. L'agent doit indiquer qu'il ne dispose pas de cette information si elle n'est pas fournie.",
    sourceType: "manual",
    tags: ["hours", "operations"]
  },
  {
    title: "Business Hours",
    language: "en",
    content:
      "To be provided: official Lingmersion business hours. If missing, the agent must transparently state the information is unavailable.",
    sourceType: "manual",
    tags: ["hours", "operations"]
  }
];

async function seedLingmersionTenant() {
  const tenant = await prisma.tenant.upsert({
    where: { slug: "lingmersion" },
    update: {
      name: "Lingmersion",
      defaultLanguage: "fr",
      fallbackLanguage: "en",
      timezone: "Europe/Paris",
      escalationMode: "CHECK_HUMAN_FIRST",
      escalationPhone: process.env.LINGMERSION_ESCALATION_PHONE ?? null,
      notificationEmail:
        process.env.LINGMERSION_NOTIFICATION_EMAIL ?? "reception@lingmersion.example"
    },
    create: {
      slug: "lingmersion",
      name: "Lingmersion",
      defaultLanguage: "fr",
      fallbackLanguage: "en",
      timezone: "Europe/Paris",
      escalationMode: "CHECK_HUMAN_FIRST",
      escalationPhone: process.env.LINGMERSION_ESCALATION_PHONE ?? null,
      notificationEmail:
        process.env.LINGMERSION_NOTIFICATION_EMAIL ?? "reception@lingmersion.example"
    }
  });

  const tenantPhoneNumber = process.env.LINGMERSION_TWILIO_NUMBER ?? "+33100000000";
  await prisma.tenantPhoneNumber.upsert({
    where: { e164Number: tenantPhoneNumber },
    update: {
      tenantId: tenant.id,
      label: "Lingmersion Main Line",
      active: true
    },
    create: {
      tenantId: tenant.id,
      e164Number: tenantPhoneNumber,
      label: "Lingmersion Main Line",
      active: true
    }
  });

  await prisma.tenantService.updateMany({
    where: {
      tenantId: tenant.id,
      code: { notIn: lingmersionServices.map((service) => service.code) }
    },
    data: { enabled: false }
  });

  for (const service of lingmersionServices) {
    await prisma.tenantService.upsert({
      where: {
        tenantId_code: {
          tenantId: tenant.id,
          code: service.code
        }
      },
      update: {
        displayName: service.displayName,
        description: service.description,
        enabled: true
      },
      create: {
        tenantId: tenant.id,
        code: service.code,
        displayName: service.displayName,
        description: service.description,
        enabled: true
      }
    });
  }

  for (const profile of agentProfiles) {
    await prisma.agentProfile.upsert({
      where: {
        tenantId_key: {
          tenantId: tenant.id,
          key: profile.key
        }
      },
      update: {
        displayName: profile.displayName,
        systemInstructions: profile.systemInstructions,
        allowedToolsJson: profile.allowedToolsJson,
        escalationRulesJson: profile.escalationRulesJson,
        active: true
      },
      create: {
        tenantId: tenant.id,
        key: profile.key,
        displayName: profile.displayName,
        systemInstructions: profile.systemInstructions,
        allowedToolsJson: profile.allowedToolsJson,
        escalationRulesJson: profile.escalationRulesJson,
        active: true
      }
    });
  }

  for (const item of knowledgePlaceholders) {
    await prisma.knowledgeItem.upsert({
      where: {
        tenantId_title_language: {
          tenantId: tenant.id,
          title: item.title,
          language: item.language
        }
      },
      update: {
        content: item.content,
        sourceType: item.sourceType,
        tags: item.tags,
        active: true
      },
      create: {
        tenantId: tenant.id,
        title: item.title,
        language: item.language,
        content: item.content,
        sourceType: item.sourceType,
        tags: item.tags,
        active: true
      }
    });
  }

  console.log("Seeded tenant:", tenant.slug);
}

async function main() {
  await seedLingmersionTenant();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { prisma } from "@/lib/prisma";

function hasDatabaseConfig() {
  return Boolean(process.env.DATABASE_URL);
}

export async function resolveTenantByPhoneNumber(toPhoneNumber: string) {
  if (!hasDatabaseConfig()) {
    return null;
  }

  const phoneNumber = await prisma.tenantPhoneNumber.findUnique({
    where: { e164Number: toPhoneNumber },
    include: {
      tenant: {
        include: {
          services: {
            where: { enabled: true },
            orderBy: { displayName: "asc" }
          },
          agentProfiles: {
            where: { active: true }
          }
        }
      }
    }
  });

  return phoneNumber?.tenant ?? null;
}

export async function listTenantServices(tenantId: string) {
  if (!hasDatabaseConfig()) {
    return [];
  }

  return prisma.tenantService.findMany({
    where: { tenantId, enabled: true },
    orderBy: { displayName: "asc" }
  });
}

export async function getTenantServiceByCode(tenantId: string, code: string) {
  if (!hasDatabaseConfig()) {
    return null;
  }

  return prisma.tenantService.findUnique({
    where: {
      tenantId_code: {
        tenantId,
        code
      }
    }
  });
}

export async function safeResolveTenantByPhoneNumber(toPhoneNumber: string) {
  try {
    return await resolveTenantByPhoneNumber(toPhoneNumber);
  } catch {
    return null;
  }
}

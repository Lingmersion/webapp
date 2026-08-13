import { prisma } from "@/lib/prisma";

export async function resolveTenantByPhoneNumber(toPhoneNumber: string) {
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
  return prisma.tenantService.findMany({
    where: { tenantId, enabled: true },
    orderBy: { displayName: "asc" }
  });
}

export async function safeResolveTenantByPhoneNumber(toPhoneNumber: string) {
  try {
    return await resolveTenantByPhoneNumber(toPhoneNumber);
  } catch {
    return null;
  }
}

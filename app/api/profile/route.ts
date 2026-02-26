import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/response";
import { prisma } from "@/lib/prisma";
import { updateProfileSchema, validateThemeForPlan } from "@/lib/validation/schemas";
import { canUse } from "@/lib/features";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const profile = await prisma.profile.findUnique({
    where: { id: user.profile.id },
    include: { links: { orderBy: { order: "asc" } } }
  });

  return ok(profile);
}

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const parsed = updateProfileSchema.safeParse(await req.json());
  if (!parsed.success) return fail("VALIDATION_ERROR", parsed.error.issues[0]?.message || "Dados inválidos", 422);

  try {
    validateThemeForPlan(user.profile, parsed.data.themeConfig);
  } catch (error) {
    return fail("PLAN_GATED", (error as Error).message, 403);
  }

  const brandingEnabled = canUse(user.profile, "removeBranding")
    ? parsed.data.brandingEnabled ?? user.profile.brandingEnabled
    : true;

  const updated = await prisma.profile.update({
    where: { id: user.profile.id },
    data: {
      displayName: parsed.data.displayName,
      bio: parsed.data.bio,
      avatarUrl: parsed.data.avatarUrl,
      themeConfig: parsed.data.themeConfig,
      brandingEnabled
    }
  });

  return ok(updated);
}

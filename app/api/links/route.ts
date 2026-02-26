import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/response";
import { prisma } from "@/lib/prisma";
import { createLinkSchema } from "@/lib/validation/schemas";
import { canUse } from "@/lib/features";
import { assertLinkLimit } from "@/lib/links/service";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const parsed = createLinkSchema.safeParse(await req.json());
  if (!parsed.success) return fail("VALIDATION_ERROR", parsed.error.issues[0]?.message || "Dados inválidos", 422);

  const count = await prisma.link.count({ where: { profileId: user.profile.id } });
  try {
    assertLinkLimit(user.profile, count);
  } catch (error) {
    return fail("PLAN_LIMIT", (error as Error).message, 403);
  }

  if ((parsed.data.scheduleStart || parsed.data.scheduleEnd) && !canUse(user.profile, "scheduling")) {
    return fail("PLAN_GATED", "Agendamento disponível apenas no plano PRO.", 403);
  }

  const link = await prisma.link.create({
    data: {
      profileId: user.profile.id,
      title: parsed.data.title,
      url: parsed.data.url,
      icon: parsed.data.icon,
      styleConfig: parsed.data.styleConfig,
      isActive: parsed.data.isActive ?? true,
      opensInNewTab: parsed.data.opensInNewTab ?? true,
      order: count,
      scheduleStart: parsed.data.scheduleStart ? new Date(parsed.data.scheduleStart) : null,
      scheduleEnd: parsed.data.scheduleEnd ? new Date(parsed.data.scheduleEnd) : null
    }
  });

  return ok(link, 201);
}

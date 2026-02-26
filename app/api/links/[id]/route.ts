import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/response";
import { prisma } from "@/lib/prisma";
import { createLinkSchema } from "@/lib/validation/schemas";
import { canUse } from "@/lib/features";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const parsed = createLinkSchema.partial().safeParse(await req.json());
  if (!parsed.success) return fail("VALIDATION_ERROR", parsed.error.issues[0]?.message || "Dados inválidos", 422);

  const link = await prisma.link.findUnique({ where: { id: params.id } });
  if (!link || link.profileId !== user.profile.id) return fail("NOT_FOUND", "Link não encontrado.", 404);

  if ((parsed.data.scheduleStart || parsed.data.scheduleEnd) && !canUse(user.profile, "scheduling")) {
    return fail("PLAN_GATED", "Agendamento disponível apenas no plano PRO.", 403);
  }

  const updated = await prisma.link.update({
    where: { id: link.id },
    data: {
      ...parsed.data,
      scheduleStart: parsed.data.scheduleStart ? new Date(parsed.data.scheduleStart) : null,
      scheduleEnd: parsed.data.scheduleEnd ? new Date(parsed.data.scheduleEnd) : null
    }
  });

  return ok(updated);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const link = await prisma.link.findUnique({ where: { id: params.id } });
  if (!link || link.profileId !== user.profile.id) return fail("NOT_FOUND", "Link não encontrado.", 404);

  await prisma.link.delete({ where: { id: link.id } });
  return ok({ deleted: true });
}

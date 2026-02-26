import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/response";
import { prisma } from "@/lib/prisma";
import { reorderSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const parsed = reorderSchema.safeParse(await req.json());
  if (!parsed.success) return fail("VALIDATION_ERROR", "Ordem inválida", 422);

  const links = await prisma.link.findMany({ where: { profileId: user.profile.id } });
  const allowed = new Set(links.map((l) => l.id));
  for (const id of parsed.data.ids) {
    if (!allowed.has(id)) return fail("FORBIDDEN", "Você só pode ordenar seus próprios links.", 403);
  }

  await prisma.$transaction(parsed.data.ids.map((id, index) => prisma.link.update({ where: { id }, data: { order: index } })));
  return ok({ reordered: true });
}

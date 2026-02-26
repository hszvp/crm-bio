import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/response";
import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/features";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const themes = await prisma.themePreset.findMany({
    where: canUse(user.profile, "proThemes") ? {} : { isPro: false },
    orderBy: { name: "asc" }
  });

  return ok(themes);
}

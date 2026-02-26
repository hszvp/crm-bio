import { cookies, headers } from "next/headers";
import { fail, ok } from "@/lib/response";
import { prisma } from "@/lib/prisma";
import { trackViewSchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/rate-limit/memory";

export async function POST(req: Request) {
  const ip = headers().get("x-forwarded-for") || "anon";
  if (!checkRateLimit(`view:${ip}`, 30, 60_000)) return fail("RATE_LIMIT", "Muitas requisições. Tente novamente em breve.", 429);

  const parsed = trackViewSchema.safeParse(await req.json());
  if (!parsed.success) return fail("VALIDATION_ERROR", "Dados de tracking inválidos", 422);

  const key = `bio-view-${parsed.data.username}`;
  if (cookies().get(key)?.value === "1") return ok({ deduped: true });

  const profile = await prisma.profile.findUnique({ where: { username: parsed.data.username } });
  if (!profile) return fail("NOT_FOUND", "Perfil não encontrado", 404);

  await prisma.analyticsEvent.create({
    data: {
      profileId: profile.id,
      type: "VIEW",
      referrer: parsed.data.referrer || null,
      userAgent: headers().get("user-agent") || null
    }
  });

  cookies().set(key, "1", { maxAge: 60 * 30 });
  return ok({ tracked: true });
}

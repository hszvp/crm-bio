import { headers } from "next/headers";
import { fail, ok } from "@/lib/response";
import { prisma } from "@/lib/prisma";
import { trackClickSchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/rate-limit/memory";

export async function POST(req: Request) {
  const ip = headers().get("x-forwarded-for") || "anon";
  if (!checkRateLimit(`click:${ip}`, 60, 60_000)) return fail("RATE_LIMIT", "Muitas requisições. Tente novamente em breve.", 429);

  const parsed = trackClickSchema.safeParse(await req.json());
  if (!parsed.success) return fail("VALIDATION_ERROR", "Dados de tracking inválidos", 422);

  const link = await prisma.link.findUnique({ where: { id: parsed.data.linkId } });
  if (!link || link.profileId !== parsed.data.profileId) return fail("NOT_FOUND", "Link não encontrado", 404);

  await prisma.analyticsEvent.create({
    data: {
      profileId: parsed.data.profileId,
      linkId: parsed.data.linkId,
      type: "CLICK",
      referrer: parsed.data.referrer || null,
      userAgent: headers().get("user-agent") || null
    }
  });

  return ok({ tracked: true });
}

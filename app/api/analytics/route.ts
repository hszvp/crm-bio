import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/response";
import { z } from "zod";
import { analyticsRangeLimit } from "@/lib/features";
import { getAnalytics } from "@/lib/analytics/query";

const schema = z.object({ range: z.enum(["7", "30", "90"]).default("7") });

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const url = new URL(req.url);
  const parsed = schema.safeParse({ range: url.searchParams.get("range") || "7" });
  if (!parsed.success) return fail("VALIDATION_ERROR", "Faixa inválida", 422);

  const requestedRange = Number(parsed.data.range);
  const limit = analyticsRangeLimit(user.profile);
  if (requestedRange > limit) return fail("PLAN_GATED", `Seu plano permite analytics até ${limit} dias.`, 403);

  const data = await getAnalytics(user.profile.id, requestedRange);
  return ok(data);
}

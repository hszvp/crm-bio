import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/response";
import { listFeatures } from "@/lib/features";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);
  return ok({
    user: { id: user.id, email: user.email, name: user.name },
    profile: user.profile,
    plan: user.profile.plan,
    features: listFeatures(user.profile)
  });
}

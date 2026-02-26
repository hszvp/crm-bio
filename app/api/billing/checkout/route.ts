import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/response";
import { ensureStripeCustomer, priceByPlan, stripe } from "@/lib/billing/stripe";
import { z } from "zod";

const schema = z.object({ plan: z.enum(["BASIC", "PRO"]) });

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail("VALIDATION_ERROR", "Plano inválido", 422);

  const customerId = await ensureStripeCustomer(user.profile.id, user.email);
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    success_url: `${process.env.APP_URL}/dashboard/billing?status=success`,
    cancel_url: `${process.env.APP_URL}/dashboard/billing?status=cancel`,
    line_items: [{ price: priceByPlan[parsed.data.plan], quantity: 1 }],
    metadata: { profileId: user.profile.id }
  });

  return ok({ url: session.url });
}

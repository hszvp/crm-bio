import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/response";
import { ensureStripeCustomer, stripe } from "@/lib/billing/stripe";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.profile) return fail("UNAUTHORIZED", "Faça login para continuar.", 401);

  const customerId = await ensureStripeCustomer(user.profile.id, user.email);
  const portal = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.APP_URL}/dashboard/billing`
  });

  return ok({ url: portal.url });
}

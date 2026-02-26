import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-06-20"
});

export const priceByPlan = {
  BASIC: process.env.STRIPE_PRICE_BASIC || "",
  PRO: process.env.STRIPE_PRICE_PRO || ""
} as const;

export async function ensureStripeCustomer(profileId: string, email?: string | null) {
  const profile = await prisma.profile.findUnique({ where: { id: profileId } });
  if (!profile) throw new Error("Perfil não encontrado");
  if (profile.stripeCustomerId) return profile.stripeCustomerId;

  const customer = await stripe.customers.create({
    email: email || undefined,
    metadata: { profileId }
  });

  await prisma.profile.update({
    where: { id: profileId },
    data: { stripeCustomerId: customer.id }
  });

  return customer.id;
}

export async function processStripeEvent(event: Stripe.Event) {
  const existing = await prisma.stripeWebhookEvent.findUnique({ where: { eventId: event.id } });
  if (existing) return { idempotent: true };

  let profileId: string | null = null;

  if (event.type.startsWith("customer.subscription")) {
    const subscription = event.data.object as Stripe.Subscription;
    const customerId = subscription.customer as string;
    const profile = await prisma.profile.findFirst({ where: { stripeCustomerId: customerId } });
    if (profile) {
      profileId = profile.id;
      const active = ["active", "trialing", "past_due"].includes(subscription.status);
      const proPrice = process.env.STRIPE_PRICE_PRO;
      const basicPrice = process.env.STRIPE_PRICE_BASIC;
      const matchedPrice = subscription.items.data[0]?.price.id;
      const plan = !active ? "FREE" : matchedPrice === proPrice ? "PRO" : matchedPrice === basicPrice ? "BASIC" : "FREE";
      await prisma.profile.update({
        where: { id: profile.id },
        data: {
          stripeSubscriptionId: subscription.id,
          plan,
          brandingEnabled: plan === "PRO" ? profile.brandingEnabled : true
        }
      });
    }
  }

  await prisma.stripeWebhookEvent.create({
    data: {
      eventId: event.id,
      eventType: event.type,
      payload: event as unknown as object,
      profileId
    }
  });

  return { idempotent: false };
}

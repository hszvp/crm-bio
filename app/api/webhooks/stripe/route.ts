import { headers } from "next/headers";
import { fail, ok } from "@/lib/response";
import { processStripeEvent, stripe } from "@/lib/billing/stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get("stripe-signature");
  if (!signature) return fail("BAD_REQUEST", "Assinatura ausente", 400);

  try {
    const event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET || "");
    const result = await processStripeEvent(event);
    return ok(result);
  } catch (error) {
    return fail("WEBHOOK_ERROR", (error as Error).message, 400);
  }
}

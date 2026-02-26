import { describe, expect, it, vi } from "vitest";

vi.mock("../lib/prisma", () => ({
  prisma: {
    stripeWebhookEvent: {
      findUnique: vi.fn().mockResolvedValue({ id: "1", eventId: "evt_1" })
    }
  }
}));

import { processStripeEvent } from "../lib/billing/stripe";

describe("processStripeEvent", () => {
  it("retorna idempotente se evento já foi processado", async () => {
    const result = await processStripeEvent({ id: "evt_1", type: "any", data: { object: {} } } as any);
    expect(result.idempotent).toBe(true);
  });
});

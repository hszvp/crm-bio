import { describe, expect, it } from "vitest";
import { assertLinkLimit } from "../lib/links/service";

describe("assertLinkLimit", () => {
  it("bloqueia criação quando plano FREE já atingiu 5 links", () => {
    expect(() => assertLinkLimit({ plan: "FREE" } as any, 5)).toThrow("limite de links");
  });

  it("permite criação no PRO", () => {
    expect(() => assertLinkLimit({ plan: "PRO" } as any, 1000)).not.toThrow();
  });
});

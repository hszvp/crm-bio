import { Profile } from "@prisma/client";
import { maxLinks } from "@/lib/features";

export function assertLinkLimit(profile: Pick<Profile, "plan">, existingCount: number) {
  if (existingCount >= maxLinks(profile)) {
    throw new Error("Seu plano atingiu o limite de links.");
  }
}

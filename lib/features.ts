import { Plan, Profile } from "@prisma/client";

export type Feature =
  | "unlimitedLinks"
  | "proThemes"
  | "scheduling"
  | "removeBranding"
  | "customDomain"
  | "advancedFonts"
  | "analytics90d";

const planFeatures: Record<Plan, Feature[]> = {
  FREE: [],
  BASIC: ["advancedFonts"],
  PRO: ["unlimitedLinks", "proThemes", "scheduling", "removeBranding", "customDomain", "advancedFonts", "analytics90d"]
};

export function canUse(profile: Pick<Profile, "plan">, feature: Feature): boolean {
  return planFeatures[profile.plan].includes(feature);
}

export function maxLinks(profile: Pick<Profile, "plan">): number {
  if (profile.plan === "FREE") return 5;
  if (profile.plan === "BASIC") return 12;
  return Number.POSITIVE_INFINITY;
}

export function analyticsRangeLimit(profile: Pick<Profile, "plan">): number {
  if (profile.plan === "FREE") return 7;
  if (profile.plan === "BASIC") return 7;
  return 90;
}

export function listFeatures(profile: Pick<Profile, "plan">): Feature[] {
  return planFeatures[profile.plan];
}

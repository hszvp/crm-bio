import { z } from "zod";
import { canUse } from "@/lib/features";
import { Profile } from "@prisma/client";

export const safeUrl = z.string().url().refine((url) => {
  const lowered = url.toLowerCase();
  return !lowered.startsWith("javascript:") && !lowered.startsWith("data:");
}, "URL inválida");

export const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(50),
  bio: z.string().max(180).optional().nullable(),
  avatarUrl: safeUrl.optional().nullable(),
  themeConfig: z.object({
    presetId: z.string().optional(),
    font: z.enum(["inter", "poppins", "roboto", "playfair"]).optional(),
    accentColor: z.string().regex(/^#([0-9a-fA-F]{6})$/).optional()
  }),
  brandingEnabled: z.boolean().optional()
});

export function validateThemeForPlan(profile: Pick<Profile, "plan">, theme: z.infer<typeof updateProfileSchema>["themeConfig"]) {
  if (theme.font === "playfair" && !canUse(profile, "advancedFonts")) {
    throw new Error("Fonte avançada disponível apenas em planos pagos.");
  }
}

export const createLinkSchema = z.object({
  title: z.string().min(1).max(80),
  url: safeUrl,
  icon: z.string().max(50).optional(),
  styleConfig: z.record(z.any()).optional(),
  isActive: z.boolean().optional(),
  opensInNewTab: z.boolean().optional(),
  scheduleStart: z.string().datetime().optional().nullable(),
  scheduleEnd: z.string().datetime().optional().nullable()
});

export const reorderSchema = z.object({
  ids: z.array(z.string().min(1)).min(1)
});

export const trackViewSchema = z.object({
  username: z.string().min(3),
  referrer: z.string().optional().nullable()
});

export const trackClickSchema = z.object({
  profileId: z.string(),
  linkId: z.string(),
  referrer: z.string().optional().nullable()
});

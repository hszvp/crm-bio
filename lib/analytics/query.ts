import { prisma } from "@/lib/prisma";

export async function getAnalytics(profileId: string, days: number) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const [views, clicks] = await Promise.all([
    prisma.analyticsEvent.count({ where: { profileId, type: "VIEW", createdAt: { gte: since } } }),
    prisma.analyticsEvent.count({ where: { profileId, type: "CLICK", createdAt: { gte: since } } })
  ]);

  const byLink = await prisma.analyticsEvent.groupBy({
    by: ["linkId"],
    where: { profileId, type: "CLICK", createdAt: { gte: since } },
    _count: { _all: true }
  });

  return { views, clicks, ctr: views ? clicks / views : 0, byLink };
}

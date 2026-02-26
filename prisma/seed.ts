import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const freeThemes = Array.from({ length: 10 }).map((_, i) => ({
  name: `Free Theme ${i + 1}`,
  isPro: false,
  config: { accentColor: ["#1d4ed8", "#0f766e", "#7c3aed", "#be123c", "#166534"][i % 5], font: "inter" }
}));

const proThemes = Array.from({ length: 10 }).map((_, i) => ({
  name: `Pro Theme ${i + 1}`,
  isPro: true,
  config: { accentColor: ["#111827", "#581c87", "#7f1d1d", "#14532d", "#1e293b"][i % 5], font: "playfair" }
}));

async function main() {
  await prisma.themePreset.deleteMany();
  await prisma.themePreset.createMany({ data: [...freeThemes, ...proThemes] });

  const user = await prisma.user.upsert({
    where: { email: "demo@biolink.local" },
    update: {},
    create: {
      email: "demo@biolink.local",
      name: "Demo Bio Link"
    }
  });

  const profile = await prisma.profile.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      username: "demo",
      displayName: "Perfil Demo",
      bio: "Exemplo de página pública Bio Link",
      themeConfig: { presetId: "free-1", accentColor: "#1d4ed8", font: "inter" },
      plan: "PRO",
      brandingEnabled: false
    }
  });

  await prisma.link.deleteMany({ where: { profileId: profile.id } });
  await prisma.link.createMany({
    data: [
      { profileId: profile.id, title: "Meu site", url: "https://example.com", order: 0 },
      { profileId: profile.id, title: "Instagram", url: "https://instagram.com", order: 1 }
    ]
  });
}

main().finally(async () => prisma.$disconnect());

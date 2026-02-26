import { prisma } from "@/lib/prisma";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ViewTracker } from "@/components/view-tracker";

function isLinkScheduled(start: Date | null, end: Date | null) {
  const now = new Date();
  if (start && start > now) return false;
  if (end && end < now) return false;
  return true;
}

export async function generateMetadata({ params }: { params: { username: string } }): Promise<Metadata> {
  const profile = await prisma.profile.findUnique({ where: { username: params.username } });
  if (!profile) return { title: "Perfil não encontrado" };

  return {
    title: `${profile.displayName} | Bio Link`,
    description: profile.bio || "Conheça meus links",
    openGraph: {
      title: profile.displayName,
      description: profile.bio || "Conheça meus links"
    }
  };
}

export default async function PublicProfilePage({ params }: { params: { username: string } }) {
  const profile = await prisma.profile.findUnique({
    where: { username: params.username },
    include: { links: { orderBy: { order: "asc" } } }
  });

  if (!profile) return notFound();

  const theme = profile.themeConfig as { accentColor?: string };
  const links = profile.links.filter((l) => l.isActive && isLinkScheduled(l.scheduleStart, l.scheduleEnd));

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: 24 }}>
      <ViewTracker username={params.username} />
      <h1>{profile.displayName}</h1>
      <p>{profile.bio}</p>
      <div style={{ display: "grid", gap: 10 }}>
        {links.map((link) => (
          <Link
            key={link.id}
            href={link.url}
            target={link.opensInNewTab ? "_blank" : "_self"}
            style={{
              display: "block",
              padding: "12px 16px",
              textDecoration: "none",
              borderRadius: 10,
              background: theme.accentColor || "#222",
              color: "#fff"
            }}
          >
            {link.title}
          </Link>
        ))}
      </div>
      {profile.brandingEnabled && <small style={{ marginTop: 16, display: "block" }}>Feito com Bio Link</small>}
    </main>
  );
}

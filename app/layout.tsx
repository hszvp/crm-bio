import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bio Link SaaS",
  description: "API + SSR de bio link com assinaturas"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "Arial, sans-serif", margin: 0 }}>{children}</body>
    </html>
  );
}

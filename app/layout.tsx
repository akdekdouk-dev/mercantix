import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Mercantix | Wholesale intelligence",
  description: "MVP de simulation d'achat en gros et revente au détail",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

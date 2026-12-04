import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini-aventure à choix",
  description:
    "Générez une courte aventure interactive à partir d'une idée, puis modifiez-la, jouez-la et exportez-la au format Ink.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

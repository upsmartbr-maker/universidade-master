import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CoursesProvider } from "@/contexts/CoursesContext";
import { siteConfig } from "@/config/site.config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: `${siteConfig.name} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "universidade master educação",
    "do profissionalizante ao MBA",
    "cursos profissionalizantes",
    "cursos técnicos",
    "graduação",
    "pós-graduação",
    "MBA",
    "aceleração acadêmica",
    "aproveitamento de estudos",
    "progressão funcional",
    "EJA",
    "educação a distância",
  ],
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description:
      "Do Profissionalizante ao MBA com aceleração acadêmica e aproveitamento de estudos. Escolha sua formação e simule sua matrícula.",
    url: siteConfig.siteUrl,
    siteName: siteConfig.name,
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description:
      "Do Profissionalizante ao MBA com aceleração acadêmica e aproveitamento de estudos.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${plusJakarta.variable}`}
    >
      <body className="font-sans antialiased bg-[var(--surface)] text-[var(--text)]">
        <CoursesProvider>{children}</CoursesProvider>
      </body>
    </html>
  );
}

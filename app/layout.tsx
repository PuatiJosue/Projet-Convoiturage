import type { Metadata } from "next";
import { Geist, Geist_Mono, Poppins, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageToggle from "@/components/LanguageToggle";
import FooterLinks from "@/components/FooterLinks";
import NavArrows from "@/components/NavArrows";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Move Together — Covoiturage moderne",
    template: "%s | Move Together",
  },
  description: "Move Together est la plateforme de covoiturage qui connecte conducteurs et passagers. Réservez un trajet, publiez un covoiturage et voyagez ensemble.",
  keywords: ["covoiturage", "carpooling", "trajet", "conducteur", "passager", "transport", "Move Together"],
  authors: [{ name: "Move Together" }],
  creator: "Move Together",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "fr_CA",
    alternateLocale: "en_CA",
    title: "Move Together — Covoiturage moderne",
    description: "Connectez-vous avec des conducteurs et passagers près de chez vous. Réservez facilement, voyagez ensemble.",
    siteName: "Move Together",
  },
  twitter: {
    card: "summary_large_image",
    title: "Move Together — Covoiturage moderne",
    description: "La plateforme de covoiturage qui simplifie vos déplacements.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${poppins.variable} ${inter.variable} antialiased`}
      >
        <ThemeProvider>
          <LanguageProvider>
            <NavArrows />
            {children}
            <ThemeToggle />
            <LanguageToggle />
            <footer style={{ background: "var(--bg-nav)", borderTop: "1px solid var(--border-card)", padding: "16px 24px", textAlign: "center", fontFamily: "'Inter', sans-serif" }}>
              <FooterLinks />
            </footer>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
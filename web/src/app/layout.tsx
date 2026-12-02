// web/src/app/layout.tsx : mise en page commune à tout le site
import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import BoutonThemeFlottant from "@/components/BoutonThemeFlottant";

// Applique le thème avant l'affichage pour éviter un flash blanc en mode nuit :
// choix enregistré, sinon réglage de l'appareil.
const scriptTheme = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="sombre":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Favicon du site entier : le logo STIC
export const metadata: Metadata = {
  title: "Parrainage STIC",
  description: "Plateforme de parrainage TS STIC — 25 INP / 26 INP",
  icons: {
    icon: "/logo-tic-jour.png",
    apple: "/logo-tic-jour.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTheme }} />
      </head>
      <body className="relative min-h-full flex flex-col">
        {/* Bouton jour / nuit des pages sans en-tête (voir BoutonThemeFlottant) */}
        <Suspense fallback={null}>
          <BoutonThemeFlottant />
        </Suspense>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
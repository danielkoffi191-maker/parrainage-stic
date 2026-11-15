import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import BoutonTheme from "@/components/BoutonTheme";

// Applique le thème avant l'affichage pour éviter un flash blanc en mode nuit :
// choix enregistré avec le bouton, sinon réglage de l'appareil.
const scriptTheme = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="sombre":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Parrainage STIC",
  description: "Plateforme de parrainage TS STIC — 25 INP / 26 INP",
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
        <BoutonTheme />
        {children}
      </body>
    </html>
  );
}

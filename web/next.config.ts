
import type { NextConfig } from "next";

// En-têtes de sécurité envoyés avec chaque page (audit de sécurité) :
//   - aucune page ne peut être affichée dans un cadre d'un autre site
//     (protection contre le « clickjacking » sur la signature / révocation) ;
//   - pas de devinette du type de fichier, adresse d'origine limitée,
//     caméra / micro / position désactivés ;
//   - formulaires et <base> limités au site lui-même, aucun plugin.
const ENTETES_SECURITE = [
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: ENTETES_SECURITE }];
  },
  // Développement uniquement : autorise l'ouverture du site depuis un téléphone
  // sur le même réseau (partage de connexion ou Wi-Fi), ex. http://172.20.10.2:3000
  allowedDevOrigins: ["172.20.10.*", "192.168.*.*", "10.*.*.*"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
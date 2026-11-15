
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
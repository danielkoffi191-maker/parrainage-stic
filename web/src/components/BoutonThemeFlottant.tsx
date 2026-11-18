"use client";

// Bouton jour / nuit flottant (en haut à droite) pour les pages qui n'ont pas
// d'en-tête : connexion, inscription, mot de passe oublié, attente de validation…
// Il est masqué :
//   - sur les pages au fond sombre fixe (accueil, /acces, /a-propos) et le
//     back-office, qui ont leurs propres couleurs ;
//   - automatiquement sur les pages qui affichent <BoutonTheme integre />
//     (règle CSS dans globals.css).

import { usePathname } from "next/navigation";
import BoutonTheme from "@/components/BoutonTheme";

const SANS_THEME = ["/", "/acces", "/a-propos"];

export default function BoutonThemeFlottant() {
  const chemin = usePathname();
  if (SANS_THEME.includes(chemin) || chemin.startsWith("/admin")) return null;
  return <BoutonTheme />;
}

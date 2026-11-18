"use client";

// En-tête des pages connectées (parrain et filleul) : logo, bouton
// « Déconnexion » et bouton jour / nuit intégré (masque le bouton flottant).

import Link from "next/link";
import Logo from "@/components/Logo";
import BoutonTheme from "@/components/BoutonTheme";
import { createClient } from "@/lib/supabase/clients";

type Props = {
  /** Page affichée après la déconnexion, ex. « /connexion ». */
  pageConnexion: string;
  /** Page ouverte en cliquant sur le logo (tableau de bord de l'espace). */
  accueil: string;
};

export default function EnTeteEspace({ pageConnexion, accueil }: Props) {
  async function seDeconnecter() {
    await createClient().auth.signOut();
    // Rechargement complet : efface les données gardées en mémoire par le site.
    window.location.replace(pageConnexion);
  }

  return (
    <header className="flex items-center justify-between gap-3">
      <Link href={accueil} aria-label="Retour au tableau de bord">
        <Logo largeur={110} priority />
      </Link>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void seDeconnecter()}
          className="h-10 rounded-full border border-bordure bg-white px-4 text-sm font-medium text-titre shadow-sm transition-colors hover:border-accent dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
        >
          Déconnexion
        </button>
        <BoutonTheme integre />
      </div>
    </header>
  );
}

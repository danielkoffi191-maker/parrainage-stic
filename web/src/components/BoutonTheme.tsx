"use client";

import { useSyncExternalStore } from "react";

/**
 * Bouton jour / nuit.
 * Ajoute ou retire la classe "dark" sur <html> et garde le choix
 * dans le navigateur (localStorage "theme" = "clair" | "sombre").
 */

function sAbonner(callback: () => void) {
  const observateur = new MutationObserver(callback);
  observateur.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observateur.disconnect();
}

const estSombre = () => document.documentElement.classList.contains("dark");
const coteServeur = () => null; // inconnu côté serveur

type Props = {
  /**
   * true : bouton placé dans l'en-tête d'une page (aligné avec les autres boutons).
   * Sa présence masque automatiquement le bouton flottant (voir globals.css).
   */
  integre?: boolean;
};

export default function BoutonTheme({ integre = false }: Props) {
  const sombre = useSyncExternalStore(sAbonner, estSombre, coteServeur);

  function basculer() {
    const passerEnSombre = !estSombre();
    document.documentElement.classList.toggle("dark", passerEnSombre);
    try {
      localStorage.setItem("theme", passerEnSombre ? "sombre" : "clair");
    } catch {
      // stockage indisponible (navigation privée) : le choix vaut pour la page actuelle
    }
  }

  const libelle =
    sombre === null ? "Changer de mode (jour / nuit)" : sombre ? "Passer en mode jour" : "Passer en mode nuit";

  return (
    <button
      type="button"
      onClick={basculer}
      aria-label={libelle}
      title={libelle}
      data-theme-integre={integre ? "" : undefined}
      className={`${
        integre
          ? "h-10 w-10 shrink-0"
          : "bouton-theme-flottant absolute right-3 top-3 z-50 h-9 w-9 sm:right-5 sm:top-5 sm:h-10 sm:w-10"
      } flex items-center justify-center rounded-full border border-bordure bg-white text-titre shadow-sm transition-colors hover:border-accent hover:text-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:border-white/20 dark:bg-white/10 dark:text-accent dark:hover:bg-white/20`}
    >
      {/* Icône choisie en CSS : visible même avant le chargement du JavaScript */}
      <span className="dark:hidden">
        <IconeLune />
      </span>
      <span className="hidden dark:inline">
        <IconeSoleil />
      </span>
    </button>
  );
}

function IconeSoleil() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function IconeLune() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

"use client";

// Rafraîchissement automatique des données d'une page, sans recharger la page :
//  - toutes les `secondes` secondes, seulement quand l'onglet est visible ;
//  - dès que l'utilisateur revient sur l'onglet ou sur la fenêtre.
// Par défaut, relance le rendu serveur de la page (router.refresh()) : les données
// sont relues, mais ce qui est saisi dans les champs et les onglets ouverts est conservé.
// Pour une page qui charge ses données dans le navigateur, passer `surRafraichir`.

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

type Props = {
  /** Intervalle entre deux rafraîchissements, en secondes (30 par défaut). */
  secondes?: number;
  /** Fonction de rechargement propre à la page (sinon : router.refresh()). */
  surRafraichir?: () => void | Promise<void>;
};

/** Délai minimal entre deux rafraîchissements (retour rapide sur l'onglet, etc.). */
const ECART_MINIMAL_MS = 5_000;

export default function RafraichissementAuto({ secondes = 30, surRafraichir }: Props) {
  const router = useRouter();
  // Toujours la dernière version de la fonction, sans relancer les minuteurs.
  const rafraichir = useRef(surRafraichir);
  useEffect(() => {
    rafraichir.current = surRafraichir;
  }, [surRafraichir]);

  useEffect(() => {
    let dernier = Date.now();

    function lancer() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - dernier < ECART_MINIMAL_MS) return;
      dernier = Date.now();
      if (rafraichir.current) void rafraichir.current();
      else router.refresh();
    }

    const minuteur = window.setInterval(lancer, secondes * 1000);
    document.addEventListener("visibilitychange", lancer);
    window.addEventListener("focus", lancer);

    return () => {
      window.clearInterval(minuteur);
      document.removeEventListener("visibilitychange", lancer);
      window.removeEventListener("focus", lancer);
    };
  }, [router, secondes]);

  return null;
}

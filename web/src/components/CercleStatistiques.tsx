"use client";

// Cercle de statistiques + mini graphe en barres, liés entre eux.
// Survoler (ou parcourir au clavier) une part de l'anneau ou une barre met en
// évidence le même statut des deux côtés et affiche son nombre et son
// pourcentage au centre de l'anneau.
// Accessibilité : chaque couleur est toujours accompagnée de son libellé, de son
// nombre et de son pourcentage (la couleur seule ne porte jamais l'information).

import { useId, useState } from "react";

export type Repartition = {
  signe: number;
  en_attente: number;
  revoque: number;
};

type Cle = keyof Repartition;

const STATUTS: { cle: Cle; libelle: string; couleur: string; fond: string }[] = [
  { cle: "signe", libelle: "Signés", couleur: "var(--statut-signe)", fond: "bg-statut-signe" },
  { cle: "en_attente", libelle: "En attente", couleur: "var(--statut-attente)", fond: "bg-statut-attente" },
  { cle: "revoque", libelle: "Révoqués", couleur: "var(--statut-revoque)", fond: "bg-statut-revoque" },
];

// Anneau : rayon 52, épaisseur 16, dans un carré de 140.
const TAILLE = 140;
const RAYON = 52;
const EPAISSEUR = 16;
const CIRCONFERENCE = 2 * Math.PI * RAYON;
const ESPACE = 3; // séparation entre deux parts (en unités du dessin)

function pourcent(n: number, total: number): number {
  return total === 0 ? 0 : Math.round((n / total) * 100);
}

type Props = {
  repartition: Repartition;
  /** Titre de la carte, ex. « Répartition de mes filleuls ». */
  titre: string;
  /** Ce qui est compté, au pluriel : « filleuls », « parrains »… */
  unite: string;
};

export default function CercleStatistiques({ repartition, titre, unite }: Props) {
  const [actif, setActif] = useState<Cle | null>(null);
  const idTitre = useId();
  const total = repartition.signe + repartition.en_attente + repartition.revoque;

  // Calcul des parts de l'anneau (dans l'ordre fixe des statuts).
  const nonVides = STATUTS.filter((s) => repartition[s.cle] > 0);
  const espace = nonVides.length > 1 ? ESPACE : 0;
  const longueurs = STATUTS.map((s) =>
    total === 0 ? 0 : (repartition[s.cle] / total) * CIRCONFERENCE,
  );
  const parts = STATUTS.map((s, i) => {
    // Début de la part = somme des longueurs des parts précédentes.
    const debut = longueurs.slice(0, i).reduce((a, b) => a + b, 0);
    return {
      ...s,
      valeur: repartition[s.cle],
      trait: Math.max(longueurs[i] - espace, 0),
      decalage: -debut,
    };
  });

  const statutActif = STATUTS.find((s) => s.cle === actif);
  const valeurCentre = statutActif ? repartition[statutActif.cle] : total;

  return (
    <section
      aria-labelledby={idTitre}
      className="rounded-2xl border border-bordure bg-carte p-4 shadow-sm sm:p-6"
    >
      <h2 id={idTitre} className="text-lg font-bold text-titre">
        {titre}
      </h2>

      <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        {/* Anneau */}
        <div className="relative shrink-0" style={{ width: TAILLE, height: TAILLE }}>
          <svg
            width={TAILLE}
            height={TAILLE}
            viewBox={`0 0 ${TAILLE} ${TAILLE}`}
            role="img"
            aria-label={`${total} ${unite} : ${STATUTS.map(
              (s) => `${repartition[s.cle]} ${s.libelle.toLowerCase()}`,
            ).join(", ")}`}
          >
            <g transform={`rotate(-90 ${TAILLE / 2} ${TAILLE / 2})`}>
              <circle
                cx={TAILLE / 2}
                cy={TAILLE / 2}
                r={RAYON}
                fill="none"
                stroke="var(--graphe-piste)"
                strokeWidth={EPAISSEUR}
              />
              {parts.map(
                (p) =>
                  p.valeur > 0 && (
                    <circle
                      key={p.cle}
                      cx={TAILLE / 2}
                      cy={TAILLE / 2}
                      r={RAYON}
                      fill="none"
                      stroke={p.couleur}
                      strokeWidth={actif === p.cle ? EPAISSEUR + 4 : EPAISSEUR}
                      strokeDasharray={`${p.trait} ${CIRCONFERENCE}`}
                      strokeDashoffset={p.decalage}
                      opacity={actif && actif !== p.cle ? 0.35 : 1}
                      className="cursor-pointer transition-all duration-150"
                      onMouseEnter={() => setActif(p.cle)}
                      onMouseLeave={() => setActif(null)}
                    >
                      <title>{`${p.libelle} : ${p.valeur} (${pourcent(p.valeur, total)} %)`}</title>
                    </circle>
                  ),
              )}
            </g>
          </svg>

          {/* Centre : total, ou le statut survolé */}
          <div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
            aria-live="polite"
          >
            <span className="text-3xl font-bold leading-none text-titre">{valeurCentre}</span>
            <span className="mt-1 text-xs font-medium leading-tight text-texte-doux">
              {statutActif ? statutActif.libelle.toLowerCase() : unite}
            </span>
            {statutActif && (
              <span className="text-xs font-semibold leading-tight text-texte">
                {pourcent(valeurCentre, total)} %
              </span>
            )}
          </div>
        </div>

        {/* Mini graphe en barres (sert aussi de légende) */}
        <ul className="w-full flex-1 space-y-3">
          {STATUTS.map((s) => {
            const valeur = repartition[s.cle];
            const p = pourcent(valeur, total);
            return (
              <li key={s.cle}>
                <button
                  type="button"
                  onMouseEnter={() => setActif(s.cle)}
                  onMouseLeave={() => setActif(null)}
                  onFocus={() => setActif(s.cle)}
                  onBlur={() => setActif(null)}
                  aria-label={`${s.libelle} : ${valeur} ${unite}, ${p} %`}
                  className={`w-full rounded-lg px-2 py-1.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    actif === s.cle ? "bg-champ" : ""
                  }`}
                >
                  <span className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-medium text-texte">
                      <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${s.fond}`} />
                      {s.libelle}
                    </span>
                    <span className="tabular-nums text-texte">
                      <strong className="font-semibold">{valeur}</strong>
                      <span className="text-texte-doux"> · {p} %</span>
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-1.5 block h-2 w-full overflow-hidden rounded-full bg-graphe-piste"
                  >
                    <span
                      className={`block h-full rounded-full transition-all duration-300 ${s.fond}`}
                      style={{
                        width: `${total === 0 ? 0 : (valeur / total) * 100}%`,
                        opacity: actif && actif !== s.cle ? 0.35 : 1,
                      }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {total === 0 && (
        <p className="mt-4 text-center text-sm text-texte-doux">Aucune donnée pour le moment.</p>
      )}
    </section>
  );
}

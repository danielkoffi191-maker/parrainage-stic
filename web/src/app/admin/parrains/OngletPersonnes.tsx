"use client";

import { useState, type ReactNode } from "react";

type Onglet = "parrains" | "filleuls";

export default function OngletsPersonnes({
  nbParrains,
  nbFilleuls,
  parrains,
  filleuls,
}: {
  nbParrains: number;
  nbFilleuls: number;
  parrains: ReactNode;
  filleuls: ReactNode;
}) {
  const [onglet, setOnglet] = useState<Onglet>("parrains");

  const onglets: { valeur: Onglet; libelle: string }[] = [
    { valeur: "parrains", libelle: `Parrains (${nbParrains})` },
    { valeur: "filleuls", libelle: `Filleuls (${nbFilleuls})` },
  ];

  return (
    <div className="mt-6">
      <div className="flex gap-2 border-b border-black/10 pb-3">
        {onglets.map((o) => (
          <button
            key={o.valeur}
            type="button"
            onClick={() => setOnglet(o.valeur)}
            aria-pressed={onglet === o.valeur}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
              onglet === o.valeur
                ? "border-foreground bg-foreground text-background"
                : "border-black/10 hover:bg-black/5"
            }`}
          >
            {o.libelle}
          </button>
        ))}
      </div>

      <div hidden={onglet !== "parrains"}>{parrains}</div>
      <div hidden={onglet !== "filleuls"}>{filleuls}</div>
    </div>
  );
}
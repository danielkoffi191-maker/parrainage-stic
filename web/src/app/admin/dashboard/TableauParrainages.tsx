"use client";

import { useState } from "react";
import type { Parrainage, Statut } from "@/lib/admin/types";

const libelles: Record<Statut, string> = {
  en_attente: "En attente",
  signe: "Signé",
  revoque: "Révoqué",
};

const couleurs: Record<Statut, string> = {
  en_attente: "bg-amber-100 text-amber-800",
  signe: "bg-green-100 text-green-800",
  revoque: "bg-red-100 text-red-800",
};

type Filtre = "tous" | Statut;

const filtres: { valeur: Filtre; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "en_attente", libelle: "En attente" },
  { valeur: "signe", libelle: "Signés" },
  { valeur: "revoque", libelle: "Révoqués" },
];

export default function TableauParrainages({
  parrainages,
}: {
  parrainages: Parrainage[];
}) {
  const [filtre, setFiltre] = useState<Filtre>("tous");

  function compter(f: Filtre) {
    return f === "tous"
      ? parrainages.length
      : parrainages.filter((p) => p.statut === f).length;
  }

  const affiches =
    filtre === "tous"
      ? parrainages
      : parrainages.filter((p) => p.statut === filtre);

  return (
    <section className="mt-8">
      <div className="flex flex-wrap gap-2">
        {filtres.map((f) => (
          <button
            key={f.valeur}
            type="button"
            onClick={() => setFiltre(f.valeur)}
            aria-pressed={filtre === f.valeur}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              filtre === f.valeur
                ? "border-foreground bg-foreground text-background"
                : "border-black/10 hover:bg-black/5"
            }`}
          >
            {f.libelle} ({compter(f.valeur)})
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-zinc-500">
              <th className="py-2 pr-4">Filleul</th>
              <th className="py-2 pr-4">Parrain</th>
              <th className="py-2 pr-4">Statut</th>
              <th className="py-2">Date de signature</th>
            </tr>
          </thead>
          <tbody>
            {affiches.map((p) => (
              <tr key={p.id} className="border-b border-black/5">
                <td className="py-2 pr-4">
                  {p.filleul.prenom} {p.filleul.nom}
                </td>
                <td className="py-2 pr-4">
                  {p.parrain.prenom} {p.parrain.nom}
                </td>
                <td className="py-2 pr-4">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${couleurs[p.statut]}`}
                  >
                    {libelles[p.statut]}
                  </span>
                </td>
                <td className="py-2">
                  {p.date_signature
                    ? new Date(p.date_signature).toLocaleDateString("fr-FR", {
                        timeZone: "UTC",
                      })
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {affiches.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            Aucun parrainage pour ce filtre.
          </p>
        )}
      </div>
    </section>
  );
}
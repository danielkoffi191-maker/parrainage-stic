"use client";

import { useState } from "react";
import type { Parrainage, Promotion, Statut } from "@/lib/admin/types";
import BoutonExportCsv from "./BoutonExportCsv";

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
type FiltrePromotion = "toutes" | Promotion;

const filtres: { valeur: Filtre; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "en_attente", libelle: "En attente" },
  { valeur: "signe", libelle: "Signés" },
  { valeur: "revoque", libelle: "Révoqués" },
];

const filtresPromotion: { valeur: FiltrePromotion; libelle: string }[] = [
  { valeur: "toutes", libelle: "Toutes les promotions" },
  { valeur: "25 INP", libelle: "25 INP" },
  { valeur: "26 INP", libelle: "26 INP" },
];

export default function TableauParrainages({
  parrainages,
}: {
  parrainages: Parrainage[];
}) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [promotion, setPromotion] = useState<FiltrePromotion>("toutes");

  const parPromotion =
    promotion === "toutes"
      ? parrainages
      : parrainages.filter((p) => p.filleul.promotion === promotion);

  function compter(f: Filtre) {
    return f === "tous"
      ? parPromotion.length
      : parPromotion.filter((p) => p.statut === f).length;
  }

  function compterPromotion(pr: FiltrePromotion) {
    return pr === "toutes"
      ? parrainages.length
      : parrainages.filter((p) => p.filleul.promotion === pr).length;
  }

  const affiches =
    filtre === "tous"
      ? parPromotion
      : parPromotion.filter((p) => p.statut === filtre);

  // Partie du nom du fichier exporté qui rappelle les filtres actifs.
  const suffixeNom = [
    promotion === "toutes" ? null : promotion.replace(" ", "-"),
    filtre === "tous" ? null : filtre.replace("_", "-"),
  ]
    .filter(Boolean)
    .join("-");

  return (
    <section className="mt-8">
      <div className="flex flex-wrap gap-2">
        {filtresPromotion.map((f) => (
          <button
            key={f.valeur}
            type="button"
            onClick={() => setPromotion(f.valeur)}
            aria-pressed={promotion === f.valeur}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              promotion === f.valeur
                ? "border-foreground bg-foreground text-background"
                : "border-black/10 hover:bg-black/5"
            }`}
          >
            {f.libelle} ({compterPromotion(f.valeur)})
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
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

        <div className="ml-auto">
          <BoutonExportCsv parrainages={affiches} suffixeNom={suffixeNom} />
        </div>
      </div>

      <div className="mt-4 max-h-[28rem] overflow-auto overscroll-contain rounded-lg">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-zinc-500">
              <th className="py-2 pr-4">Filleul</th>
              <th className="py-2 pr-4">Promotion</th>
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
                <td className="py-2 pr-4">{p.filleul.promotion ?? "—"}</td>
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
            Aucun parrainage pour ces filtres.
          </p>
        )}
      </div>
    </section>
  );
}
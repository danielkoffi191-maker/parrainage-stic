"use client";

import { useState } from "react";
<<<<<<< HEAD
import type { Parrainage, Statut } from "@/lib/admin/types";
=======
import type { Parrainage, Promotion, Statut } from "@/lib/admin/types";
>>>>>>> feature/frontend-admin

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
<<<<<<< HEAD
=======
type FiltrePromotion = "toutes" | Promotion;
>>>>>>> feature/frontend-admin

const filtres: { valeur: Filtre; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "en_attente", libelle: "En attente" },
  { valeur: "signe", libelle: "Signés" },
  { valeur: "revoque", libelle: "Révoqués" },
];

<<<<<<< HEAD
=======
const filtresPromotion: { valeur: FiltrePromotion; libelle: string }[] = [
  { valeur: "toutes", libelle: "Toutes les promotions" },
  { valeur: "25 INP", libelle: "25 INP" },
  { valeur: "26 INP", libelle: "26 INP" },
];

>>>>>>> feature/frontend-admin
export default function TableauParrainages({
  parrainages,
}: {
  parrainages: Parrainage[];
}) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
<<<<<<< HEAD

  function compter(f: Filtre) {
    return f === "tous"
      ? parrainages.length
      : parrainages.filter((p) => p.statut === f).length;
=======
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
>>>>>>> feature/frontend-admin
  }

  const affiches =
    filtre === "tous"
<<<<<<< HEAD
      ? parrainages
      : parrainages.filter((p) => p.statut === filtre);
=======
      ? parPromotion
      : parPromotion.filter((p) => p.statut === filtre);
>>>>>>> feature/frontend-admin

  return (
    <section className="mt-8">
      <div className="flex flex-wrap gap-2">
<<<<<<< HEAD
=======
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

      <div className="mt-3 flex flex-wrap gap-2">
>>>>>>> feature/frontend-admin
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
<<<<<<< HEAD
=======
              <th className="py-2 pr-4">Promotion</th>
>>>>>>> feature/frontend-admin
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
<<<<<<< HEAD
=======
                <td className="py-2 pr-4">{p.filleul.promotion ?? "—"}</td>
>>>>>>> feature/frontend-admin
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
<<<<<<< HEAD
            Aucun parrainage pour ce filtre.
=======
            Aucun parrainage pour ces filtres.
>>>>>>> feature/frontend-admin
          </p>
        )}
      </div>
    </section>
  );
}
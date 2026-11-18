"use client";

import { useState } from "react";
import type { FilleulAdmin } from "@/lib/admin/types";

type Filtre = "tous" | "sans_signature" | "avec_signature";

const filtres: { valeur: Filtre; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "sans_signature", libelle: "Sans signature" },
  { valeur: "avec_signature", libelle: "Avec signature" },
];

function compterStatut(f: FilleulAdmin, statut: string) {
  return f.parrainages.filter((x) => x.statut === statut).length;
}

function correspond(f: FilleulAdmin, filtre: Filtre) {
  const signes = compterStatut(f, "signe");
  if (filtre === "sans_signature") return signes === 0;
  if (filtre === "avec_signature") return signes > 0;
  return true;
}

export default function TableauFilleuls({
  filleuls,
}: {
  filleuls: FilleulAdmin[];
}) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [recherche, setRecherche] = useState("");

  const terme = recherche.trim().toLowerCase();

  const affiches = [...filleuls]
    .filter((f) => correspond(f, filtre))
    .filter((f) => `${f.prenom} ${f.nom}`.toLowerCase().includes(terme))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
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
            {f.libelle} ({filleuls.filter((x) => correspond(x, f.valeur)).length})
          </button>
        ))}

        <input
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher un nom…"
          aria-label="Rechercher un filleul par nom"
          className="ml-auto w-full rounded-full border border-black/10 px-4 py-1 text-sm sm:w-64"
        />
      </div>

      <div className="mt-4 max-h-[28rem] overflow-auto overscroll-contain rounded-lg">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-zinc-500">
              <th className="py-2 pr-4">Nom</th>
              <th className="py-2 pr-4">Contact</th>
              <th className="py-2 pr-4">En attente</th>
              <th className="py-2 pr-4">Signés</th>
              <th className="py-2 pr-4">Révoqués</th>
              <th className="py-2">État</th>
            </tr>
          </thead>
          <tbody>
            {affiches.map((f) => {
              const signes = compterStatut(f, "signe");
              return (
                <tr key={f.id} className="border-b border-black/5">
                  <td className="py-2 pr-4">
                    <span className="font-medium">
                      {f.prenom} {f.nom}
                    </span>
                    <span className="ml-2 text-xs text-zinc-500">
                      {f.promotion ?? "—"}
                    </span>
                  </td>
                  <td className="py-2 pr-4">
                    <a href={`mailto:${f.email}`} className="underline">
                      {f.email}
                    </a>
                    <div className="text-xs text-zinc-500">
                      {f.telephone ?? "—"}
                    </div>
                  </td>
                  <td className="py-2 pr-4">{compterStatut(f, "en_attente")}</td>
                  <td className="py-2 pr-4">{signes}</td>
                  <td className="py-2 pr-4">{compterStatut(f, "revoque")}</td>
                  <td className="py-2">
                    {signes === 0 ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                        Aucune signature
                      </span>
                    ) : (
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">
                        {signes} signature{signes > 1 ? "s" : ""}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {affiches.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            Aucun filleul ne correspond à cette recherche.
          </p>
        )}
      </div>
    </section>
  );
}
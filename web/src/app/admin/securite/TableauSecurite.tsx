"use client";

import { useState } from "react";
import type { ParrainageVerrouille } from "@/lib/admin/types";

type TypeVerrou = "temporaire" | "definitif";
type Filtre = "tous" | TypeVerrou;

const filtres: { valeur: Filtre; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "temporaire", libelle: "Temporaires" },
  { valeur: "definitif", libelle: "Définitifs" },
];

function typeVerrou(p: ParrainageVerrouille): TypeVerrou {
  return p.bloque_definitivement ? "definitif" : "temporaire";
}

function formaterDate(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    timeZone: "UTC",
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default function TableauSecurite({
  verrous,
}: {
  verrous: ParrainageVerrouille[];
}) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [aConfirmer, setAConfirmer] = useState<string | null>(null);
  const [debloques, setDebloques] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const actifs = verrous.filter((p) => !debloques.includes(p.id));

  function compter(f: Filtre) {
    return f === "tous"
      ? actifs.length
      : actifs.filter((p) => typeVerrou(p) === f).length;
  }

  function debloquer(p: ParrainageVerrouille) {
    setDebloques((actuel) => [...actuel, p.id]);
    setAConfirmer(null);
    setMessage(
      `Le parrainage de ${p.filleul.prenom} ${p.filleul.nom} avec ${p.parrain.prenom} ${p.parrain.nom} a été débloqué (simulation).`,
    );
  }

  const affiches = actifs
    .filter((p) => filtre === "tous" || typeVerrou(p) === filtre)
    .sort((a, b) => {
      if (a.bloque_definitivement !== b.bloque_definitivement) {
        return a.bloque_definitivement ? -1 : 1;
      }
      return b.echecs_cumules - a.echecs_cumules;
    });

  const cartes = [
    { titre: "Verrouillés", valeur: compter("tous") },
    { titre: "Temporaires (24 h)", valeur: compter("temporaire") },
    { titre: "Définitifs", valeur: compter("definitif") },
  ];

  return (
    <>
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cartes.map((c) => (
          <div key={c.titre} className="carte-stat">
            <p className="text-sm">{c.titre}</p>
            <p className="mt-1 text-2xl font-semibold">{c.valeur}</p>
          </div>
        ))}
      </section>

      {message && (
        <p
          role="status"
          className="mt-6 rounded bg-green-50 px-3 py-2 text-sm text-green-800"
        >
          {message}
        </p>
      )}

      <section className="mt-6">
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

        <div className="mt-4 max-h-[28rem] overflow-auto overscroll-contain rounded-lg">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/10">
                <th className="py-2 pr-4">Filleul</th>
                <th className="py-2 pr-4">Parrain</th>
                <th className="py-2 pr-4">Échecs</th>
                <th className="py-2 pr-4">Verrou</th>
                <th className="py-2">Action</th>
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
                    <div>{p.echecs_consecutifs} consécutif(s)</div>
                    <div className="text-xs text-zinc-500">
                      {p.echecs_cumules} cumulé(s)
                    </div>
                  </td>
                  <td className="py-2 pr-4">
                    {p.bloque_definitivement ? (
                      <span className="badge badge-danger">Définitif</span>
                    ) : (
                      <span className="badge badge-attente">
                        Jusqu&apos;au{" "}
                        {p.bloque_jusqua ? formaterDate(p.bloque_jusqua) : "—"}{" "}
                        (UTC)
                      </span>
                    )}
                  </td>
                  <td className="py-2">
                    {aConfirmer === p.id ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => debloquer(p)}
                          className="btn btn-petit btn-primaire"
                        >
                          Confirmer
                        </button>
                        <button
                          type="button"
                          onClick={() => setAConfirmer(null)}
                          className="btn btn-petit btn-secondaire"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAConfirmer(p.id)}
                        aria-label={`Débloquer le parrainage de ${p.filleul.prenom} ${p.filleul.nom}`}
                        className="btn btn-petit btn-secondaire"
                      >
                        Débloquer
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {affiches.length === 0 && (
            <p className="py-6 text-center text-sm text-zinc-500">
              Aucun parrainage verrouillé.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
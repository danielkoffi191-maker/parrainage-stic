"use client";

import { useState } from "react";
import type { FilleulInscrit } from "@/lib/admin/types";

type Decision = "valide" | "refuse";

function formaterDate(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    timeZone: "UTC",
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default function TableauInscriptions({
  inscrits,
}: {
  inscrits: FilleulInscrit[];
}) {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});

  function decider(id: string, decision: Decision) {
    setDecisions((actuel) => ({ ...actuel, [id]: decision }));
  }

  function annuler(id: string) {
    setDecisions((actuel) => {
      const copie = { ...actuel };
      delete copie[id];
      return copie;
    });
  }

  const nbValides = Object.values(decisions).filter((d) => d === "valide").length;
  const nbRefuses = Object.values(decisions).filter((d) => d === "refuse").length;
  const nbATraiter = inscrits.length - nbValides - nbRefuses;

  const cartes = [
    { titre: "À traiter", valeur: nbATraiter },
    { titre: "Validées", valeur: nbValides },
    { titre: "Refusées", valeur: nbRefuses },
  ];

  const tries = [...inscrits].sort((a, b) =>
    a.date_creation.localeCompare(b.date_creation),
  );

  return (
    <>
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cartes.map((c) => (
          <div key={c.titre} className="rounded-lg border border-black/10 p-4">
            <p className="text-sm text-zinc-500">{c.titre}</p>
            <p className="mt-1 text-2xl font-semibold">{c.valeur}</p>
          </div>
        ))}
      </section>

      <section className="mt-8 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-zinc-500">
              <th className="py-2 pr-4">Filleul</th>
              <th className="py-2 pr-4">Contact</th>
              <th className="py-2 pr-4">Promotion</th>
              <th className="py-2 pr-4">Inscrit le (UTC)</th>
              <th className="py-2">Décision</th>
            </tr>
          </thead>
          <tbody>
            {tries.map((f) => {
              const decision = decisions[f.id];
              const nomComplet = `${f.prenom} ${f.nom}`;
              return (
                <tr key={f.id} className="border-b border-black/5">
                  <td className="py-2 pr-4 font-medium">{nomComplet}</td>
                  <td className="py-2 pr-4">
                    <div>{f.email}</div>
                    <div className="text-xs text-zinc-500">
                      {f.telephone ?? "—"}
                    </div>
                  </td>
                  <td className="py-2 pr-4">{f.promotion ?? "—"}</td>
                  <td className="whitespace-nowrap py-2 pr-4">
                    {formaterDate(f.date_creation)}
                  </td>
                  <td className="py-2">
                    {decision === undefined ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => decider(f.id, "valide")}
                          aria-label={`Valider ${nomComplet}`}
                          className="rounded-full bg-green-600 px-3 py-1 text-xs text-white hover:bg-green-700"
                        >
                          Valider
                        </button>
                        <button
                          type="button"
                          onClick={() => decider(f.id, "refuse")}
                          aria-label={`Refuser ${nomComplet}`}
                          className="rounded-full border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50"
                        >
                          Refuser
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${
                            decision === "valide"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {decision === "valide" ? "Validé" : "Refusé"}
                        </span>
                        <button
                          type="button"
                          onClick={() => annuler(f.id)}
                          className="text-xs underline"
                        >
                          Annuler
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {inscrits.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            Aucune inscription en attente.
          </p>
        )}
      </section>
    </>
  );
}
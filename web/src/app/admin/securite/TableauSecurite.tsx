"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/clients";
import type { ParrainageVerrouille } from "@/lib/admin/types";

// Migration 029 : un parrainage bloqué le reste jusqu'au déblocage par un admin.
// La cause du blocage : 3 mots de passe faux d'affilée, ou 5 au total.
type CauseVerrou = "consecutifs" | "cumules";
type Filtre = "tous" | CauseVerrou;

const filtres: { valeur: Filtre; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "consecutifs", libelle: "3 échecs d'affilée" },
  { valeur: "cumules", libelle: "5 échecs au total" },
];

function causeVerrou(p: ParrainageVerrouille): CauseVerrou {
  return p.echecs_cumules >= 5 ? "cumules" : "consecutifs";
}

/** Codes renvoyés par la fonction SQL debloquer_parrainage (migration 029). */
const MESSAGES_DEBLOCAGE: Record<string, string> = {
  acces_refuse: "Action réservée aux administrateurs validés.",
  introuvable: "Ce parrainage n'existe plus.",
  non_bloque: "Ce parrainage n'est plus bloqué.",
};

export default function TableauSecurite({
  verrous,
}: {
  verrous: ParrainageVerrouille[];
}) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [aConfirmer, setAConfirmer] = useState<string | null>(null);
  const [debloques, setDebloques] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState<string | null>(null);

  const actifs = verrous.filter((p) => !debloques.includes(p.id));

  function compter(f: Filtre) {
    return f === "tous"
      ? actifs.length
      : actifs.filter((p) => causeVerrou(p) === f).length;
  }

  async function debloquer(p: ParrainageVerrouille) {
    setMessage(null);
    setErreur(null);
    setEnCours(p.id);
    try {
      // Fonction SQL réservée aux admins : lève le blocage, remet les échecs
      // consécutifs à zéro et inscrit « deblocage » dans le journal.
      const { data, error } = await createClient().rpc("debloquer_parrainage", {
        p_parrainage_id: p.id,
      });
      if (error || (data !== "ok" && data !== "non_bloque")) {
        setErreur(
          error
            ? "Le déblocage a échoué. Réessayez dans un instant."
            : (MESSAGES_DEBLOCAGE[data as string] ?? "Le déblocage a échoué."),
        );
        return;
      }
      setDebloques((actuel) => [...actuel, p.id]);
      setAConfirmer(null);
      setMessage(
        `Le parrainage de ${p.filleul.prenom} ${p.filleul.nom} avec ${p.parrain.prenom} ${p.parrain.nom} a été débloqué.`,
      );
    } catch {
      setErreur("Impossible de joindre le serveur.");
    } finally {
      setEnCours(null);
    }
  }

  const affiches = actifs
    .filter((p) => filtre === "tous" || causeVerrou(p) === filtre)
    .sort((a, b) => b.echecs_cumules - a.echecs_cumules);

  const cartes = [
    { titre: "Verrouillés", valeur: compter("tous") },
    { titre: "3 échecs d'affilée", valeur: compter("consecutifs") },
    { titre: "5 échecs au total", valeur: compter("cumules") },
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
      {erreur && (
        <p role="alert" className="mt-6 rounded bg-red-50 px-3 py-2 text-sm text-red-800">
          {erreur}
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
                    <span className="badge badge-danger">
                      Bloqué jusqu&apos;au déblocage
                    </span>
                    <div className="mt-1 text-xs text-zinc-500">
                      {causeVerrou(p) === "cumules" ? "5 échecs au total" : "3 échecs d'affilée"}
                    </div>
                  </td>
                  <td className="py-2">
                    {aConfirmer === p.id ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void debloquer(p)}
                          disabled={enCours === p.id}
                          className="btn btn-petit btn-primaire"
                        >
                          {enCours === p.id ? "Déblocage…" : "Confirmer"}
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
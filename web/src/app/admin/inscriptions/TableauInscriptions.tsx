"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/clients";
import type { FilleulInscrit } from "@/lib/admin/types";

type Decision = "valide" | "refuse";

/** Codes renvoyés par la fonction SQL valider_inscription (migration 024). */
/** Codes renvoyés par la fonction Edge refuser-inscription. */
const MESSAGES_REFUS: Record<string, string> = {
  acces_refuse: "Action réservée aux administrateurs validés.",
  introuvable: "Ce compte n'existe plus.",
  deja_valide: "Ce compte est déjà validé : il ne peut plus être refusé.",
};

const MESSAGES_VALIDATION: Record<string, string> = {
  acces_refuse: "Action réservée aux administrateurs validés.",
  introuvable: "Ce filleul n'existe plus.",
  deja_valide: "Ce filleul est déjà validé.",
};

function libelleRole(f: FilleulInscrit): string {
  if (f.role === "parrain") return f.genre === "marraine" ? "Marraine" : "Parrain";
  return "Filleul";
}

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
  const [enCours, setEnCours] = useState<string | null>(null);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});

  async function decider(id: string, decision: Decision) {
    setErreurs((e) => {
      const copie = { ...e };
      delete copie[id];
      return copie;
    });

    if (decision === "refuse") {
      // Refus définitif : e-mail « inscription non retenue » puis suppression
      // du compte, par la fonction Edge refuser-inscription.
      const personne = inscrits.find((f) => f.id === id);
      const nom = personne ? `${personne.prenom} ${personne.nom}` : "cette personne";
      if (
        !window.confirm(
          `Refuser l'inscription de ${nom} ?\n\nUn e-mail lui sera envoyé et son compte sera supprimé. Cette action est définitive.`,
        )
      ) {
        return;
      }
      setEnCours(id);
      try {
        const { data, error } = await createClient().functions.invoke("refuser-inscription", {
          body: { profil_id: id },
        });
        let code: string | undefined = data?.code;
        if (error) {
          const corps = await (error as { context?: Response }).context?.json().catch(() => null);
          code = corps?.code;
        }
        if (code !== "ok") {
          setErreurs((e) => ({
            ...e,
            [id]: MESSAGES_REFUS[code ?? ""] ?? "Le refus a échoué. Réessayez dans un instant.",
          }));
          return;
        }
        if (data?.email_envoye === false) {
          setErreurs((e) => ({
            ...e,
            [id]: "Compte supprimé, mais l'e-mail de refus n'a pas pu être envoyé.",
          }));
        }
        setDecisions((actuel) => ({ ...actuel, [id]: "refuse" }));
      } catch {
        setErreurs((e) => ({ ...e, [id]: "Impossible de joindre le serveur." }));
      } finally {
        setEnCours(null);
      }
      return;
    }

    // Validation réelle : le filleul passe « validé » et un parrainage
    // « en attente » est créé avec chaque parrain / marraine.
    setEnCours(id);
    try {
      const { data, error } = await createClient().rpc("valider_inscription", {
        p_filleul_id: id,
      });
      if (error || (data !== "ok" && data !== "deja_valide")) {
        setErreurs((e) => ({
          ...e,
          [id]: error
            ? "La validation a échoué. Réessayez dans un instant."
            : (MESSAGES_VALIDATION[data as string] ?? "La validation a échoué."),
        }));
        return;
      }
      setDecisions((actuel) => ({ ...actuel, [id]: "valide" }));
    } catch {
      setErreurs((e) => ({ ...e, [id]: "Impossible de joindre le serveur." }));
    } finally {
      setEnCours(null);
    }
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
          <div key={c.titre} className="carte-stat">
            <p className="text-sm">{c.titre}</p>
            <p className="mt-1 text-2xl font-semibold">{c.valeur}</p>
          </div>
        ))}
      </section>

      <section className="mt-8 max-h-[28rem] overflow-auto overscroll-contain rounded-lg">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/10">
              <th className="py-2 pr-4">Nom</th>
              <th className="py-2 pr-4">Nom parrain</th>
              <th className="py-2 pr-4">Rôle</th>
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
                  <td className="py-2 pr-4">{f.role === "parrain" ? (f.pseudo ?? "—") : "—"}</td>
                  <td className="py-2 pr-4">
                    <span className="badge">{libelleRole(f)}</span>
                  </td>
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
                          onClick={() => void decider(f.id, "valide")}
                          disabled={enCours === f.id}
                          aria-label={`Valider ${nomComplet}`}
                          className="btn btn-petit btn-primaire"
                        >
                          {enCours === f.id ? "Validation…" : "Valider"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void decider(f.id, "refuse")}
                          disabled={enCours === f.id}
                          aria-label={`Refuser ${nomComplet}`}
                          className="btn btn-petit btn-danger"
                        >
                          Refuser
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span
                          className={`badge ${
                            decision === "valide" ? "badge-ok" : "badge-danger"
                          }`}
                        >
                          {decision === "valide" ? "Validé" : "Refusé"}
                        </span>
                        {/* Validation et refus sont enregistrés en base : pas d'annulation ici. */}
                      </div>
                    )}
                    {erreurs[f.id] && (
                      <p role="alert" className="mt-1 text-xs text-red-700">
                        {erreurs[f.id]}
                      </p>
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
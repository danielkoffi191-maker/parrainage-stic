"use client";

import { useState } from "react";
<<<<<<< HEAD
import type {
  ActionJournal,
  CodeRetour,
  EntreeJournal,
} from "@/lib/admin/types";
=======
import type { ActionJournal, EntreeJournal } from "@/lib/admin/types";
import { decrireCodeRetour } from "@/lib/admin/codes-retour";
>>>>>>> feature/frontend-admin

const libellesAction: Record<ActionJournal, string> = {
  signature: "Signature",
  revocation: "Révocation",
  tentative_echouee: "Tentative échouée",
};

const couleursAction: Record<ActionJournal, string> = {
  signature: "bg-green-100 text-green-800",
  revocation: "bg-red-100 text-red-800",
  tentative_echouee: "bg-amber-100 text-amber-800",
};

<<<<<<< HEAD
const libellesCode: Record<CodeRetour, string> = {
  ok: "OK",
  mdp_invalide: "Mot de passe invalide",
  bloque: "Parrainage bloqué",
  statut_invalide: "Statut invalide",
  erreur_configuration: "Erreur de configuration",
};

=======
>>>>>>> feature/frontend-admin
type Filtre = "toutes" | ActionJournal;

const filtres: { valeur: Filtre; libelle: string }[] = [
  { valeur: "toutes", libelle: "Toutes" },
  { valeur: "signature", libelle: "Signatures" },
  { valeur: "revocation", libelle: "Révocations" },
  { valeur: "tentative_echouee", libelle: "Tentatives échouées" },
];

function formaterDate(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    timeZone: "UTC",
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default function TableauJournal({
  entrees,
}: {
  entrees: EntreeJournal[];
}) {
  const [filtre, setFiltre] = useState<Filtre>("toutes");

  function compter(f: Filtre) {
    return f === "toutes"
      ? entrees.length
      : entrees.filter((e) => e.action === f).length;
  }

  const affichees = [...entrees]
    .filter((e) => filtre === "toutes" || e.action === filtre)
    .sort((a, b) => b.date_operation.localeCompare(a.date_operation));

  return (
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

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-zinc-500">
              <th className="py-2 pr-4">Date (UTC)</th>
              <th className="py-2 pr-4">Filleul</th>
              <th className="py-2 pr-4">Parrain</th>
              <th className="py-2 pr-4">Action</th>
              <th className="py-2 pr-4">Résultat</th>
              <th className="py-2">Adresse IP</th>
            </tr>
          </thead>
          <tbody>
            {affichees.map((e) => (
              <tr key={e.id} className="border-b border-black/5">
                <td className="whitespace-nowrap py-2 pr-4">
                  {formaterDate(e.date_operation)}
                </td>
                <td className="py-2 pr-4">
                  {e.filleul.prenom} {e.filleul.nom}
                </td>
                <td className="py-2 pr-4">
                  {e.parrain.prenom} {e.parrain.nom}
                </td>
                <td className="py-2 pr-4">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${couleursAction[e.action]}`}
                  >
                    {libellesAction[e.action]}
                  </span>
                </td>
                <td
                  className={`py-2 pr-4 ${
                    e.code_retour === "ok" ? "text-green-700" : "text-red-700"
                  }`}
<<<<<<< HEAD
                >
                  {libellesCode[e.code_retour]}
=======
                  title={decrireCodeRetour(e.code_retour).explication}
                >
                  {decrireCodeRetour(e.code_retour).libelle}
>>>>>>> feature/frontend-admin
                </td>
                <td className="py-2 font-mono text-xs">
                  {e.adresse_ip ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {affichees.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            Aucune entrée pour ce filtre.
          </p>
        )}
      </div>
    </section>
  );
}
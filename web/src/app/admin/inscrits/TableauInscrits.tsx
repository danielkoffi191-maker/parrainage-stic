"use client";

import { useState } from "react";
import type { Inscrit } from "@/lib/admin/types";

type FiltreRole = "tous" | "filleul" | "parrain";
type FiltreCompte = "tous" | "valide" | "attente";

const FILTRES_ROLE: { valeur: FiltreRole; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "filleul", libelle: "Filleuls" },
  { valeur: "parrain", libelle: "Parrains / marraines" },
];

const FILTRES_COMPTE: { valeur: FiltreCompte; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous les comptes" },
  { valeur: "valide", libelle: "Validés" },
  { valeur: "attente", libelle: "En attente" },
];

function libelleRole(i: Inscrit): string {
  if (i.role === "parrain") return i.genre === "marraine" ? "Marraine" : "Parrain";
  return "Filleul";
}

function formaterDate(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    timeZone: "UTC",
    dateStyle: "short",
    timeStyle: "short",
  });
}

/** Minuscules et sans accents, pour une recherche tolérante. */
function normaliser(texte: string) {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function Pastille({ actif, onClick, children }: { actif: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${
        actif ? "border-foreground bg-foreground text-background" : "border-black/10 hover:bg-black/5"
      }`}
    >
      {children}
    </button>
  );
}

export default function TableauInscrits({ inscrits }: { inscrits: Inscrit[] }) {
  const [role, setRole] = useState<FiltreRole>("tous");
  const [compte, setCompte] = useState<FiltreCompte>("tous");
  const [recherche, setRecherche] = useState("");

  const terme = normaliser(recherche.trim());

  const correspondRole = (i: Inscrit, r: FiltreRole) => r === "tous" || i.role === r;
  const correspondCompte = (i: Inscrit, c: FiltreCompte) =>
    c === "tous" || (c === "valide" ? i.valide : !i.valide);

  const affiches = inscrits
    .filter((i) => correspondRole(i, role) && correspondCompte(i, compte))
    .filter((i) =>
      normaliser(
        `${i.prenom} ${i.nom} ${i.pseudo ?? ""} ${i.email} ${i.telephone ?? ""} ${i.chambre ?? ""}`,
      ).includes(terme),
    );

  const nbFilleuls = inscrits.filter((i) => i.role === "filleul").length;
  const nbParrains = inscrits.length - nbFilleuls;
  const nbAttente = inscrits.filter((i) => !i.valide).length;

  const cartes = [
    { titre: "Filleuls inscrits", valeur: nbFilleuls },
    { titre: "Parrains et marraines inscrits", valeur: nbParrains },
    { titre: "Comptes en attente de validation", valeur: nbAttente },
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

      <section className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          {FILTRES_ROLE.map((f) => (
            <Pastille key={f.valeur} actif={role === f.valeur} onClick={() => setRole(f.valeur)}>
              {f.libelle} ({inscrits.filter((i) => correspondRole(i, f.valeur) && correspondCompte(i, compte)).length})
            </Pastille>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {FILTRES_COMPTE.map((f) => (
            <Pastille key={f.valeur} actif={compte === f.valeur} onClick={() => setCompte(f.valeur)}>
              {f.libelle}
            </Pastille>
          ))}
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Nom, nom parrain, e-mail, téléphone, chambre…"
            aria-label="Rechercher un inscrit"
            className="ml-auto w-full rounded-full border border-black/10 px-4 py-1 text-sm sm:w-72"
          />
        </div>

        <div className="mt-4 max-h-[32rem] overflow-auto overscroll-contain rounded-lg">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/10">
                <th className="py-2 pr-4">Nom</th>
                <th className="py-2 pr-4">Nom parrain</th>
                <th className="py-2 pr-4">Rôle</th>
                <th className="py-2 pr-4">Contact</th>
                <th className="py-2 pr-4">Chambre</th>
                <th className="py-2 pr-4">Promotion</th>
                <th className="py-2 pr-4">Compte</th>
                <th className="py-2">Inscrit le (UTC)</th>
              </tr>
            </thead>
            <tbody>
              {affiches.map((i) => (
                <tr key={i.id} className="border-b border-black/5">
                  <td className="py-2 pr-4 font-medium">
                    {i.prenom} {i.nom}
                  </td>
                  <td className="py-2 pr-4">{i.role === "parrain" ? (i.pseudo ?? "—") : "—"}</td>
                  <td className="py-2 pr-4">
                    <span className="badge">{libelleRole(i)}</span>
                  </td>
                  <td className="py-2 pr-4">
                    <div>{i.email}</div>
                    <div className="text-xs text-zinc-500">{i.telephone ?? "—"}</div>
                  </td>
                  <td className="py-2 pr-4">{i.chambre ?? "—"}</td>
                  <td className="py-2 pr-4">{i.promotion ?? "—"}</td>
                  <td className="py-2 pr-4">
                    {i.valide ? (
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">Validé</span>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">En attente</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap py-2">{formaterDate(i.date_creation)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {affiches.length === 0 && (
            <p className="py-6 text-center text-sm text-zinc-500">Aucun inscrit ne correspond à cette recherche.</p>
          )}
        </div>
      </section>
    </>
  );
}

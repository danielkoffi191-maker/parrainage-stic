"use client";

import { useState } from "react";
import type { Inscrit } from "@/lib/admin/types";
import { genererCsv, telechargerCsv } from "@/lib/admin/csv";

type FiltreRole = "tous" | "filleul" | "parrain";

const FILTRES_ROLE: { valeur: FiltreRole; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "filleul", libelle: "Filleuls" },
  { valeur: "parrain", libelle: "Parrains / marraines" },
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
  const [recherche, setRecherche] = useState("");

  const terme = normaliser(recherche.trim());

  const correspondRole = (i: Inscrit, r: FiltreRole) => r === "tous" || i.role === r;

  const affiches = inscrits
    .filter((i) => correspondRole(i, role))
    .filter((i) =>
      normaliser(
        `${i.prenom} ${i.nom} ${i.pseudo ?? ""} ${i.email} ${i.telephone ?? ""} ${i.chambre ?? ""}`,
      ).includes(terme),
    );

  const nbFilleuls = inscrits.filter((i) => i.role === "filleul").length;
  const nbParrains = inscrits.length - nbFilleuls;

  const cartes = [
    { titre: "Inscrits validés", valeur: inscrits.length },
    { titre: "Filleuls", valeur: nbFilleuls },
    { titre: "Parrains et marraines", valeur: nbParrains },
  ];

  // Exporte les lignes affichées (filtre et recherche appliqués).
  function exporter() {
    const entetes = ["Nom", "Prénoms", "Nom parrain", "Rôle", "E-mail", "Téléphone", "Chambre", "Promotion", "Inscrit le (UTC)"];
    const lignes = affiches.map((i) => [
      i.nom,
      i.prenom,
      i.role === "parrain" ? (i.pseudo ?? "") : "",
      libelleRole(i),
      i.email,
      i.telephone ?? "",
      i.chambre ?? "",
      i.promotion ?? "",
      formaterDate(i.date_creation),
    ]);
    const jour = new Date().toISOString().slice(0, 10);
    const suffixe = role === "tous" ? "" : role === "filleul" ? "-filleuls" : "-parrains";
    telechargerCsv(`inscrits${suffixe}-${jour}.csv`, genererCsv([entetes, ...lignes]));
  }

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
              {f.libelle} ({inscrits.filter((i) => correspondRole(i, f.valeur)).length})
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
          <button
            type="button"
            onClick={exporter}
            disabled={affiches.length === 0}
            title={affiches.length === 0 ? "Aucune ligne à exporter" : undefined}
            className="btn btn-primaire"
          >
            Exporter en CSV ({affiches.length})
          </button>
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

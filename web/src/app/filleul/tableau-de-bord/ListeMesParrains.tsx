"use client";

// Liste « Mes parrains » du tableau de bord filleul, avec barre de recherche.
// Recherche sans accents ni majuscules (comme le tableau de bord parrain) sur
// le pseudonyme, le téléphone, la chambre et le statut.

import Link from "next/link";
import { useMemo, useState } from "react";

export type Statut = "en_attente" | "signe" | "revoque";

export type LigneParrain = {
  id: string;
  parrain_id: string;
  statut: Statut;
  /** « Parrain Cheik », « Marraine Mimi »… */
  nom: string;
  /** Pseudonyme seul (« Cheik »), pour le tri alphabétique. */
  pseudo: string;
  telephone: string | null;
  chambre: string | null;
  /** « Signé le … », « En attente depuis le … »… */
  dateStatut: string;
  /** Date ISO de la dernière action, pour le tri « plus récents ». */
  dateTri: string;
};

type Filtre = "tous" | Statut;
type Tri = "statut" | "pseudo" | "chambre" | "recent";

const ORDRE_STATUT: Statut[] = ["en_attente", "signe", "revoque"];

const TRIS: { cle: Tri; libelle: string }[] = [
  { cle: "statut", libelle: "Trier par statut" },
  { cle: "pseudo", libelle: "Trier par pseudonyme (A → Z)" },
  { cle: "chambre", libelle: "Trier par chambre" },
  { cle: "recent", libelle: "Plus récents d'abord" },
];

const LIBELLES: Record<Statut, string> = {
  en_attente: "En attente",
  signe: "Signé",
  revoque: "Révoqué",
};

// Mêmes badges que le tableau de bord parrain.
const COULEURS: Record<Statut, string> = {
  en_attente: "bg-amber-100 text-amber-900",
  signe: "bg-emerald-100 text-emerald-900",
  revoque: "bg-red-100 text-red-900",
};

/** Minuscules sans accents, pour une recherche tolérante (« lumiere » trouve « Lumière »). */
function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function BoutonFaireSigner({ parrainId }: { parrainId: string }) {
  return (
    <Link
      href={`/filleul/parrains/${parrainId}`}
      className="inline-block self-start whitespace-nowrap rounded-lg border border-bordure px-3.5 py-2 text-sm font-semibold text-titre transition-colors hover:border-accent"
    >
      Faire signer
    </Link>
  );
}

function Badge({ statut, titre }: { statut: Statut; titre?: string }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${COULEURS[statut]}`}
      title={titre}
    >
      {LIBELLES[statut]}
    </span>
  );
}

export default function ListeMesParrains({ lignes }: { lignes: LigneParrain[] }) {
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [tri, setTri] = useState<Tri>("statut");

  const nombre = (s: Filtre) =>
    s === "tous" ? lignes.length : lignes.filter((l) => l.statut === s).length;

  const filtres: { cle: Filtre; libelle: string }[] = [
    { cle: "tous", libelle: "Tous" },
    { cle: "en_attente", libelle: "En attente" },
    { cle: "signe", libelle: "Signés" },
    { cle: "revoque", libelle: "Révoqués" },
  ];

  const visibles = useMemo(() => {
    const termes = normaliser(recherche).split(/\s+/).filter(Boolean);
    const filtrees = lignes.filter((l) => {
      if (filtre !== "tous" && l.statut !== filtre) return false;
      if (termes.length === 0) return true;
      const texte = normaliser(
        `${l.nom} ${l.telephone ?? ""} ${l.chambre ?? ""} ${LIBELLES[l.statut]}`,
      );
      // Chaque mot tapé doit se retrouver (« mimi a05 », « attente pilote »…).
      return termes.every((t) => texte.includes(t) || texte.replace(/\s/g, "").includes(t));
    });

    const parNom = (a: LigneParrain, b: LigneParrain) =>
      a.pseudo.localeCompare(b.pseudo, "fr", { sensitivity: "base" });
    return [...filtrees].sort((a, b) => {
      switch (tri) {
        case "pseudo":
          return parNom(a, b);
        case "chambre":
          return (
            (a.chambre ?? "~").localeCompare(b.chambre ?? "~", "fr", { numeric: true }) ||
            parNom(a, b)
          );
        case "recent":
          return b.dateTri.localeCompare(a.dateTri);
        default:
          return ORDRE_STATUT.indexOf(a.statut) - ORDRE_STATUT.indexOf(b.statut) || parNom(a, b);
      }
    });
  }, [lignes, recherche, filtre, tri]);

  if (lignes.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-texte-doux">
        Aucun parrain pour le moment. Ils apparaîtront ici dès que votre compte sera validé.
      </p>
    );
  }

  return (
    <>
      {/* Filtres par statut + tri */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
          {filtres.map((f) => (
            <button
              key={f.cle}
              type="button"
              onClick={() => setFiltre(f.cle)}
              aria-pressed={filtre === f.cle}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                filtre === f.cle
                  ? "bg-accent text-sur-accent"
                  : "bg-champ text-texte-doux hover:text-titre"
              }`}
            >
              {f.libelle} ({nombre(f.cle)})
            </button>
          ))}
        </div>
        <label htmlFor="tri-parrains" className="sr-only">
          Trier la liste
        </label>
        <select
          id="tri-parrains"
          value={tri}
          onChange={(e) => setTri(e.target.value as Tri)}
          className="rounded-lg border border-bordure bg-champ px-3 py-2 text-sm text-texte outline-none focus:border-accent focus:ring-2 focus:ring-accent/40 sm:w-60"
        >
          {TRIS.map((t) => (
            <option key={t.cle} value={t.cle}>
              {t.libelle}
            </option>
          ))}
        </select>
      </div>

      {/* Barre de recherche */}
      <div className="relative mt-3">
        <label htmlFor="recherche-parrain" className="sr-only">
          Rechercher un parrain ou une marraine
        </label>
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-texte-doux"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="recherche-parrain"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          placeholder="Rechercher un pseudonyme, une chambre, un numéro…"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          autoComplete="off"
          className="block w-full rounded-lg border border-bordure bg-champ py-2.5 pl-10 pr-10 text-base text-texte outline-none transition placeholder:text-texte-doux/70 focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40"
        />
        {recherche && (
          <button
            type="button"
            onClick={() => setRecherche("")}
            aria-label="Effacer la recherche"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-0.5 text-lg leading-none text-texte-doux hover:text-titre"
          >
            ×
          </button>
        )}
      </div>

      <p className="mt-2 text-xs text-texte-doux" aria-live="polite">
        {visibles.length} sur {lignes.length} parrains et marraines
      </p>

      {visibles.length === 0 ? (
        <p className="py-10 text-center text-sm text-texte-doux">
          {recherche.trim()
            ? `Aucun parrain ne correspond à « ${recherche.trim()} »${
                filtre !== "tous" ? " avec ce statut" : ""
              }.`
            : "Aucun parrain avec ce statut."}
        </p>
      ) : (
        <>
          {/* Téléphone : cartes */}
          <ul
            className="mt-3 max-h-[26rem] divide-y divide-bordure overflow-y-auto overscroll-contain pr-1 md:hidden"
            aria-label="Liste de mes parrains"
          >
            {visibles.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-texte">{p.nom}</p>
                  <Badge statut={p.statut} />
                </div>
                <p className="text-sm text-texte">
                  {p.telephone ?? "—"} · Chambre {p.chambre ?? "—"}
                </p>
                <p className="text-xs text-texte-doux">{p.dateStatut}</p>
                {p.statut !== "signe" && <BoutonFaireSigner parrainId={p.parrain_id} />}
              </li>
            ))}
          </ul>

          {/* Ordinateur : tableau */}
          <div className="mt-3 hidden max-h-[26rem] overflow-y-auto overscroll-contain rounded-lg border border-bordure md:block">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-carte">
                <tr className="border-b border-bordure text-texte-doux">
                  <th className="p-3 font-medium">Parrain / marraine</th>
                  <th className="p-3 font-medium">Téléphone</th>
                  <th className="p-3 font-medium">Chambre</th>
                  <th className="p-3 font-medium">Statut</th>
                  <th className="p-3 font-medium">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((p) => (
                  <tr key={p.id} className="border-b border-bordure text-texte last:border-b-0">
                    <td className="p-3 font-semibold">{p.nom}</td>
                    <td className="whitespace-nowrap p-3">{p.telephone ?? "—"}</td>
                    <td className="p-3">{p.chambre ?? "—"}</td>
                    <td className="p-3">
                      <Badge statut={p.statut} titre={p.dateStatut} />
                    </td>
                    <td className="p-3 text-right">
                      {p.statut !== "signe" && <BoutonFaireSigner parrainId={p.parrain_id} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

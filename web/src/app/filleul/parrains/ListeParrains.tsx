"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type Parrain = {
  id: string;
  nom: string;
  prenom: string;
  genre: string | null;
  telephone: string | null;
  chambre: string | null;
  promotion: string | null;
};

type Tri = "nom" | "prenom" | "promotion" | "chambre";

const classeChamp =
  "block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition " +
  "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40";

export function ListeParrains({ parrains }: { parrains: Parrain[] }) {
  const [q, setQ] = useState("");
  const [tri, setTri] = useState<Tri>("nom");

  const affiches = useMemo(() => {
    const terme = q.trim().toLowerCase();

    return parrains
      .filter((p) =>
        `${p.nom} ${p.genre ?? ""} ${p.chambre ?? ""} ${p.promotion ?? ""}`
          .toLowerCase()
          .includes(terme)
      )
      .sort((a, b) => (a[tri] ?? "").localeCompare(b[tri] ?? ""));
  }, [parrains, q, tri]);

  function titre(p: Parrain) {
    // La base enregistre « parrain » ou « marraine » (colonne profiles.genre).
    const estMarraine = p.genre === "marraine";
    return `${estMarraine ? "Marraine" : "Parrain"} ${p.prenom} ${p.nom}`;
  }

  return (
    <section className="w-full max-w-5xl rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-titre sm:text-3xl">Parrains</h1>
      <p className="mt-1 text-sm text-texte-doux">
        {affiches.length} sur {parrains.length} parrains
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher un nom, une chambre, une promotion…"
          className={`${classeChamp} flex-1`}
        />

        <select
          value={tri}
          onChange={(e) => setTri(e.target.value as Tri)}
          className={`${classeChamp} sm:w-56`}
        >
          <option value="nom">Trier par nom</option>
          <option value="prenom">Trier par prénom</option>
          <option value="promotion">Trier par promotion</option>
          <option value="chambre">Trier par chambre</option>
        </select>
      </div>

      {affiches.length === 0 && (
        <p className="mt-6 text-sm text-texte-doux">Aucun parrain ou marraine trouvé.</p>
      )}

      {/* Mobile : cartes */}
      <ul className="mt-6 space-y-3 md:hidden">
        {affiches.map((p) => (
          <li key={p.id} className="rounded-xl border border-bordure p-4">
            <Link
              href={`/filleul/parrains/${p.id}`}
              className="font-semibold text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
            >
              {titre(p)}
            </Link>
            <p className="mt-1 text-sm text-texte-doux">
              {p.telephone ?? "—"} · Chambre {p.chambre ?? "—"} · {p.promotion ?? "—"}
            </p>
          </li>
        ))}
      </ul>

      {/* Desktop : tableau */}
      <table className="mt-6 hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="border-b border-bordure text-texte-doux">
            <th className="p-3 font-medium">Nom</th>
            <th className="p-3 font-medium">Téléphone</th>
            <th className="p-3 font-medium">Chambre</th>
          </tr>
        </thead>
        <tbody>
          {affiches.map((p) => (
            <tr key={p.id} className="border-b border-bordure text-texte">
              <td className="p-3">
                <Link
                  href={`/filleul/parrains/${p.id}`}
                  className="font-semibold text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
                >
                  {titre(p)}
                </Link>
              </td>
              <td className="p-3">{p.telephone ?? "—"}</td>
              <td className="p-3">{p.chambre ?? "—"}</td>
              <td className="p-3">{p.promotion ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
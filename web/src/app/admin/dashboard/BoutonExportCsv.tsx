"use client";

import type { Parrainage, Statut } from "@/lib/admin/types";
import { genererCsv, telechargerCsv } from "@/lib/admin/csv";

const libelles: Record<Statut, string> = {
  en_attente: "En attente",
  signe: "Signé",
  revoque: "Révoqué",
};

function formaterDate(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleDateString("fr-FR", { timeZone: "UTC" })
    : "";
}

export default function BoutonExportCsv({
  parrainages,
}: {
  parrainages: Parrainage[];
}) {
  function exporter() {
    const entetes = [
      "Filleul",
      "Parrain",
      "Statut",
      "Date de création",
      "Date de signature",
      "Date de révocation",
    ];

    const lignes = parrainages.map((p) => [
      `${p.filleul.prenom} ${p.filleul.nom}`,
      `${p.parrain.prenom} ${p.parrain.nom}`,
      libelles[p.statut],
      formaterDate(p.date_creation),
      formaterDate(p.date_signature),
      formaterDate(p.date_revocation),
    ]);

    const jour = new Date().toISOString().slice(0, 10);
    telechargerCsv(
      `parrainages-${jour}.csv`,
      genererCsv([entetes, ...lignes]),
    );
  }

  return (
    <button
      type="button"
      onClick={exporter}
      className="rounded-full bg-[var(--admin-accent)] px-4 py-1.5 text-sm font-medium text-[var(--admin-fond)] transition-colors hover:bg-[var(--admin-accent-survol)]"
    >
      Exporter en CSV
    </button>
  );
}
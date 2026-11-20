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
  suffixeNom = "",
}: {
  parrainages: Parrainage[];
  suffixeNom?: string;
}) {
  const vide = parrainages.length === 0;

  function exporter() {
    const entetes = [
      "Filleul",
      "Promotion",
      "Parrain",
      "Statut",
      "Date de création",
      "Date de signature",
      "Date de révocation",
    ];

    const lignes = parrainages.map((p) => [
      `${p.filleul.prenom} ${p.filleul.nom}`,
      p.filleul.promotion ?? "",
      `${p.parrain.prenom} ${p.parrain.nom}`,
      libelles[p.statut],
      formaterDate(p.date_creation),
      formaterDate(p.date_signature),
      formaterDate(p.date_revocation),
    ]);

    const jour = new Date().toISOString().slice(0, 10);
    const nom = suffixeNom
      ? `parrainages-${suffixeNom}-${jour}.csv`
      : `parrainages-${jour}.csv`;

    telechargerCsv(nom, genererCsv([entetes, ...lignes]));
  }

  return (
    <button
      type="button"
      onClick={exporter}
      disabled={vide}
      title={vide ? "Aucune ligne à exporter pour ces filtres" : undefined}
      className="btn btn-primaire"
    >
      Exporter en CSV ({parrainages.length})
    </button>
  );
}
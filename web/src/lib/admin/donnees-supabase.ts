import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Parrainage, Promotion, Statut } from "./types";

type Embed<T> = T | T[] | null;
type Profil = { prenom: string; nom: string; promotion?: string | null };

type LigneParrainage = {
  id: string;
  statut: Statut;
  date_creation: string;
  date_signature: string | null;
  date_revocation: string | null;
  filleul: Embed<Profil>;
  parrain: Embed<Profil>;
};

function premier<T>(valeur: Embed<T>): T | null {
  if (Array.isArray(valeur)) return valeur[0] ?? null;
  return valeur ?? null;
}

function versPromotion(valeur: string | null | undefined): Promotion | null {
  return valeur === "25 INP" || valeur === "26 INP" ? valeur : null;
}

export async function chargerParrainages(): Promise<Parrainage[]> {
  // Ces données dépendent de la session du visiteur : on demande à Next.js
  // de les lire à chaque requête, jamais pendant une préparation à l'avance.
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("parrainages")
    .select(
      `
      id,
      statut,
      date_creation,
      date_signature,
      date_revocation,
      filleul:profiles!parrainages_filleul_id_fkey(prenom, nom, promotion),
      parrain:profiles!parrainages_parrain_id_fkey(prenom, nom)
    `,
    )
    .order("date_creation", { ascending: false });

  if (error) {
    throw new Error(`Lecture des parrainages impossible : ${error.message}`);
  }

  const lignes = (data ?? []) as unknown as LigneParrainage[];

  return lignes.map((l) => {
    const filleul = premier(l.filleul);
    const parrain = premier(l.parrain);
    return {
      id: l.id,
      filleul: {
        prenom: filleul?.prenom ?? "(inconnu)",
        nom: filleul?.nom ?? "",
        promotion: versPromotion(filleul?.promotion),
      },
      parrain: {
        prenom: parrain?.prenom ?? "(inconnu)",
        nom: parrain?.nom ?? "",
      },
      statut: l.statut,
      date_creation: l.date_creation,
      date_signature: l.date_signature,
      date_revocation: l.date_revocation,
    };
  });
}
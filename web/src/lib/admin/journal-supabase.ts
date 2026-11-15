import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ActionJournal, CodeRetour, EntreeJournal } from "./types";

// Nombre maximum d'entrées chargées : les plus récentes.
export const LIMITE_JOURNAL = 500;

type Embed<T> = T | T[] | null;
type Personne = { prenom: string; nom: string };

type LigneJournal = {
  id: string;
  action: ActionJournal;
  code_retour: CodeRetour;
  date_operation: string;
  adresse_ip: string | null;
  parrainage: Embed<{
    filleul: Embed<Personne>;
    parrain: Embed<Personne>;
  }>;
};

function premier<T>(valeur: Embed<T>): T | null {
  if (Array.isArray(valeur)) return valeur[0] ?? null;
  return valeur ?? null;
}

function personne(valeur: Embed<Personne> | undefined): Personne {
  const p = valeur ? premier(valeur) : null;
  return { prenom: p?.prenom ?? "(inconnu)", nom: p?.nom ?? "" };
}

export async function chargerJournal(): Promise<EntreeJournal[]> {
  // Données propres à la session du visiteur : lues à chaque requête.
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("journal_signatures")
    .select(
      `
      id,
      action,
      code_retour,
      date_operation,
      adresse_ip,
      parrainage:parrainages(
        filleul:profiles!parrainages_filleul_id_fkey(prenom, nom),
        parrain:profiles!parrainages_parrain_id_fkey(prenom, nom)
      )
    `,
    )
    .order("date_operation", { ascending: false })
    .limit(LIMITE_JOURNAL);

  if (error) {
    throw new Error(`Lecture du journal impossible : ${error.message}`);
  }

  const lignes = (data ?? []) as unknown as LigneJournal[];

  return lignes.map((l) => {
    const parrainage = l.parrainage ? premier(l.parrainage) : null;
    return {
      id: l.id,
      filleul: personne(parrainage?.filleul),
      parrain: personne(parrainage?.parrain),
      action: l.action,
      code_retour: l.code_retour,
      date_operation: l.date_operation,
      adresse_ip: l.adresse_ip,
    };
  });
}
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ParrainageVerrouille } from "./types";

type Embed<T> = T | T[] | null;
type Personne = { prenom: string; nom: string };

type LigneVerrou = {
  id: string;
  echecs_consecutifs: number;
  echecs_cumules: number;
  bloque_jusqua: string | null;
  bloque_definitivement: boolean;
  filleul: Embed<Personne>;
  parrain: Embed<Personne>;
};

function personne(valeur: Embed<Personne>): Personne {
  const p = Array.isArray(valeur) ? (valeur[0] ?? null) : valeur;
  return { prenom: p?.prenom ?? "(inconnu)", nom: p?.nom ?? "" };
}

export async function chargerVerrous(): Promise<ParrainageVerrouille[]> {
  // Données propres à chaque requête (session de l'admin).
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("parrainages")
    .select(
      `
      id,
      echecs_consecutifs,
      echecs_cumules,
      bloque_jusqua,
      bloque_definitivement,
      filleul:profiles!parrainages_filleul_id_fkey(prenom, nom),
      parrain:profiles!parrainages_parrain_id_fkey(prenom, nom)
    `,
    )
    // Migration 029 : un parrainage bloqué le reste jusqu'au déblocage par un
    // admin (bloque_jusqua ne sert plus qu'aux anciens blocages de 24 h).
    .or("bloque_definitivement.eq.true,bloque_jusqua.not.is.null")
    .order("echecs_cumules", { ascending: false });

  if (error) {
    throw new Error(`Lecture des verrous impossible : ${error.message}`);
  }

  const lignes = (data ?? []) as unknown as LigneVerrou[];

  return lignes.map((l) => ({
    id: l.id,
    filleul: personne(l.filleul),
    parrain: personne(l.parrain),
    echecs_consecutifs: l.echecs_consecutifs,
    echecs_cumules: l.echecs_cumules,
    bloque_jusqua: l.bloque_jusqua,
    bloque_definitivement: l.bloque_definitivement,
  }));
}
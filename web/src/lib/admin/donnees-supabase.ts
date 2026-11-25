import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type {
  FilleulAdmin,
  ParrainAdmin,
  Parrainage,
  Promotion,
  Statut,
} from "./types";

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

type LigneParrain = {
  id: string;
  prenom: string;
  nom: string;
  genre: string | null;
  telephone: string | null;
  chambre: string | null;
  valide: boolean;
  nom_parrain: string | null;
  parrainages: { statut: Statut }[] | null;
};

export async function chargerParrains(): Promise<ParrainAdmin[]> {
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      id,
      prenom,
      nom,
      genre,
      telephone,
      chambre,
      valide,
      nom_parrain,
      parrainages!parrainages_parrain_id_fkey(statut)
    `,
    )
    .eq("role", "parrain")
    .order("nom");

  if (error) {
    throw new Error(`Lecture des parrains impossible : ${error.message}`);
  }

  const lignes = (data ?? []) as unknown as LigneParrain[];

  return lignes.map((l) => ({
    id: l.id,
    prenom: l.prenom,
    nom: l.nom,
    genre: l.genre === "marraine" ? "marraine" : "parrain",
    telephone: l.telephone,
    chambre: l.chambre,
    valide: l.valide,
    pseudo: l.nom_parrain,
    parrainages: l.parrainages ?? [],
  }));
}

type LigneFilleul = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string | null;
  promotion: string | null;
  parrainages: { statut: Statut }[] | null;
};

export async function chargerFilleuls(): Promise<FilleulAdmin[]> {
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      id,
      prenom,
      nom,
      email,
      telephone,
      promotion,
      parrainages!parrainages_filleul_id_fkey(statut)
    `,
    )
    .eq("role", "filleul")
    .eq("valide", true)
    .order("nom");

  if (error) {
    throw new Error(`Lecture des filleuls impossible : ${error.message}`);
  }

  const lignes = (data ?? []) as unknown as LigneFilleul[];

  return lignes.map((l) => ({
    id: l.id,
    prenom: l.prenom,
    nom: l.nom,
    email: l.email,
    telephone: l.telephone,
    promotion: versPromotion(l.promotion),
    parrainages: l.parrainages ?? [],
  }));
}
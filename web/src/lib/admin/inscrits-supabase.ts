import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Inscrit, Promotion } from "./types";

type LigneInscrit = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string | null;
  chambre: string | null;
  promotion: string | null;
  date_creation: string;
  role: string;
  genre: string | null;
  nom_parrain: string | null;
  valide: boolean;
};

function versPromotion(valeur: string | null): Promotion | null {
  return valeur === "25 INP" || valeur === "26 INP" ? valeur : null;
}

/** Tous les comptes filleul et parrain / marraine validés par un administrateur. */
export async function chargerTousLesInscrits(): Promise<Inscrit[]> {
  // Données propres à la session du visiteur : lues à chaque requête.
  await connection();

  const supabase = await createClient();

  // La politique « profiles_select » (migration 025) n'ouvre tous les profils qu'aux admins.
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, prenom, nom, email, telephone, chambre, promotion, date_creation, role, genre, nom_parrain, valide",
    )
    .in("role", ["filleul", "parrain"])
    .eq("valide", true)
    .order("date_creation", { ascending: false });

  if (error) {
    throw new Error(`Lecture des inscrits impossible : ${error.message}`);
  }

  const lignes = (data ?? []) as unknown as LigneInscrit[];

  return lignes.map((l) => ({
    id: l.id,
    prenom: l.prenom,
    nom: l.nom,
    email: l.email,
    telephone: l.telephone,
    chambre: l.chambre,
    promotion: versPromotion(l.promotion),
    date_creation: l.date_creation,
    role: l.role === "parrain" ? "parrain" : "filleul",
    genre: l.genre === "marraine" ? "marraine" : l.genre === "parrain" ? "parrain" : null,
    pseudo: l.nom_parrain,
    valide: l.valide,
  }));
}

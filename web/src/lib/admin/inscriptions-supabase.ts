import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { FilleulInscrit, Promotion } from "./types";

type LigneInscrit = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string | null;
  promotion: string | null;
  date_creation: string;
  role: string;
  genre: string | null;
  nom_parrain: string | null;
};

function versPromotion(valeur: string | null): Promotion | null {
  return valeur === "25 INP" || valeur === "26 INP" ? valeur : null;
}

export async function chargerInscriptions(): Promise<FilleulInscrit[]> {
  // Données propres à la session du visiteur : lues à chaque requête.
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, prenom, nom, email, telephone, promotion, date_creation, role, genre, nom_parrain")
    // Filleuls inscrits et parrains / marraines créés par « Créer un compte » :
    // tous deux sont validés par valider_inscription() (migration 025).
    .in("role", ["filleul", "parrain"])
    .eq("valide", false)
    .order("date_creation", { ascending: true });

  if (error) {
    throw new Error(`Lecture des inscriptions impossible : ${error.message}`);
  }

  const lignes = (data ?? []) as unknown as LigneInscrit[];

  return lignes.map((l) => ({
    id: l.id,
    prenom: l.prenom,
    nom: l.nom,
    email: l.email,
    telephone: l.telephone,
    promotion: versPromotion(l.promotion),
    date_creation: l.date_creation,
    role: l.role === "parrain" ? "parrain" : "filleul",
    genre: l.genre,
    pseudo: l.nom_parrain,
  }));
}
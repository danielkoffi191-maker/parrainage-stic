// Ces types reprennent les colonnes de la base de données de P1.
export type Statut = "en_attente" | "signe" | "revoque";

export type Parrainage = {
  id: string;
  filleul: { prenom: string; nom: string };
  parrain: { prenom: string; nom: string };
  statut: Statut;
  date_creation: string;
  date_signature: string | null;
  date_revocation: string | null;
};
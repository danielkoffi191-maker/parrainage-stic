// Ces types reprennent les colonnes de la base de données de P1.
export type Statut = "en_attente" | "signe" | "revoque";

export type Parrainage = {
  id: string;
  filleul: { prenom: string; nom: string; promotion: Promotion | null };
  parrain: { prenom: string; nom: string };
  statut: Statut;
  date_creation: string;
  date_signature: string | null;
  date_revocation: string | null;
};

// « deblocage » : parrainage débloqué par un admin (migration 029).
export type ActionJournal = "tentative_echouee" | "signature" | "revocation" | "deblocage";

export type CodeRetour =
  | "ok"
  | "mdp_invalide"
  | "bloque"
  | "statut_invalide"
  | "erreur_configuration";

export type EntreeJournal = {
  id: string;
  filleul: { prenom: string; nom: string };
  parrain: { prenom: string; nom: string };
  action: ActionJournal;
  code_retour: CodeRetour;
  date_operation: string;
  adresse_ip: string | null;
};

export type Genre = "parrain" | "marraine";

export type ParrainAdmin = {
  id: string;
  prenom: string;
  nom: string;
  genre: Genre;
  telephone: string | null;
  chambre: string | null;
  valide?: boolean;
  /** Pseudo choisi par le parrain (colonne nom_parrain), visible des filleuls. */
  pseudo?: string | null;
  parrainages: { statut: Statut }[];
};

export type Promotion = "25 INP" | "26 INP";

export type FilleulInscrit = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string | null;
  promotion: Promotion | null;
  date_creation: string;
  /** Compte en attente : filleul (inscription) ou parrain / marraine (« Créer un compte »). */
  role?: "filleul" | "parrain";
  /** Pour un parrain : « parrain » ou « marraine ». */
  genre?: string | null;
  /** Pour un parrain : pseudo choisi (colonne nom_parrain). */
  pseudo?: string | null;
};

export type ParrainageVerrouille = {
  id: string;
  filleul: { prenom: string; nom: string };
  parrain: { prenom: string; nom: string };
  echecs_consecutifs: number;
  echecs_cumules: number;
  bloque_jusqua: string | null;
  bloque_definitivement: boolean;
};

export type FilleulAdmin = {
  id: string;
  prenom: string;
  nom: string;
  promotion: Promotion | null;
  email: string;
  telephone: string | null;
  parrainages: { statut: Statut }[];
};
/** Un compte filleul ou parrain / marraine, validé ou non (page « Inscrits »). */
export type Inscrit = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string | null;
  chambre: string | null;
  promotion: Promotion | null;
  date_creation: string;
  role: "filleul" | "parrain";
  genre: Genre | null;
  /** Pour un parrain : pseudo choisi (colonne nom_parrain). */
  pseudo: string | null;
  valide: boolean;
};

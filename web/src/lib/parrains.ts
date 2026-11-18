// Affichage d'un parrain côté filleul : jamais son nom ni son prénom
// (retirés de la vue parrains_public, migration 022), mais son pseudonyme
// (colonne nom_parrain, migration 023), précédé de « Parrain » ou « Marraine ».

export function nomParrainAffiche(genre: string | null, nomParrain: string | null): string {
  const role = genre === "marraine" ? "Marraine" : "Parrain";
  const pseudo = nomParrain?.trim();
  return pseudo ? `${role} ${pseudo}` : `${role} (pseudonyme non renseigné)`;
}

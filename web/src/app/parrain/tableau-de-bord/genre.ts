// Mots qui changent selon le genre du compte (colonne profiles.genre :
// "parrain" ou "marraine"). Sans genre connu, on reste au masculin
// « parrain », comme le reste de la plateforme.

export type Genre = string | null | undefined;

export function motsGenre(genre: Genre) {
  const marraine = genre === "marraine";
  return {
    /** « parrain » ou « marraine » */
    role: marraine ? "marraine" : "parrain",
    /** « Parrain » ou « Marraine » */
    Role: marraine ? "Marraine" : "Parrain",
    /** Accord féminin : « autorisé » + e → « autorisée » */
    e: marraine ? "e" : "",
  };
}

/** Message « accès refusé » accordé au genre. */
export function messageAccesRefuse(genre: Genre, action: string): string {
  return `Vous n'êtes pas autorisé${motsGenre(genre).e} à ${action}.`;
}

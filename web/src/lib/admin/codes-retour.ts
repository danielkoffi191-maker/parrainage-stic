type DescriptionCode = { libelle: string; explication: string };

const CODES: Record<string, DescriptionCode> = {
  ok: {
    libelle: "OK",
    explication: "L'opération a réussi.",
  },
  mdp_invalide: {
    libelle: "Mot de passe invalide",
    explication: "Le mot de passe de signature saisi est incorrect.",
  },
  bloque: {
    libelle: "Parrainage bloqué",
    explication:
      "Le parrainage est verrouillé : temporairement après 3 échecs consécutifs, définitivement après 5 échecs cumulés.",
  },
  statut_invalide: {
    libelle: "Statut invalide",
    explication:
      "Le parrainage n'est pas dans un état qui autorise cette action.",
  },
  erreur_configuration: {
    libelle: "Erreur de configuration",
    explication:
      "Un problème de configuration côté serveur a empêché l'opération. À signaler à l'équipe technique.",
  },
};

// Accepte n'importe quel texte : un code inconnu ne fait jamais planter l'écran.
export function decrireCodeRetour(code: string): DescriptionCode {
  if (Object.hasOwn(CODES, code)) {
    return CODES[code];
  }
  return {
    libelle: "Erreur inconnue",
    explication: `Code non reconnu : ${code}. Signalez-le à l'équipe technique.`,
  };
}
// FICHIER PROVISOIRE (KARAMOKO HASSAN) — à remplacer par MALICK.
// Le commit « ajout recherche genre parrains » importe ce composant sans
// l'avoir ajouté : l'import manquant empêchait tout le site de compiler.

import Link from "next/link";

export default function FormulaireNouveauMotDePasseFilleul() {
  return (
    <div className="mt-6 text-center">
      <p className="text-sm leading-relaxed text-texte-doux">
        Cette page est en cours de préparation. Contactez l&apos;administration si vous
        devez changer votre mot de passe.
      </p>
      <Link
        href="/connexion"
        className="mt-6 inline-block text-sm font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
      >
        Retour à la connexion
      </Link>
    </div>
  );
}

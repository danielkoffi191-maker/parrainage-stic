"use client";

// Page d'arrivée du lien de réinitialisation du mot de passe de CONNEXION.
// Le parrain clique sur le lien reçu par e-mail (envoyé par Supabase) et atterrit
// ici avec une session de récupération. Il choisit un nouveau mot de passe de
// connexion, enregistré via supabase.auth.updateUser.
// (Le mot de passe de signature, lui, a sa propre procédure.)

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/clients";

const CLASSE_CHAMP =
  "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition " +
  "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

export default function FormulaireNouveauMotDePasse() {
  const router = useRouter();
  const [mdp, setMdp] = useState("");
  const [mdp2, setMdp2] = useState("");
  const [voir, setVoir] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState(false);
  const [chargement, setChargement] = useState(false);

  // Au chargement, le client Supabase traite automatiquement le jeton de
  // récupération présent dans l'URL (il établit une session temporaire).
  useEffect(() => {
    createClient();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);

    if (mdp.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (mdp !== mdp2) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setChargement(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: mdp });

    if (error) {
      setErreur(
        "Impossible d'enregistrer le mot de passe. Le lien a peut-être expiré ou déjà été utilisé ; redemandez une réinitialisation."
      );
      setChargement(false);
      return;
    }

    setSucces(true);
    setTimeout(() => router.replace("/parrain/connexions"), 2500);
  }

  if (succes) {
    return (
      <div className="mt-6 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl font-bold text-sur-accent">
          ✓
        </div>
        <p className="text-base font-semibold text-titre">Mot de passe modifié.</p>
        <p className="mt-2 text-sm leading-relaxed text-texte-doux">
          Vous pouvez maintenant vous connecter. Redirection en cours…
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
      {erreur && (
        <div
          role="alert"
          className="rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur"
        >
          {erreur}
        </div>
      )}

      <div>
        <label htmlFor="mdp" className="text-sm font-medium text-texte">
          Nouveau mot de passe de connexion
        </label>
        <div className="relative">
          <input
            id="mdp"
            type={voir ? "text" : "password"}
            autoComplete="new-password"
            value={mdp}
            onChange={(e) => setMdp(e.target.value)}
            disabled={chargement}
            className={`${CLASSE_CHAMP} pr-24`}
          />
          <button
            type="button"
            onClick={() => setVoir((v) => !v)}
            aria-pressed={voir}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-medium text-texte-doux hover:text-titre"
          >
            {voir ? "Masquer" : "Afficher"}
          </button>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-texte-doux">
          Au moins 6 caractères. Tous les caractères sont autorisés.
        </p>
      </div>

      <div>
        <label htmlFor="mdp2" className="text-sm font-medium text-texte">
          Confirmer le mot de passe
        </label>
        <input
          id="mdp2"
          type={voir ? "text" : "password"}
          autoComplete="new-password"
          value={mdp2}
          onChange={(e) => setMdp2(e.target.value)}
          disabled={chargement}
          className={CLASSE_CHAMP}
        />
      </div>

      <button
        type="submit"
        disabled={chargement}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {chargement && (
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-sur-accent border-t-transparent" />
        )}
        {chargement ? "Enregistrement…" : "Enregistrer le mot de passe"}
      </button>

      <p className="text-center text-sm text-texte-doux">
        <Link
          href="/parrain/connexions"
          className="font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Retour à la connexion
        </Link>
      </p>
    </form>
  );
}

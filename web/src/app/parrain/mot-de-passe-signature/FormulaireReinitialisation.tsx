"use client";

// Réinitialisation du mot de passe de CONNEXION d'un parrain (Supabase Auth,
// resetPasswordForEmail). Le parrain saisit son e-mail, reçoit un lien et
// choisit un nouveau mot de passe sur /parrain/nouveau-mot-de-passe.
// Le mot de passe de SIGNATURE se gère depuis le tableau de bord
// (onglet « Mon profil ») : il faut être connecté.
// Pour ne pas révéler quels e-mails ont un compte, le message de confirmation
// est le même que l'adresse existe ou non.

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/clients";

const CLASSE_CHAMP =
  "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition " +
  "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

export default function FormulaireReinitialisation() {
  const [email, setEmail] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);

    const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailValide.test(email.trim())) {
      setErreur("Saisissez une adresse e-mail valide.");
      return;
    }

    setChargement(true);
    try {
      const supabase = createClient();
      await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/parrain/nouveau-mot-de-passe`,
      });
      // Même message dans tous les cas (on ne révèle pas si l'e-mail a un compte).
      setEnvoye(true);
    } catch {
      setErreur("Impossible de joindre le serveur. Vérifiez votre connexion internet.");
    } finally {
      setChargement(false);
    }
  }

  // Écran de confirmation.
  if (envoye) {
    return (
      <div className="mt-6 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl font-bold text-sur-accent">
          ✓
        </div>
        <p className="text-base font-semibold text-titre">E-mail envoyé.</p>
        <p className="mt-2 text-sm leading-relaxed text-texte-doux">
          Si un compte parrain ou marraine est associé à cette adresse, un lien pour choisir un nouveau mot
          de passe de connexion vient de vous être envoyé. Pensez à vérifier vos courriers
          indésirables.
        </p>
        <Link
          href="/parrain/connexion"
          className="mt-6 inline-block text-sm font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} noValidate className="mt-6 space-y-6">
      {erreur && (
        <div
          role="alert"
          className="rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur"
        >
          {erreur}
        </div>
      )}

      <div>
        <label htmlFor="email" className="text-sm font-medium text-texte">
          Votre adresse e-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="nom@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={chargement}
          className={CLASSE_CHAMP}
        />
        <p className="mt-2 text-xs leading-relaxed text-texte-doux">
          Vous recevrez un lien pour choisir un nouveau mot de passe de connexion. Pour le mot de
          passe de signature, connectez-vous puis ouvrez l&apos;onglet « Mon profil ».
        </p>
      </div>

      <button
        type="submit"
        disabled={chargement}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {chargement && (
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-sur-accent border-t-transparent" />
        )}
        {chargement ? "Envoi…" : "Envoyer le lien"}
      </button>

      <p className="text-center text-sm text-texte-doux">
        <Link
          href="/parrain/connexion"
          className="font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Retour à la connexion
        </Link>
      </p>
    </form>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/clients";

const CLASSE_CHAMP =
  "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition " +
  "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

export default function FormulaireReinitialisationFilleul() {
  const [email, setEmail] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);

    const emailNormalise = email.trim().toLowerCase();
    const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValide.test(emailNormalise)) {
      setErreur("Saisissez une adresse e-mail valide.");
      return;
    }

    setChargement(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.resetPasswordForEmail(
        emailNormalise,
        {
         // Page dédiée aux filleuls (sans paramètre ?role=, plus simple à
          // autoriser dans les « Redirect URLs » de Supabase).
          redirectTo: `${window.location.origin}/nouveau-mot-de-passe-filleul`,
        }
      );

      if (error) {
        throw error;
      }

      setEnvoye(true);
    } catch {
      setErreur(
        "Impossible d’envoyer le lien. Vérifiez votre connexion internet et réessayez."
      );
    } finally {
      setChargement(false);
    }
  }

  if (envoye) {
    return (
      <div className="mt-6 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl font-bold text-sur-accent">
          ✓
        </div>

        <p className="text-base font-semibold text-titre">E-mail envoyé.</p>

        <p className="mt-2 text-sm leading-relaxed text-texte-doux">

          Si un compte filleul est associé à cette adresse, vous allez recevoir
          un e-mail avec un lien pour choisir un nouveau mot de passe. Ouvrez-le
          sur cet appareil, dans ce navigateur, dans l&apos;heure qui suit.
          Pensez à vérifier vos courriers indésirables.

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
          required
          className={CLASSE_CHAMP}
        />

        <p className="mt-2 text-xs leading-relaxed text-texte-doux">
          Saisissez l&apos;adresse utilisée lors de votre inscription : vous
          recevrez un lien pour choisir un nouveau mot de passe.
        </p>
      </div>

      <button
        type="submit"
        disabled={chargement}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {chargement ? "Envoi…" : "Envoyer le lien"}
      </button>

      <p className="text-center text-sm text-texte-doux">
        <Link
          href="/connexion"
          className="font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Retour à la connexion
        </Link>
      </p>
    </form>
  );
}
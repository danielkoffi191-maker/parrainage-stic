"use client";

// Réinitialisation des mots de passe parrain (deux procédures séparées) :
//   - mot de passe de CONNEXION : géré par Supabase Auth (resetPasswordForEmail) ;
//   - mot de passe de SIGNATURE : géré par l'Edge Function "reinitialiser-signature"
//     (backend, Personne 1), car il est stocké haché dans secrets_parrains.
// Dans les deux cas : le parrain saisit son e-mail, reçoit un lien, et choisit
// un nouveau mot de passe depuis ce lien.
// Pour ne pas révéler quels e-mails ont un compte, le message de confirmation
// est le même que l'adresse existe ou non.

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/clients";

type TypeMdp = "connexion" | "signature";

const CLASSE_CHAMP =
  "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition " +
  "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

export default function FormulaireReinitialisation() {
  const [type, setType] = useState<TypeMdp>("connexion");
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
      if (type === "connexion") {
        // Procédure intégrée de Supabase : envoi d'un lien de réinitialisation.
        const supabase = createClient();
        await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
          redirectTo: `${window.location.origin}/parrain/nouveau-mot-de-passe`,
        });
      } else {
        // Procédure custom (mot de passe de signature) : Edge Function backend.
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/reinitialiser-signature`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({ email: email.trim().toLowerCase(), base_url: window.location.origin }),
          }
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
      }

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
          Si un compte parrain est associé à cette adresse, un lien pour choisir
          un nouveau{" "}
          {type === "connexion" ? "mot de passe de connexion" : "mot de passe de signature"}{" "}
          vient de vous être envoyé. Pensez à vérifier vos courriers indésirables.
        </p>
        <Link
          href="/parrain/connexions"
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

      {/* Choix du mot de passe à réinitialiser */}
      <fieldset>
        <legend className="text-sm font-semibold text-titre">
          Quel mot de passe avez-vous oublié ?
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <CarteChoix label="Connexion" valeur="connexion" actif={type === "connexion"} onClick={setType} disabled={chargement} />
          <CarteChoix label="Signature" valeur="signature" actif={type === "signature"} onClick={setType} disabled={chargement} />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-texte-doux">
          {type === "connexion"
            ? "Le mot de passe pour entrer dans votre espace."
            : "Le mot de passe qui confirme une signature ou une révocation."}
        </p>
      </fieldset>

      {/* Adresse e-mail */}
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
          href="/parrain/connexions"
          className="font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Retour à la connexion
        </Link>
      </p>
    </form>
  );
}

// Carte de choix (Connexion / Signature).
function CarteChoix({
  label,
  valeur,
  actif,
  onClick,
  disabled,
}: {
  label: string;
  valeur: TypeMdp;
  actif: boolean;
  onClick: (v: TypeMdp) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(valeur)}
      disabled={disabled}
      aria-pressed={actif}
      className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-base font-medium transition-colors disabled:opacity-60 ${
        actif
          ? "border-accent bg-accent/10 text-titre"
          : "border-bordure bg-champ text-texte hover:border-accent/50"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
          actif ? "border-accent bg-accent text-sur-accent" : "border-bordure"
        }`}
      >
        {actif ? "✓" : ""}
      </span>
      {label}
    </button>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

const TEXTES = {
  filleul: {
    message:
      "Votre inscription a bien été enregistrée. Un administrateur doit valider votre compte avant que vous puissiez accéder à votre espace.",
    connexion: "/connexion",
  },
  parrain: {
    message:
      "Votre compte parrain / marraine n'est pas encore activé. Un administrateur doit le valider avant que vous puissiez accéder à votre espace.",
    connexion: "/parrain/connexion",
  },
} as const;

export default function MessageAttente() {
  const role = useSearchParams().get("role") === "parrain" ? "parrain" : "filleul";
  const texte = TEXTES[role];

  return (
    <>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/20 text-titre">
        {/* Sablier */}
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 2h12M6 22h12M7 2v4a5 5 0 0 0 10 0V2M7 22v-4a5 5 0 0 1 10 0v4" />
        </svg>
      </div>

      <h1 className="mt-5 text-2xl font-bold text-titre">En attente de validation</h1>
      <p className="mt-3 text-sm leading-relaxed text-texte">{texte.message}</p>
      <p className="mt-3 text-sm leading-relaxed text-texte-doux">
        Réessayez de vous connecter plus tard. Si l&apos;attente vous semble longue, contactez
        l&apos;administration de la plateforme.
      </p>

      <Link
        href={texte.connexion}
        className="mt-6 flex w-full items-center justify-center rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol"
      >
        Retour à la connexion
      </Link>
      <Link
        href="/"
        className="mt-4 inline-block text-sm font-medium text-texte-doux underline decoration-bordure underline-offset-4 hover:text-titre"
      >
        Retour à l&apos;accueil
      </Link>
    </>
  );
}

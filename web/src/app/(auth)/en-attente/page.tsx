import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: "Compte en attente | Parrainage STIC",
};

export default function PageEnAttenteFilleul() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo largeur={170} priority />
        </div>

        <section className="rounded-2xl border border-bordure bg-carte p-6 text-center shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-titre sm:text-3xl">
            Compte en attente de validation
          </h1>
          <p className="mt-1 text-sm text-texte-doux">Espace filleul</p>

          <p className="mt-6 text-sm leading-relaxed text-texte">
            Votre inscription a bien été enregistrée. Un administrateur doit valider
            votre compte avant que vous puissiez accéder à votre tableau de bord.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-texte-doux">
            Si vous venez de vous inscrire, confirmez d&apos;abord votre adresse en
            cliquant sur le lien reçu par e-mail (pensez aux courriers indésirables).
            Revenez ensuite vous connecter un peu plus tard pour vérifier l&apos;état
            de votre compte.
          </p>

          <Link
            href="/connexion"
            className="mt-6 inline-block rounded-lg bg-accent px-5 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            Retour à la connexion
          </Link>
        </section>
      </div>
    </main>
  );
}
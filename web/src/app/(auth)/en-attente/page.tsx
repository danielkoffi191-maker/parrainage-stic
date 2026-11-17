import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: "Compte en attente | Parrainage STIC",
};

export default function PageEnAttente() {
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
          <p className="mt-3 text-sm text-texte-doux">
            Votre inscription a bien été enregistrée. Un administrateur doit valider votre
            compte avant que vous puissiez accéder à votre tableau de bord.
          </p>
          <Link
            href="/connexion"
            className="mt-6 inline-block rounded-lg bg-accent px-5 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol"
          >
            Retour à la connexion
          </Link>
        </section>
      </div>
    </main>
  );
}
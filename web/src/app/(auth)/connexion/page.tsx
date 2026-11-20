import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import FormulaireConnexion from "./FormulaireConnexionFilleuls";

export const metadata: Metadata = {
  title: "Connexion filleul | Parrainage STIC",
};

export default function PageConnexionFilleul() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo largeur={170} priority />
        </div>

        <section className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-titre sm:text-3xl">Connexion</h1>
          <p className="mt-1 text-sm text-texte-doux">Espace filleul</p>

          <FormulaireConnexion />

          <p className="mt-6 text-center text-sm text-texte-doux dark:text-dark/70">
          Pas encore de compte ?{" "}
          <Link
            href="/inscription"
            className="font-semibold text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol dark:text-accent"
          >
            S&apos;inscrire
          </Link>
        </p>
        
        </section>

        <p className="mt-2 text-center text-sm text-texte-doux dark:text-dark/70">
          Vous êtes parrain ?{" "}
          <Link
            href="/parrain/connexion"
            className="font-semibold text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol dark:text-accent"
          >
            Connexion parrain
          </Link>
        </p>
        <p className="mt-3 text-center text-sm">
          <Link
            href="/acces"
            className="font-medium text-texte-doux underline decoration-bordure underline-offset-4 hover:text-titre dark:text-dark/70 dark:hover:text-white"
          >
            Retour au choix de l&apos;espace
          </Link>
        </p>

        
      </div>
    </main>
  );
}
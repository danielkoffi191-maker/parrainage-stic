import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import FormulaireInscription from "./FormulaireInscriptionFilleuls";

export const metadata: Metadata = {
  title: "Inscription filleul | Parrainage STIC",
};

export default function PageInscriptionFilleul() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo largeur={170} priority />
        </div>

        <section className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-titre sm:text-3xl">Créer un compte</h1>
          <p className="mt-1 text-sm text-texte-doux">
            Espace filleul. 
            <br />
            Un administrateur validera votre compte avant votre première
            connexion.
            
          </p>

          <FormulaireInscription />

          <p className="mt-6 text-center text-sm text-texte-doux dark:text-dark/70">
          Déjà inscrit ?{" "}
          <Link
            href="/connexion"
            className="font-semibold text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol dark:text-accent"
          >
            Se connecter
          </Link>
        </p>
        </section>

        
      </div>
    </main>
  );
}
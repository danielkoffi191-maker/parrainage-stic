import type { Metadata } from "next";
import Logo from "@/components/Logo";
import FormulaireNouveauMotDePasse from "../nouveau-mot-de-passe/FormulaireNouveauMotDePasse";

export const metadata: Metadata = {
  title: "Nouveau mot de passe | Parrainage STIC",
};

// Page ouverte par le lien de l'e-mail « mot de passe oublié » d'un filleul.
export default function PageNouveauMotDePasseFilleul() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo largeur={170} priority />
        </div>

        <section className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-titre sm:text-3xl">
            Nouveau mot de passe
          </h1>

          <p className="mt-1 text-sm text-texte-doux">
            Choisissez le nouveau mot de passe de votre compte filleul.
          </p>

          <FormulaireNouveauMotDePasse roleImpose="filleul" />
        </section>
      </div>
    </main>
  );
}

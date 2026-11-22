import type { Metadata } from "next";
import Logo from "@/components/Logo";
import FormulaireReinitialisationFilleul from "./FormulaireReinitialisationFilleul";

export const metadata: Metadata = {
  title: "Mot de passe oublié | Parrainage STIC",
};

export default function PageReinitialisationFilleul() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo largeur={170} priority />
        </div>

        <section className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-titre sm:text-3xl">
            Mot de passe oublié
          </h1>

          <p className="mt-1 text-sm text-texte-doux">
            Vous ne vous souvenez plus de votre mot de passe ? Recevez un lien
            par e-mail pour en choisir un nouveau.
          </p>

          <FormulaireReinitialisationFilleul />
        </section>
      </div>
    </main>
  );
}
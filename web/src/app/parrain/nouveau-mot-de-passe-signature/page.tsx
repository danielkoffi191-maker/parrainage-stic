import type { Metadata } from "next";
import Logo from "@/components/Logo";
import FormulaireNouveauMdpSignature from "./FormulaireNouveauMdpSignature";

export const metadata: Metadata = {
  title: "Nouveau mot de passe de signature | Parrainage STIC",
};

export default function PageNouveauMdpSignature() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo largeur={170} priority />
        </div>

        <section className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-titre sm:text-3xl">
            Mot de passe de signature
          </h1>
          <p className="mt-1 text-sm text-texte-doux">
            Choisissez votre nouveau mot de passe de signature.
          </p>

          <FormulaireNouveauMdpSignature />
        </section>
      </div>
    </main>
  );
}

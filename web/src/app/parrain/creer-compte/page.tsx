import type { Metadata } from "next";
import Logo from "@/components/Logo";
import FormulaireCreationCompteParrain from "./FormulaireCreationCompteParrain";

export const metadata: Metadata = {
  title: "Créer mon compte parrain | Parrainage STIC",
};

export default function PageCreationCompteParrain() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo largeur={170} priority />
        </div>

        <section className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-titre sm:text-3xl">
            Créer mon compte
          </h1>
          <p className="mt-1 text-sm text-texte-doux">Espace parrain / marraine</p>

          <FormulaireCreationCompteParrain />
        </section>
      </div>
    </main>
  );
}

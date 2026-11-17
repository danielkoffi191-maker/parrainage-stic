import type { Metadata } from "next";
import { Suspense } from "react";
import Logo from "@/components/Logo";
import MessageAttente from "./MessageAttente";

export const metadata: Metadata = {
  title: "Compte en attente de validation | Parrainage STIC",
};

/**
 * Page commune aux filleuls et aux parrains dont le compte n'est pas encore validé.
 * Le rôle est passé dans l'adresse : /connexion/en-attente?role=parrain (ou filleul).
 */
export default function PageEnAttente() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo largeur={170} priority />
        </div>
        <section className="rounded-2xl border border-bordure bg-carte p-6 text-center shadow-sm sm:p-8">
          <Suspense fallback={<div className="h-48" aria-hidden="true" />}>
            <MessageAttente />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

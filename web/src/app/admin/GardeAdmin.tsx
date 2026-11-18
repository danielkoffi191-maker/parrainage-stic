import type { ReactNode } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NavigationAdmin from "./NavigationAdmin";
import BoutonDeconnexion from "./BoutonDeconnexion";

export default async function GardeAdmin({
  children,
}: {
  children: ReactNode;
}) {
  // Cette garde dépend de la session de chaque visiteur : on indique à
  // Next.js de la calculer à chaque requête, jamais à l'avance.
  await connection();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  // Personne n'est connecté : retour à la page de connexion.
  if (!claims) {
    redirect("/parrain/connexion");
  }

  const { data: profil } = await supabase
    .from("profiles")
    .select("role, valide")
    .eq("id", claims.sub)
    .maybeSingle();

  if (!profil || profil.role !== "admin" || !profil.valide) {
    return (
      <main className="mx-auto w-full max-w-md p-6">
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4"
        >
          <h1 className="text-lg font-semibold text-red-800">Accès refusé</h1>
          <p className="mt-1 text-sm text-red-700">
            {profil
              ? "Ce compte n'a pas les droits d'administration."
              : "Aucun profil administrateur n'a été trouvé pour ce compte."}
          </p>
          <div className="mt-4">
            <BoutonDeconnexion />
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      <header className="border-b border-white/10">
        {/* Téléphone : le nom et la déconnexion sur la première ligne,
            le menu sur la seconde. Ordinateur : tout sur une seule ligne. */}
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 sm:flex-nowrap">
          <span className="shrink-0 font-semibold text-white">Back-office</span>
          <div className="order-last w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
            <NavigationAdmin />
          </div>
          <div className="ml-auto shrink-0">
            <BoutonDeconnexion surFondSombre />
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-6">
        <div className="min-h-[60vh] rounded-xl bg-white">{children}</div>
      </div>
    </>
  );
}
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
    redirect("/connexion-admin");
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
        <div className="mx-auto flex w-full max-w-5xl items-center gap-4 px-4">
          <div className="min-w-0 flex-1">
            <NavigationAdmin />
          </div>
          <BoutonDeconnexion surFondSombre />
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-6">
        <div className="min-h-[60vh] rounded-xl bg-white">{children}</div>
      </div>
    </>
  );
}
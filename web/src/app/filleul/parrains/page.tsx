import { Suspense } from "react";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/server";
import { ListeParrains } from "./ListeParrains";

async function Contenu() {
  const supabase = await createClient();
  // ⚠️ Remplacer "profiles" + role par la table publique des parrains (voir Personne 1)
  const { data: parrains } = await supabase
    .from("profiles")
    .select("id, nom, prenom, telephone, chambre, promotion")
    .eq("role", "parrain");

  return <ListeParrains parrains={parrains ?? []} />;
}

export default function PageParrains() {
  return (
    <main className="flex flex-1 flex-col items-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="mb-8 flex justify-center">
        <Logo largeur={170} priority />
      </div>
      <Suspense fallback={<p className="text-texte-doux">Chargement…</p>}>
        <Contenu />
      </Suspense>
    </main>
  );
}
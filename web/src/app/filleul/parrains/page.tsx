import { Suspense } from "react";
import { connection } from "next/server";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/server";
import { ListeParrains } from "./ListeParrains";

async function Contenu() {
  // Contenu propre à chaque requête (session du filleul) : pas de pré-rendu.
  await connection();
  const supabase = await createClient();
<<<<<<< HEAD
  // Vue sécurisée parrains_public (migrations 005 et 022) : la RLS de profiles
  // ne laisse un filleul lire que son propre profil. La vue ne renvoie des
  // lignes qu'aux filleuls et admins validés.
  const { data: parrains, error } = await supabase
    .from("parrains_public")
    .select("id, nom, prenom, telephone, chambre, promotion");
  if (error) {
    console.error("Lecture des parrains impossible :", error.message);
  }
=======
  // ⚠️ Remplacer "profiles" + role par la table publique des parrains (voir Personne 1)
  const { data: parrains } = await supabase
    .from("profiles")
    .select("id, nom, prenom, genre, telephone, chambre, promotion")
    .eq("role", "parrain");
>>>>>>> 9ba8bbe (ajout recherche genre parrains)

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
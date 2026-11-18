import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/server";
import { BoutonSigner } from "./BoutonSigner";

function Ligne({ label, valeur }: { label: string; valeur: string | null }) {
  return (
    <div className="flex justify-between gap-4 border-b border-bordure py-2.5 text-sm last:border-b-0">
      <dt className="text-texte-doux">{label}</dt>
      <dd className="text-right font-medium text-texte">{valeur ?? "—"}</dd>
    </div>
  );
}

async function Contenu({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Contenu propre à chaque requête (session du filleul) : pas de pré-rendu.
  await connection();
  const supabase = await createClient();
  // Vue sécurisée parrains_public (voir la liste des parrains).
  // L'e-mail du parrain n'y figure pas : il n'est pas public.
  const { data: parrain } = await supabase
    .from("parrains_public")
    .select("id, nom, prenom, telephone, chambre, promotion")
    .eq("id", id)
    .maybeSingle();

  if (!parrain) {
    return (
      <section className="w-full max-w-md rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
        <p className="text-texte">Parrain introuvable.</p>
      </section>
    );
  }

  return (
    <section className="w-full max-w-md rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-titre sm:text-3xl">
        {parrain.prenom} {parrain.nom}
      </h1>
      <p className="mt-1 text-sm text-texte-doux">Fiche du parrain</p>

      <dl className="mt-6">
        <Ligne label="Téléphone" valeur={parrain.telephone} />
        <Ligne label="Chambre" valeur={parrain.chambre} />
        <Ligne label="Promotion" valeur={parrain.promotion} />
        {/* Statut du parrainage : à ajouter quand la table parrainages est connue */}
      </dl>

      <div className="mt-6">
        <BoutonSigner parrainId={id} />
      </div>

      <Link
        href="/filleul/parrains"
        className="mt-5 block text-center text-sm font-semibold text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol dark:text-accent"
      >
        Retour à la liste
      </Link>
    </section>
  );
}

export default function FicheParrain({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-1 flex-col items-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="mb-8 flex justify-center">
        <Logo largeur={170} priority />
      </div>
      <Suspense fallback={<p className="text-texte-doux">Chargement…</p>}>
        <Contenu params={params} />
      </Suspense>
    </main>
  );
}
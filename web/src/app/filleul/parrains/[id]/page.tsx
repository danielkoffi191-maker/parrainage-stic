import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { nomParrainAffiche } from "@/lib/parrains";
import EnTeteEspace from "@/components/EnTeteEspace";
import { createClient } from "@/lib/supabase/server";
import { BoutonSigner } from "./BoutonSigner";
import RafraichissementAuto from "@/components/RafraichissementAuto";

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
    .select("id, nom_parrain, genre, telephone, chambre")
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
        {nomParrainAffiche(parrain.genre, parrain.nom_parrain)}
      </h1>
      <p className="mt-1 text-sm text-texte-doux">
        Fiche {parrain.genre === "marraine" ? "de la marraine" : "du parrain"}
      </p>

      <dl className="mt-6">
        <Ligne label="Téléphone" valeur={parrain.telephone} />
        <Ligne label="Chambre" valeur={parrain.chambre} />
      </dl>

      <div className="mt-6">
        <BoutonSigner parrainId={id} />
      </div>

      <Link
        href="/filleul/tableau-de-bord"
        className="mt-5 block text-center text-sm font-semibold text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol dark:text-accent"
      >
        Retour au tableau de bord
      </Link>
    </section>
  );
}

export default function FicheParrain({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex-1 bg-fond px-4 pb-12 pt-4 sm:px-6 sm:pt-6">
      <div className="mx-auto w-full max-w-4xl">
        <EnTeteEspace pageConnexion="/connexion" accueil="/filleul/tableau-de-bord" />
        {/* Relit les statuts des parrainages toutes les 30 s et au retour sur l'onglet. */}
        <RafraichissementAuto />
        <div className="mt-8 flex justify-center">
          <Suspense
            fallback={
              <p role="status" className="text-sm text-texte-doux dark:text-white/70">
                Chargement…
              </p>
            }
          >
            <Contenu params={params} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/server";

const modelesMessages = {
  bienvenue: (prenom: string) =>
    `Bienvenue ${prenom} ! Ton espace filleul est prêt. Tu peux dès maintenant consulter la liste des parrains.`,
  signature: (prenomParrain: string) =>
    `${prenomParrain} a signé ton parrainage. Félicitations !`,
  revocation: (prenomParrain: string) =>
    `${prenomParrain} a révoqué sa signature. Tu peux contacter un autre parrain.`,
};

type Parrainage = { statut: string; date_statut: string };

function Stat({ label, valeur }: { label: string; valeur: number }) {
  return (
    <div className="rounded-2xl border border-bordure bg-carte p-5 text-center shadow-sm">
      <p className="text-3xl font-bold text-titre">{valeur}</p>
      <p className="mt-1 text-sm text-texte-doux">{label}</p>
    </div>
  );
}

async function Contenu() {
  // Contenu propre à chaque requête (session du filleul) : pas de pré-rendu.
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/connexion");
  }
  const { data: profil } = await supabase
    .from("profiles")
    .select("prenom")
    .eq("id", user.id)
    .single();

  // La table n'a pas de colonne « date_statut » : on prend la date qui
  // correspond au statut (création, signature ou révocation).
  // La politique RLS « parrainages_select_own » limite la lecture aux
  // parrainages du filleul connecté.
  const { data, error } = await supabase
    .from("parrainages")
    .select("statut, date_creation, date_signature, date_revocation")
    .eq("filleul_id", user.id);
  if (error) {
    console.error("Lecture des parrainages impossible :", error.message);
  }
  const parrainages: Parrainage[] = (data ?? []).map((p) => ({
    statut: p.statut,
    date_statut:
      (p.statut === "signe"
        ? p.date_signature
        : p.statut === "revoque"
          ? p.date_revocation
          : p.date_creation) ?? p.date_creation,
  }));

  const compte = (s: string) => parrainages.filter((p) => p.statut === s).length;

  const parJour: Record<string, number> = {};
  parrainages.forEach((p) => {
    const jour = p.date_statut?.slice(0, 10);
    if (jour) parJour[jour] = (parJour[jour] ?? 0) + 1;
  });
  const jours = Object.entries(parJour).sort(([a], [b]) => a.localeCompare(b));
  const max = Math.max(1, ...jours.map(([, n]) => n));

  return (
    <div className="w-full max-w-3xl space-y-6">
      <section className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-titre sm:text-3xl">Tableau de bord</h1>
        <p className="mt-1 text-sm text-texte-doux">Espace filleul</p>
      </section>

      <section className="flex snap-x snap-mandatory gap-4 overflow-x-auto pd-4 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
        <div className="w-[85%] shrinks-0 snap-start sm:w-auto">
          <Stat label="En attente" valeur={compte("en_attente")} />
        </div>

        <div className="w-[85%] shrinks-0 snap-start sm:w-auto">
          <Stat label="Signés" valeur={compte("signe")} />
        </div>

        <div className="w-[85%] shrinks-0 snap-start sm:w-auto">
          <Stat label="Révoqués" valeur={compte("revoque")} />
        </div>
      </section>

      <section className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
        <h2 className="text-base font-semibold text-titre">Évolution</h2>
        {jours.length === 0 ? (
          <p className="mt-2 text-sm text-texte-doux">Aucune donnée pour le moment.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {jours.map(([jour, n]) => (
              <div key={jour} className="flex items-center gap-3 text-sm text-texte">
                <span className="w-24 shrink-0 text-texte-doux">{jour}</span>
                <div
                  className="h-3 rounded-full bg-accent"
                  style={{ width: `${(n / max) * 100}%` }}
                />
                <span>{n}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <Link
        href="/filleul/parrains"
        className="flex w-full items-center justify-center rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        Voir la liste des parrains
      </Link>
    </div>
  );
}

export default function TableauDeBord() {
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
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/server";
import { nomParrainAffiche } from "@/lib/parrains";
import ListeMesParrains, {
  type LigneParrain,
  type Statut,
} from "../tableau-de-bord/ListeMesParrains";
import RafraichissementAuto from "@/components/RafraichissementAuto";

export const metadata: Metadata = {
  title: "Mes parrains | Parrainage STIC",
};

function formaterDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" });
}

function dateStatut(p: {
  statut: Statut;
  date_creation: string;
  date_signature: string | null;
  date_revocation: string | null;
}): string {
  if (p.statut === "signe") return `Signé le ${formaterDate(p.date_signature)}`;
  if (p.statut === "revoque") return `Révoqué le ${formaterDate(p.date_revocation)}`;
  return `En attente depuis le ${formaterDate(p.date_creation)}`;
}

async function Contenu() {
  // Contenu propre à la session du filleul : pas de pré-rendu.
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/connexion");
  }

  const [{ data: lignes, error }, { data: parrains }] = await Promise.all([
    // RLS : uniquement les parrainages du filleul connecté.
    supabase
      .from("parrainages")
      .select("id, parrain_id, statut, date_creation, date_signature, date_revocation")
      .eq("filleul_id", user.id),
    // Vue sécurisée : parrains validés, pseudonyme au lieu du nom et du prénom.
    supabase.from("parrains_public").select("id, genre, nom_parrain, telephone, chambre"),
  ]);
  if (error) {
    console.error("Lecture des parrainages impossible :", error.message);
  }

  const infos = new Map((parrains ?? []).map((p) => [p.id, p]));

  const lignesListe: LigneParrain[] = (lignes ?? [])
    .filter((l) => infos.has(l.parrain_id))
    .map((l) => {
      const p = infos.get(l.parrain_id)!;
      const statut = l.statut as Statut;
      return {
        id: l.id,
        parrain_id: l.parrain_id,
        statut,
        nom: nomParrainAffiche(p.genre, p.nom_parrain),
        pseudo: (p.nom_parrain as string | null)?.trim() ?? "",
        telephone: p.telephone as string | null,
        chambre: p.chambre as string | null,
        dateStatut: dateStatut({ ...l, statut }),
        dateTri:
          (statut === "signe"
            ? l.date_signature
            : statut === "revoque"
              ? l.date_revocation
              : l.date_creation) ?? l.date_creation,
      };
    });

  return (
    <section className="w-full max-w-4xl rounded-2xl border border-bordure bg-carte p-4 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-bold text-titre sm:text-xl">Mes parrains</h1>
        <Link
          href="/filleul/tableau-de-bord"
          className="text-sm font-semibold text-titre underline underline-offset-4 hover:text-accent"
        >
          ← Tableau de bord
        </Link>
      </div>

      <ListeMesParrains lignes={lignesListe} />
    </section>
  );
}

export default function PageParrains() {
  return (
    <main className="flex flex-1 flex-col items-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      {/* Relit les statuts des parrainages toutes les 30 s et au retour sur l'onglet. */}
      <RafraichissementAuto />
      <div className="mb-8 flex justify-center">
        <Logo largeur={170} priority />
      </div>

      <Suspense fallback={<p className="text-texte-doux">Chargement…</p>}>
        <Contenu />
      </Suspense>
    </main>
  );
}
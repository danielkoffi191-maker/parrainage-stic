import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import EnTeteEspace from "@/components/EnTeteEspace";
import CercleStatistiques from "@/components/CercleStatistiques";
import { createClient } from "@/lib/supabase/server";
import { nomParrainAffiche } from "@/lib/parrains";
import ListeMesParrains, { type LigneParrain, type Statut } from "./ListeMesParrains";
import NotificationSignature from "./NotificationSignature";

export const metadata: Metadata = {
  title: "Tableau de bord filleul | Parrainage STIC",
};

const ORDRE: Statut[] = ["signe", "en_attente", "revoque"];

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

async function Contenu({
  searchParams,
}: {
  searchParams: Promise<{ [cle: string]: string | string[] | undefined }>;
}) {
  // Contenu propre à chaque requête (session du filleul) : pas de pré-rendu.
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/connexion");
  }

  const [{ data: profil }, { data: lignes, error }, { data: parrains }] = await Promise.all([
    supabase.from("profiles").select("prenom").eq("id", user.id).maybeSingle(),
    // RLS : uniquement les parrainages du filleul connecté. Un parrainage
    // « en attente » existe avec chaque parrain validé (migration 024).
    supabase
      .from("parrainages")
      .select("id, parrain_id, statut, date_creation, date_signature, date_revocation")
      .eq("filleul_id", user.id),
    // Parrains : vue sécurisée (parrains validés uniquement, pseudonyme
    // nom_parrain au lieu du nom et du prénom, migrations 022 et 025).
    supabase.from("parrains_public").select("id, genre, nom_parrain, telephone, chambre"),
  ]);
  if (error) {
    console.error("Lecture des parrainages impossible :", error.message);
  }

  const infos = new Map((parrains ?? []).map((p) => [p.id, p]));
  const parrainages = (lignes ?? [])
    .filter((l) => infos.has(l.parrain_id))
    .map((l) => {
      const p = infos.get(l.parrain_id)!;
      return {
        ...l,
        statut: l.statut as Statut,
        nom: nomParrainAffiche(p.genre, p.nom_parrain),
        pseudo: (p.nom_parrain as string | null)?.trim() ?? "",
        telephone: p.telephone as string | null,
        chambre: p.chambre as string | null,
      };
    })
    // Signés d'abord, puis en attente, puis révoqués ; par nom ensuite.
    .sort(
      (a, b) => ORDRE.indexOf(a.statut) - ORDRE.indexOf(b.statut) || a.nom.localeCompare(b.nom),
    );

  const compte = (s: Statut) => parrainages.filter((p) => p.statut === s).length;

  // Retour de signature (?signe=<id du parrain>) : notification « … vous a signé »,
  // seulement si ce parrainage est bien signé.
  const { signe } = await searchParams;
  const signePar = parrainages.find(
    (p) => typeof signe === "string" && p.parrain_id === signe && p.statut === "signe",
  );

  const lignesListe: LigneParrain[] = parrainages.map((p) => ({
    id: p.id,
    parrain_id: p.parrain_id,
    statut: p.statut,
    nom: p.nom,
    pseudo: p.pseudo,
    telephone: p.telephone,
    chambre: p.chambre,
    dateStatut: dateStatut(p),
    // Date de la dernière action (signature, révocation ou création), pour le tri.
    dateTri:
      (p.statut === "signe"
        ? p.date_signature
        : p.statut === "revoque"
          ? p.date_revocation
          : p.date_creation) ?? p.date_creation,
  }));

  return (
    <>
      {signePar && <NotificationSignature nom={signePar.nom} />}

      <div className="mt-8">
        <h1 className="text-2xl font-bold text-titre sm:text-3xl dark:text-white">
          Bonjour filleul {profil?.prenom}
        </h1>
        <p className="mt-1 text-sm text-texte-doux dark:text-white/70">
          Espace filleul : suivi de vos parrains et marraines.
        </p>
      </div>

      {/* Statistiques */}
      <section aria-label="Statistiques" className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        {(["en_attente", "signe", "revoque"] as Statut[]).map((s) => (
          <div key={s} className="rounded-xl border border-bordure bg-carte p-3 shadow-sm sm:p-5">
            <p className="text-2xl font-bold text-titre sm:text-4xl">{compte(s)}</p>
            <p className="mt-1 text-xs font-medium text-texte-doux sm:text-sm">
              {s === "en_attente" ? "En attente" : s === "signe" ? "Signés" : "Révoqués"}
            </p>
          </div>
        ))}
      </section>

      {/* Cercle de statistiques + mini graphe */}
      <div className="mt-6">
        <CercleStatistiques
          titre="Répartition de mes parrainages"
          unite="parrains"
          repartition={{
            signe: compte("signe"),
            en_attente: compte("en_attente"),
            revoque: compte("revoque"),
          }}
        />
      </div>

      {/* Liste des parrainages */}
      <section className="mt-6 rounded-2xl border border-bordure bg-carte p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-titre">Mes parrains</h2>

        <ListeMesParrains lignes={lignesListe} />
      </section>
    </>
  );
}

export default function TableauDeBord({
  searchParams,
}: {
  searchParams: Promise<{ [cle: string]: string | string[] | undefined }>;
}) {
  return (
    <main className="flex-1 bg-fond px-4 pb-12 pt-4 sm:px-6 sm:pt-6">
      <div className="mx-auto w-full max-w-4xl">
        <EnTeteEspace pageConnexion="/connexion" accueil="/filleul/tableau-de-bord" />
        <Suspense
          fallback={
            <p
              role="status"
              className="mt-10 text-center text-sm text-texte-doux dark:text-white/70"
            >
              Chargement de votre tableau de bord…
            </p>
          }
        >
          <Contenu searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

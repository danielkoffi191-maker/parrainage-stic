<<<<<<< HEAD
import { parrainagesFictifs } from "@/lib/admin/donnees-fictives";
import TableauParrainages from "./TableauParrainages";

export default function DashboardAdmin() {
  const parrainages = parrainagesFictifs;
=======
import { Suspense } from "react";
import { chargerParrainages } from "@/lib/admin/donnees-supabase";
import BoutonExportCsv from "./BoutonExportCsv";
import TableauParrainages from "./TableauParrainages";

function SqueletteDashboard() {
  return (
    <div
      className="mt-6 space-y-4"
      role="status"
      aria-label="Chargement des données"
    >
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg bg-black/10" />
        ))}
      </div>
      <div className="h-48 animate-pulse rounded-lg bg-black/10" />
    </div>
  );
}

async function ContenuDashboard() {
  const parrainages = await chargerParrainages();

>>>>>>> feature/frontend-admin
  const total = parrainages.length;
  const signes = parrainages.filter((p) => p.statut === "signe").length;
  const enAttente = parrainages.filter((p) => p.statut === "en_attente").length;
  const revoques = parrainages.filter((p) => p.statut === "revoque").length;
  const taux = total === 0 ? 0 : Math.round((signes / total) * 100);

  const cartes = [
    { titre: "Parrainages", valeur: total },
    { titre: "Signés", valeur: signes },
    { titre: "En attente", valeur: enAttente },
    { titre: "Révoqués", valeur: revoques },
    { titre: "Taux de signature", valeur: `${taux} %` },
  ];

  return (
<<<<<<< HEAD
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Tableau de bord administrateur</h1>
      <p className="mt-2 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Données fictives : ce tableau n&apos;est pas encore relié à la base de données.
      </p>

      <section className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        {cartes.map((c) => (
          <div key={c.titre} className="rounded-lg border border-black/10 p-4">
=======
    <>
      <div className="mt-4 flex justify-end">
        <BoutonExportCsv parrainages={parrainages} />
      </div>

      <section className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-5">
        {cartes.map((c) => (
          <div key={c.titre} className="carte-stat">
>>>>>>> feature/frontend-admin
            <p className="text-sm text-zinc-500">{c.titre}</p>
            <p className="mt-1 text-2xl font-semibold">{c.valeur}</p>
          </div>
        ))}
      </section>

      <TableauParrainages parrainages={parrainages} />
<<<<<<< HEAD
=======
    </>
  );
}

export default function DashboardAdmin() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Tableau de bord administrateur</h1>

      <Suspense fallback={<SqueletteDashboard />}>
        <ContenuDashboard />
      </Suspense>
>>>>>>> feature/frontend-admin
    </main>
  );
}
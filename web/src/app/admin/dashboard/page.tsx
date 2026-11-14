import { parrainagesFictifs } from "@/lib/admin/donnees-fictives";
import TableauParrainages from "./TableauParrainages";
import BoutonExportCsv from "./BoutonExportCsv";

export default function DashboardAdmin() {
  const parrainages = parrainagesFictifs;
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
    <main className="mx-auto w-full max-w-5xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Tableau de bord administrateur</h1>
        <BoutonExportCsv parrainages={parrainages} />
      </div>
      <p className="mt-2 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Données fictives : ce tableau n&apos;est pas encore relié à la base de données.
      </p>

      <section className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        {cartes.map((c) => (
          <div key={c.titre} className="rounded-lg border border-black/10 p-4">
            <p className="text-sm text-zinc-500">{c.titre}</p>
            <p className="mt-1 text-2xl font-semibold">{c.valeur}</p>
          </div>
        ))}
      </section>

      <TableauParrainages parrainages={parrainages} />
    </main>
  );
}
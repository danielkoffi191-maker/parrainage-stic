import { parrainagesFictifs } from "@/lib/admin/donnees-fictives";
import type { Statut } from "@/lib/admin/types";

const libelles: Record<Statut, string> = {
  en_attente: "En attente",
  signe: "Signé",
  revoque: "Révoqué",
};

const couleurs: Record<Statut, string> = {
  en_attente: "bg-amber-100 text-amber-800",
  signe: "bg-green-100 text-green-800",
  revoque: "bg-red-100 text-red-800",
};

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
      <h1 className="text-2xl font-semibold">Tableau de bord administrateur</h1>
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

      <section className="mt-8 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-zinc-500">
              <th className="py-2 pr-4">Filleul</th>
              <th className="py-2 pr-4">Parrain</th>
              <th className="py-2 pr-4">Statut</th>
              <th className="py-2">Date de signature</th>
            </tr>
          </thead>
          <tbody>
            {parrainages.map((p) => (
              <tr key={p.id} className="border-b border-black/5">
                <td className="py-2 pr-4">{p.filleul.prenom} {p.filleul.nom}</td>
                <td className="py-2 pr-4">{p.parrain.prenom} {p.parrain.nom}</td>
                <td className="py-2 pr-4">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${couleurs[p.statut]}`}>
                    {libelles[p.statut]}
                  </span>
                </td>
                <td className="py-2">
                  {p.date_signature
                    ? new Date(p.date_signature).toLocaleDateString("fr-FR")
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
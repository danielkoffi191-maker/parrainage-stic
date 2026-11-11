import { parrainsFictifs } from "@/lib/admin/parrains-fictifs";
import TableauParrains from "./TableauParrains";

export default function PageParrains() {
  const parrains = parrainsFictifs;
  const total = parrains.length;
  const sansSignature = parrains.filter(
    (p) => !p.parrainages.some((x) => x.statut === "signe"),
  ).length;

  const cartes = [
    { titre: "Parrains et marraines", valeur: total },
    { titre: "Sans signature", valeur: sansSignature },
    { titre: "Avec signature", valeur: total - sansSignature },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Parrains et marraines</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Repérez ceux qui n&apos;ont encore signé aucun filleul pour les relancer.
      </p>
      <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Données fictives : cette liste n&apos;est pas encore reliée à la base de données.
      </p>

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cartes.map((c) => (
          <div key={c.titre} className="rounded-lg border border-black/10 p-4">
            <p className="text-sm text-zinc-500">{c.titre}</p>
            <p className="mt-1 text-2xl font-semibold">{c.valeur}</p>
          </div>
        ))}
      </section>

      <TableauParrains parrains={parrains} />
    </main>
  );
}
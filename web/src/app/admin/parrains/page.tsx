<<<<<<< HEAD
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
=======
import { Suspense } from "react";
import {
  chargerFilleuls,
  chargerParrains,
} from "@/lib/admin/donnees-supabase";
import OngletsPersonnes from "./OngletPersonnes";
import TableauFilleuls from "./TableauFilleuls";
import TableauParrains from "./TableauParrains";

function aSigne(parrainages: { statut: string }[]) {
  return parrainages.some((x) => x.statut === "signe");
}

function Cartes({
  elements,
}: {
  elements: { titre: string; valeur: number }[];
}) {
  return (
    <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
      {elements.map((c) => (
        <div key={c.titre} className="carte-stat">
          <p className="text-sm text-zinc-500">{c.titre}</p>
          <p className="mt-1 text-2xl font-semibold">{c.valeur}</p>
        </div>
      ))}
    </section>
  );
}

function SqueletteListes() {
  return (
    <div
      className="mt-6 space-y-4"
      role="status"
      aria-label="Chargement des données"
    >
      <div className="h-10 w-64 animate-pulse rounded-full bg-black/10" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg bg-black/10" />
        ))}
      </div>
      <div className="h-48 animate-pulse rounded-lg bg-black/10" />
    </div>
  );
}

async function ContenuPersonnes() {
  const [parrains, filleuls] = await Promise.all([
    chargerParrains(),
    chargerFilleuls(),
  ]);

  const parrainsSans = parrains.filter((p) => !aSigne(p.parrainages)).length;
  const filleulsSans = filleuls.filter((f) => !aSigne(f.parrainages)).length;

  return (
    <OngletsPersonnes
      nbParrains={parrains.length}
      nbFilleuls={filleuls.length}
      parrains={
        <>
          <Cartes
            elements={[
              { titre: "Parrains et marraines", valeur: parrains.length },
              { titre: "Sans signature", valeur: parrainsSans },
              { titre: "Avec signature", valeur: parrains.length - parrainsSans },
            ]}
          />
          <TableauParrains parrains={parrains} />
        </>
      }
      filleuls={
        <>
          <Cartes
            elements={[
              { titre: "Filleuls", valeur: filleuls.length },
              { titre: "Sans signature", valeur: filleulsSans },
              { titre: "Avec signature", valeur: filleuls.length - filleulsSans },
            ]}
          />
          <TableauFilleuls filleuls={filleuls} />
        </>
      }
    />
  );
}

export default function PageParrains() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Parrains et filleuls</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Repérez ceux qui n&apos;ont encore aucune signature pour les relancer.
      </p>

      <Suspense fallback={<SqueletteListes />}>
        <ContenuPersonnes />
      </Suspense>
>>>>>>> feature/frontend-admin
    </main>
  );
}
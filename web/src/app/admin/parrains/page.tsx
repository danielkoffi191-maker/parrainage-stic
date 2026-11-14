import { filleulsFictifs } from "@/lib/admin/filleuls-fictifs";
import { parrainsFictifs } from "@/lib/admin/parrains-fictifs";
import OngletsPersonnes from "./OngletPersonnes";
import TableauFilleuls from "./TableauFilleuls";
import TableauParrains from "./TableauParrains";

function aSigne(parrainages: { statut: string }[]) {
  return parrainages.some((x) => x.statut === "signe");
}

function Cartes({ elements }: { elements: { titre: string; valeur: number }[] }) {
  return (
    <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
      {elements.map((c) => (
        <div key={c.titre} className="rounded-lg border border-black/10 p-4">
          <p className="text-sm text-zinc-500">{c.titre}</p>
          <p className="mt-1 text-2xl font-semibold">{c.valeur}</p>
        </div>
      ))}
    </section>
  );
}

export default function PageParrains() {
  const parrains = parrainsFictifs;
  const filleuls = filleulsFictifs;

  const parrainsSans = parrains.filter((p) => !aSigne(p.parrainages)).length;
  const filleulsSans = filleuls.filter((f) => !aSigne(f.parrainages)).length;

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Parrains et filleuls</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Repérez ceux qui n&apos;ont encore aucune signature pour les relancer.
      </p>
      <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Données fictives : ces listes ne sont pas encore reliées à la base de données.
      </p>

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
    </main>
  );
}
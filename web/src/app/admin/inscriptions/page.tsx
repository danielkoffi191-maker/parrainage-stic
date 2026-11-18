import { Suspense } from "react";
import { chargerInscriptions } from "@/lib/admin/inscriptions-supabase";
import TableauInscriptions from "./TableauInscriptions";

function SqueletteInscriptions() {
  return (
    <div
      className="mt-6 space-y-4"
      role="status"
      aria-label="Chargement des inscriptions"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg bg-black/10" />
        ))}
      </div>
      <div className="h-48 animate-pulse rounded-lg bg-black/10" />
    </div>
  );
}

async function ContenuInscriptions() {
  const inscrits = await chargerInscriptions();
  return <TableauInscriptions inscrits={inscrits} />;
}

export default function PageInscriptions() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Inscriptions en attente</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Validez ou refusez les filleuls inscrits et les parrains / marraines qui ont créé leur compte.
      </p>
      <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        « Valider » enregistre la validation : un filleul est placé « en attente »
        chez chaque parrain et marraine, et un parrain reçoit chaque filleul validé en attente. « Refuser » est encore une simulation :
        il ne modifie pas la base.
      </p>

      <Suspense fallback={<SqueletteInscriptions />}>
        <ContenuInscriptions />
      </Suspense>
    </main>
  );
}
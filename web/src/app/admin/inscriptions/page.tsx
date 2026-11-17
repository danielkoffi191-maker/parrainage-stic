<<<<<<< HEAD
export default function PageInscriptions() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Inscriptions</h1>
      <p className="mt-2 text-sm text-zinc-500">Page à venir.</p>
=======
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
      <h1 className="text-2xl font-semibold">Inscriptions des filleuls</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Validez ou refusez les filleuls qui viennent de s&apos;inscrire.
      </p>
      <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        La liste vient de la base de données, mais les boutons « Valider » et
        « Refuser » sont encore une simulation : ils ne modifient pas la base
        (fonction SQL à venir).
      </p>

      <Suspense fallback={<SqueletteInscriptions />}>
        <ContenuInscriptions />
      </Suspense>
>>>>>>> feature/frontend-admin
    </main>
  );
}
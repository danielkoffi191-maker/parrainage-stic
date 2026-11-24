import { Suspense } from "react";
import { chargerTousLesInscrits } from "@/lib/admin/inscrits-supabase";
import TableauInscrits from "./TableauInscrits";

function SqueletteInscrits() {
  return (
    <div className="mt-6 space-y-4" role="status" aria-label="Chargement des inscrits">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg bg-black/10" />
        ))}
      </div>
      <div className="h-48 animate-pulse rounded-lg bg-black/10" />
    </div>
  );
}

async function ContenuInscrits() {
  const inscrits = await chargerTousLesInscrits();
  return <TableauInscrits inscrits={inscrits} />;
}

export default function PageInscrits() {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <h1 className="text-2xl font-semibold">Tous les inscrits</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Tous les comptes filleuls, parrains et marraines, validés ou en attente de validation.
      </p>

      <Suspense fallback={<SqueletteInscrits />}>
        <ContenuInscrits />
      </Suspense>
    </main>
  );
}

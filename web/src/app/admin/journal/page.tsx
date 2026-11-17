<<<<<<< HEAD
import { journalFictif } from "@/lib/admin/journal-fictif";
import TableauJournal from "./TableauJournal";

=======
import { Suspense } from "react";
import {
  chargerJournal,
  LIMITE_JOURNAL,
} from "@/lib/admin/journal-supabase";
import TableauJournal from "./TableauJournal";

function SqueletteJournal() {
  return (
    <div
      className="mt-6 space-y-4"
      role="status"
      aria-label="Chargement du journal"
    >
      <div className="h-10 w-96 max-w-full animate-pulse rounded-full bg-black/10" />
      <div className="h-48 animate-pulse rounded-lg bg-black/10" />
    </div>
  );
}

async function ContenuJournal() {
  const entrees = await chargerJournal();

  return (
    <>
      {entrees.length >= LIMITE_JOURNAL && (
        <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Affichage limité aux {LIMITE_JOURNAL} entrées les plus récentes.
        </p>
      )}
      <TableauJournal entrees={entrees} />
    </>
  );
}

>>>>>>> feature/frontend-admin
export default function PageJournal() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Journal d&apos;audit</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Historique des signatures, des révocations et des tentatives échouées.
      </p>
<<<<<<< HEAD
      <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Données fictives : ce journal n&apos;est pas encore relié à la base de données.
      </p>

      <TableauJournal entrees={journalFictif} />
=======

      <Suspense fallback={<SqueletteJournal />}>
        <ContenuJournal />
      </Suspense>
>>>>>>> feature/frontend-admin
    </main>
  );
}
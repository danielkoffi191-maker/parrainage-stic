import { journalFictif } from "@/lib/admin/journal-fictif";
import TableauJournal from "./TableauJournal";

export default async function PageJournal() {
  await new Promise((r) => setTimeout(r, 2000));
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Journal d&apos;audit</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Historique des signatures, des révocations et des tentatives échouées.
      </p>
      <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Données fictives : ce journal n&apos;est pas encore relié à la base de données.
      </p>

      <TableauJournal entrees={journalFictif} />
    </main>
  );
}
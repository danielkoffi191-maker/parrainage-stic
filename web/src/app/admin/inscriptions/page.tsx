import { inscriptionsFictives } from "@/lib/admin/inscriptions-fictives";
import TableauInscriptions from "./TableauInscriptions";

export default function PageInscriptions() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Inscriptions des filleuls</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Validez ou refusez les filleuls qui viennent de s&apos;inscrire.
      </p>
      <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Simulation : les boutons ne modifient pas encore la base de données, et les décisions disparaissent au rechargement de la page.
      </p>

      <TableauInscriptions inscrits={inscriptionsFictives} />
    </main>
  );
}
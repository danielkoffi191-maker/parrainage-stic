import { verrousFictifs } from "@/lib/admin/verrous-fictifs";
import TableauSecurite from "./TableauSecurite";

export default function PageSecurite() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Sécurité des signatures</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Parrainages verrouillés après des mots de passe de signature erronés.
        Un déblocage manuel remet les compteurs d&apos;échecs à zéro.
      </p>
      <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Simulation : les boutons ne modifient pas encore la base de données, et les déblocages disparaissent au rechargement de la page.
      </p>

      <TableauSecurite verrous={verrousFictifs} />
    </main>
  );
}
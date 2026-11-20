import { Suspense } from "react";
import { chargerVerrous } from "@/lib/admin/securite-supabase";
import TableauSecurite from "./TableauSecurite";

function SqueletteSecurite() {
  return (
    <div
      className="mt-6 space-y-4"
      role="status"
      aria-label="Chargement des parrainages verrouillés"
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

async function ContenuSecurite() {
  const verrous = await chargerVerrous();
  return <TableauSecurite verrous={verrous} />;
}

export default function PageSecurite() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Sécurité des signatures</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Parrainages verrouillés après des mots de passe de signature erronés
        (3 d&apos;affilée ou 5 au total). Ils restent bloqués jusqu&apos;au déblocage
        ici, qui remet à zéro les échecs consécutifs et s&apos;inscrit dans le journal.
      </p>
      <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Pendant le blocage, les nouveaux essais de signature ou de révocation ne
        sont plus inscrits dans le journal : le blocage n&apos;y figure qu&apos;une fois.
      </p>

      <Suspense fallback={<SqueletteSecurite />}>
        <ContenuSecurite />
      </Suspense>
    </main>
  );
}
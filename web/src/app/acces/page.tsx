// web/src/app/acces/page.tsx : choix de l'espace, tient sur une seule page sans défilement
import Image from "next/image";
import Link from "next/link";

const apparition = (delai: number) => ({
  animation: `apparition 0.8s ease-out ${delai}s both`,
});

const ANIMATIONS = `
@keyframes apparition {
  from { opacity: 0; transform: translateY(18px); }
  to   { opacity: 1; transform: none; }
}
`;

// Icônes en SVG (aucune dépendance, couleur héritée du texte)
function IconeFilleul() {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  );
}

function IconeParrain() {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export default function PageAcces() {
  return (
    <div className={`font-sans flex h-dvh flex-col overflow-hidden bg-[#172A40] text-white selection:bg-[#F4C01F] selection:text-[#172A40]`}>
      <style>{ANIMATIONS}</style>

      {/* En-tête compact : logo à gauche, texte à gauche sous le logo */}
      <header className="shrink-0 border-b border-white/10">
        <div className="flex flex-col px-4 py-3 sm:px-6">
          <Link href="/" aria-label="Retour à l'accueil" className="self-start">
            <Image
              src="/logo-tic-nuit.png"
              alt="Logo STIC"
              width={44}
              height={44}
              className="h-9 w-auto sm:h-10"
              style={{ width: "auto" }}
              priority
            />
          </Link>
          <p className="mt-1 text-left text-xs font-semibold tracking-wide text-[#F4C01F]">
            Parrainage 25 - 26 INP TS STIC
          </p>
        </div>
      </header>

      {/* Cartes d'accès : occupent le reste de l'écran, centrées */}
      <main className="flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-6">
        <section className="grid w-full max-w-3xl grid-cols-1 gap-4 text-left sm:grid-cols-2">
          {/* Filleul */}
          <div
            style={apparition(0.1)}
            className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-5 transition duration-300 hover:-translate-y-1 hover:border-[#F4C01F]/50 hover:bg-white/[0.07]"
          >
            <div>
              <div className="mb-3 flex items-center gap-3">
                <div className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#F4C01F]/15 text-[#F4C01F]">
                  <IconeFilleul />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F4C01F]">Espace filleul(e)</span>
              </div>
              <p className="mb-4 text-sm leading-relaxed text-slate-300">
                Consultez la liste des parrains, suivez l'état de vos parrainages et faites les valider.
              </p>
            </div>
            <div>
              <Link
                href="/connexion"
                className="block w-full rounded-lg bg-[#F4C01F] px-5 py-3 text-center text-sm font-bold text-[#172A40] transition hover:bg-[#E0AD0F]"
              >
                Se connecter
              </Link>
            </div>
          </div>

          {/* Parrain */}
          <div
            style={apparition(0.25)}
            className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-5 transition duration-300 hover:-translate-y-1 hover:border-[#F4C01F]/50 hover:bg-white/[0.07]"
          >
            <div>
              <div className="mb-3 flex items-center gap-3">
                <div className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#F4C01F]/15 text-[#F4C01F]">
                  <IconeParrain />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F4C01F]">Espace parrain / marraine</span>
              </div>
              <p className="mb-4 text-sm leading-relaxed text-slate-300">
                Accédez à votre tableau de bord pour suivre vos filleuls, valider une signature ou révoquer un parrainage.
              </p>
            </div>
            <div>
              <Link
                href="/parrain/connexion"
                className="block w-full rounded-lg border-2 border-[#F4C01F] px-5 py-3 text-center text-sm font-bold text-[#F4C01F] transition hover:bg-[#F4C01F] hover:text-[#172A40]"
              >
                Se connecter
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Lien vers l'équipe, juste au-dessus du pied de page */}
      <div className="shrink-0 px-4 pb-2 text-center text-xs">
        <Link
          href="/a-propos"
          className="font-semibold text-[#F4C01F] underline underline-offset-4 transition hover:text-[#E0AD0F]"
        >
          Voir l'équipe des développeurs
        </Link>
      </div>

      {/* Pied de page compact */}
      <footer className="shrink-0 border-t border-white/10 px-4 py-3 text-center text-xs text-slate-400 sm:px-6">
        <p>© 2026 - Plateforme de Parrainage TS STIC</p>
      </footer>
    </div>
  );
}
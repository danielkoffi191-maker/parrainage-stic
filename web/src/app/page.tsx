// web/src/app/page.tsx : page d'accueil, centrée et responsive, thème nuit
import Image from "next/image";
import Link from "next/link";
import { Montserrat } from "next/font/google";

const police = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// Icônes en SVG (aucune dépendance, couleur héritée du texte)
function IconeFilleul() {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  );
}

function IconeParrain() {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export default function Accueil() {
  return (
    <div className={`${police.className} flex min-h-screen flex-col bg-[#172A40] text-white selection:bg-[#F4C01F] selection:text-[#172A40]`}>
      {/* En-tête */}
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#172A40]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Image
            src="/logo-tic-nuit.png"
            alt="Logo STIC"
            width={44}
            height={44}
            className="h-10 w-auto sm:h-11"
            priority
          />

          <nav aria-label="Navigation principale">
            <Link
              href="/admin/dashboard"
              className="rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:border-[#F4C01F] hover:bg-white/10"
            >
              Administration
            </Link>
          </nav>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
        <section className="w-full max-w-3xl">
          <h1 className="mb-6 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Bienvenue sur la plateforme officielle de parrainage.
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Mise en relation et validation d'engagement entre les filleuls et les parrains et marraines
            des promotions 25 INP et 26 INP.
          </p>

          {/* Cartes d'accès par rôle */}
          <div className="grid grid-cols-1 gap-5 text-left sm:grid-cols-2">
            {/* Filleul */}
            <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-6 transition hover:border-[#F4C01F]/50 hover:bg-white/[0.07]">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className="inline-grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#F4C01F]/15 text-[#F4C01F]">
                    <IconeFilleul />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#F4C01F]">Espace filleul</span>
                </div>
                <h2 className="mb-2 text-xl font-bold text-white">Je suis filleul(e)</h2>
                <p className="mb-6 text-sm leading-relaxed text-slate-300">
                  Consultez la liste des parrains, suivez l'état de vos demandes et faites valider votre engagement.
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
            <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-6 transition hover:border-[#F4C01F]/50 hover:bg-white/[0.07]">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className="inline-grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#F4C01F]/15 text-[#F4C01F]">
                    <IconeParrain />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#F4C01F]">Espace parrain / marraine</span>
                </div>
                <h2 className="mb-2 text-xl font-bold text-white">Je suis parrain</h2>
                <p className="mb-6 text-sm leading-relaxed text-slate-300">
                  Accédez à votre tableau de bord pour suivre vos filleuls, valider une signature ou révoquer un engagement.
                </p>
              </div>
              <div>
                <Link
                  href="/parrain/connexion"
                  className="block w-full rounded-lg border-2 border-[#F4C01F] px-5 py-3 text-center text-sm font-bold text-[#F4C01F] transition hover:bg-[#F4C01F] hover:text-[#172A40]"
                >
                  Accéder à mon espace
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Pied de page */}
      <footer className="border-t border-white/10 px-4 py-6 text-center text-xs text-slate-400 sm:px-6">
        <p>© 2026 - Plateforme de Parrainage TS STIC</p>
      </footer>
    </div>
  );
}
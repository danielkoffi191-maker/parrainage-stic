"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Montserrat } from "next/font/google";

const police = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

type Theme = "nuit" | "jour";

// Couleurs selon le thème
const THEMES: Record<Theme, Record<string, string>> = {
  nuit: {
    page: "bg-[#172A40] text-white",
    headerBord: "border-white/10",
    headerFond: "bg-[#172A40]/80",
    soustitre: "text-[#F4C01F]",
    boutonAdmin: "border-white/20 text-white hover:border-[#F4C01F] hover:bg-white/10",
    bouton_toggle: "border-white/20 text-white hover:border-[#F4C01F] hover:bg-white/10",
    texte: "text-slate-300",
    carte: "border-white/10 bg-white/5 hover:border-[#F4C01F]/50 hover:bg-white/[0.07]",
    icone: "bg-[#F4C01F]/15 text-[#F4C01F]",
    etiquette: "text-[#F4C01F]",
    titre: "text-white",
    boutonParrain: "border-[#F4C01F] text-[#F4C01F] hover:bg-[#F4C01F] hover:text-[#172A40]",
    rappel: "border-white/10 bg-white/[0.03] text-slate-300",
    rappelIcone: "text-[#F4C01F]",
    pied: "border-white/10 text-slate-400",
  },
  jour: {
    page: "bg-white text-[#16235C]",
    headerBord: "border-[#16235C]/10",
    headerFond: "bg-white/80",
    soustitre: "text-[#8A6D0B]",
    boutonAdmin: "border-[#16235C]/25 text-[#16235C] hover:border-[#16235C] hover:bg-[#16235C]/5",
    bouton_toggle: "border-[#16235C]/25 text-[#16235C] hover:border-[#16235C] hover:bg-[#16235C]/5",
    texte: "text-slate-600",
    carte: "border-[#16235C]/10 bg-[#EEF4FC] hover:border-[#16235C]/30 hover:bg-[#E3ECF9]",
    icone: "bg-[#F4C01F]/30 text-[#16235C]",
    etiquette: "text-[#8A6D0B]",
    titre: "text-[#16235C]",
    boutonParrain: "border-[#16235C] text-[#16235C] hover:bg-[#16235C] hover:text-white",
    rappel: "border-[#16235C]/10 bg-white text-slate-600",
    rappelIcone: "text-[#8A6D0B]",
    pied: "border-[#16235C]/10 text-slate-500",
  },
};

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

function IconeInfo() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 7.5h.01" />
    </svg>
  );
}

// Soleil (affiché en mode nuit : clic = passer au jour)
function IconeSoleil() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

// Lune (affichée en mode jour : clic = passer à la nuit)
function IconeLune() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

export default function Accueil() {
  const [theme, setTheme] = useState<Theme>("nuit");
  const t = THEMES[theme];

  return (
    <div className={`${police.className} flex min-h-screen flex-col ${t.page} selection:bg-[#F4C01F] selection:text-[#172A40]`}>
      {/* En-tête */}
      <header className={`sticky top-0 z-10 border-b ${t.headerBord} ${t.headerFond} backdrop-blur-md`}>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src={theme === "nuit" ? "/logo-tic-nuit.png" : "/logo-tic-jour.png"}
              alt="Logo STIC"
              width={44}
              height={44}
              className="h-10 w-auto sm:h-11"
              priority
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme(theme === "nuit" ? "jour" : "nuit")}
              aria-label={theme === "nuit" ? "Passer au mode jour" : "Passer au mode nuit"}
              className={`grid h-9 w-9 place-items-center rounded-lg border transition ${t.bouton_toggle}`}
            >
              {theme === "nuit" ? <IconeSoleil /> : <IconeLune />}
            </button>

            <nav aria-label="Navigation principale">
              <Link
                href="/admin/dashboard"
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${t.boutonAdmin}`}
              >
                Administration
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
        <section className="w-full max-w-3xl">
          <h1 className={`mb-6 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl ${t.titre}`}>
            Bienvenue sur la plateforme officielle de parrainage regroupant les deux promotions 25 INP et 26 INP TS STIC.
          </h1>
          <p className={`mx-auto mb-10 max-w-2xl text-base leading-relaxed sm:text-lg ${t.texte}`}>
            Mise en relation et validation d'engagement entre les filleuls et les parrains et marraines
            des promotions 25 INP et 26 INP.
          </p>

          {/* Cartes d'accès par rôle */}
          <div className="mb-10 grid grid-cols-1 gap-5 text-left sm:grid-cols-2">
            {/* Filleul */}
            <div className={`flex flex-col justify-between rounded-xl border p-6 transition ${t.carte}`}>
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className={`inline-grid h-12 w-12 shrink-0 place-items-center rounded-lg ${t.icone}`}>
                    <IconeFilleul />
                  </div>
                  <span className={`text-xs font-bold uppercase tracking-wider ${t.etiquette}`}>Espace filleul</span>
                </div>
                <h2 className={`mb-2 text-xl font-bold ${t.titre}`}>Je suis filleul(e)</h2>
                <p className={`mb-6 text-sm leading-relaxed ${t.texte}`}>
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
            <div className={`flex flex-col justify-between rounded-xl border p-6 transition ${t.carte}`}>
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className={`inline-grid h-12 w-12 shrink-0 place-items-center rounded-lg ${t.icone}`}>
                    <IconeParrain />
                  </div>
                  <span className={`text-xs font-bold uppercase tracking-wider ${t.etiquette}`}>Espace parrain / marraine</span>
                </div>
                <h2 className={`mb-2 text-xl font-bold ${t.titre}`}>Je suis parrain</h2>
                <p className={`mb-6 text-sm leading-relaxed ${t.texte}`}>
                  Accédez à votre tableau de bord pour suivre vos filleuls, valider une signature ou révoquer un engagement.
                </p>
              </div>
              <div>
                <Link
                  href="/parrain/connexion"
                  className={`block w-full rounded-lg border-2 px-5 py-3 text-center text-sm font-bold transition ${t.boutonParrain}`}
                >
                  Accéder à mon espace
                </Link>
              </div>
            </div>
          </div>

          {/* Rappel */}
          <div className={`flex items-start gap-3 rounded-xl border p-4 text-left text-xs ${t.rappel}`}>
            <span className={`mt-0.5 shrink-0 ${t.rappelIcone}`}>
              <IconeInfo />
            </span>
            <p>
              <span className={`font-semibold ${t.titre}`}>Rappel :</span> chaque parrain dispose d'un mot de passe de
              signature distinct de son mot de passe de connexion. Il sert à valider les engagements.
            </p>
          </div>
        </section>
      </main>

      {/* Pied de page */}
      <footer className={`border-t px-4 py-6 text-center text-xs sm:px-6 ${t.pied}`}>
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 sm:flex-row">
          <p>© 2026 – Plateforme de Parrainage STIC (25 INP et 26 INP)</p>
        </div>
      </footer>
    </div>
  );
}
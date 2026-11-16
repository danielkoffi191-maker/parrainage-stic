// web/src/app/page.tsx : première page, tient sur une seule page sans défilement
// Téléphone : logo centré dans le corps, au-dessus du titre.
// Grand écran : logo à l'extrême gauche, dans l'en-tête.
import Image from "next/image";
import Link from "next/link";
import { Montserrat } from "next/font/google";

const police = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// Apparition en fondu avec un délai en secondes
const apparition = (delai: number) => ({
  animation: `apparition 2.2s cubic-bezier(0.25, 0.8, 0.25, 1) ${delai}s both`,
});

const ANIMATIONS = `
@keyframes apparition {
  from { opacity: 0; transform: translateY(28px); }
  to   { opacity: 1; transform: none; }
}
`;

// Délai avant l'affichage du texte qui suit le titre
const DELAI_SUITE = 0.6;

export default function Accueil() {
  return (
    <div className={`${police.className} flex h-dvh flex-col overflow-hidden bg-[#172A40] text-white selection:bg-[#F4C01F] selection:text-[#172A40]`}>
      <style>{ANIMATIONS}</style>

      {/* En-tête : visible seulement sur grand écran, logo à l'extrême gauche */}
      <header className="hidden shrink-0 border-b border-white/10 sm:block">
        <div className="flex items-center px-6 py-3">
          <Image
            src="/logo-tic-nuit.png"
            alt="Logo STIC"
            width={160}
            height={160}
            className="block h-10 w-auto"
            priority
          />
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-4 text-center sm:px-6">
        <section className="flex w-full max-w-4xl flex-col items-center">
          {/* Logo centré dans le corps : visible seulement sur téléphone */}
          <div style={apparition(0.1)} className="mb-6 flex w-full justify-center sm:hidden">
            <Image
              src="/logo-tic-nuit.png"
              alt="Logo STIC"
              width={160}
              height={160}
              className="block h-20 w-auto"
              priority
            />
          </div>

          <h1
            style={apparition(0.3)}
            className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl"
          >
            Bienvenue sur la plateforme officielle de parrainage.
          </h1>

          {/* Texte qui suit */}
          <div style={apparition(DELAI_SUITE)} className="flex flex-col items-center">
            <p className="mx-auto mt-8 max-w-2xl text-sm leading-relaxed text-slate-300 sm:mt-10 sm:text-xl">
              Ce site permet aux étudiants TS STIC 26 INP de consulter la liste de leurs parrains et marraines,
              puis de faire valider leur parrainage en ligne.
            </p>

            <p className="mt-6 text-sm text-slate-300 sm:mt-8 sm:text-lg">
              Pour accéder à votre espace,
              <br />
              <Link
                href="/acces"
                className="group relative inline-block font-bold text-[#F4C01F] transition duration-500 hover:text-[#E0AD0F]"
              >
                Connectez-vous
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 block h-0.5 w-full origin-left scale-x-0 bg-[#F4C01F] transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
              </Link>
              .
            </p>
          </div>
        </section>
      </main>

      {/* Pied de page compact */}
      <footer className="shrink-0 border-t border-white/10 px-4 py-3 text-center text-xs text-slate-400 sm:px-6">
        <p>© 2026 - Plateforme de Parrainage TS STIC</p>
      </footer>
    </div>
  );
}
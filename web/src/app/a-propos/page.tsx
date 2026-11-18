// web/src/app/a-propos/page.tsx : présentation des développeurs du projet
// Photos attendues dans web/public/equipe/ : personne1.jpg à personne5.jpg
import Image from "next/image";
import Link from "next/link";
import Portrait from "./Portrait";

const apparition = (delai: number) => ({
  animation: `apparition 1.2s cubic-bezier(0.25, 0.8, 0.25, 1) ${delai}s both`,
});

const ANIMATIONS = `
@keyframes apparition {
  from { opacity: 0; transform: translateY(18px); }
  to   { opacity: 1; transform: none; }
}
`;

const developpeurs = [
  {
    personne: 1,
    nom: "KOFFI ANSAH MAX DANIEL",
    role: "Architecture, backend, sécurité des comptes et des signatures, coordination.",
    photo: "/equipe/personne1.jpg",
  },
  {
    personne: 2,
    nom: "COULIBALY ZIE IBRAHIM MALICK",
    role: "Espace filleul : inscription, annuaire des parrains, signature.",
    photo: "/equipe/personne2.jpg",
  },
  {
    personne: 3,
    nom: "KARAMOKO HASSAN CHEIK IMAD",
    role: "Espace parrain : tableau de bord, suivi, révocation.",
    photo: "/equipe/personne3.jpg",
  },
  {
    personne: 4,
    nom: "KEBE ORLI GIFT TRESOR",
    role: "Comptes parrain, mots de passe, e-mails de notification.",
    photo: "/equipe/personne4.jpg",
  },
  {
    personne: 5,
    nom: "KOUADIO YAO N'DA KONAN BORIS",
    role: "Back-office administrateur.",
    photo: "/equipe/personne5.jpg",
  },
];

export default function APropos() {
  return (
    <div className={`font-sans flex min-h-screen flex-col bg-[#172A40] text-white selection:bg-[#F4C01F] selection:text-[#172A40]`}>
      <style>{ANIMATIONS}</style>

      {/* En-tête : logo à gauche, retour à l'accueil */}
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" aria-label="Retour à l'accueil">
            <Image
              src="/logo-tic-nuit.png"
              alt="Logo STIC"
              width={44}
              height={44}
              className="h-10 w-auto sm:h-11"
              style={{ width: "auto" }}
              priority
            />
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold transition hover:border-[#F4C01F] hover:bg-white/10"
          >
            Accueil
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center px-4 py-12 sm:px-6">
        <section className="w-full max-w-5xl">
          <h1
            style={apparition(0.1)}
            className="text-center text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
          >
            Les développeurs
          </h1>
          <p
            style={apparition(0.3)}
            className="mx-auto mt-6 max-w-2xl text-center text-sm leading-relaxed text-slate-300 sm:text-lg"
          >
            Cinq étudiants de la filière TS STIC INFO 2 ont conçu et développé cette plateforme.
          </p>

          <ul className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {developpeurs.map((dev, i) => (
              <li
                key={dev.personne}
                style={apparition(0.5 + i * 0.15)}
                className="flex flex-col rounded-xl border border-white/10 bg-white/5 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#F4C01F]/50 hover:bg-white/[0.07]"
              >
                <div className="mb-4 flex items-center gap-4">
                  <Portrait src={dev.photo} nom={dev.nom} />
                  <h2 className="text-sm font-bold uppercase leading-snug tracking-wide text-white sm:text-base">
                    {dev.nom}
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">{dev.role}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-white/10 px-4 py-6 text-center text-xs text-slate-400 sm:px-6">
        <p>© 2026 - Plateforme de Parrainage TS STIC</p>
      </footer>
    </div>
  );
}
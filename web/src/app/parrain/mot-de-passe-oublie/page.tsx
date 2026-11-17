import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: "Mot de passe oublié | Parrainage STIC",
};

/**
 * Les comptes parrains sont créés par l'administrateur : il n'y a pas de
 * réinitialisation automatique. Le parrain doit contacter l'administration.
 */
export default function PageMotDePasseOublieParrain() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fond px-4 pb-10 pt-16 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo largeur={170} priority />
        </div>

        <section className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-titre">Mot de passe oublié</h1>
          <p className="mt-1 text-sm text-texte-doux">Espace parrain / marraine</p>

          <p className="mt-5 text-sm leading-relaxed text-texte">
            Les comptes parrains et marraines sont gérés par l&apos;administration de la
            plateforme. Pour retrouver l&apos;accès à votre compte, contactez un administrateur :
            il pourra réinitialiser votre mot de passe.
          </p>

          <ul className="mt-4 space-y-2 rounded-lg bg-champ p-4 text-sm leading-relaxed text-texte">
            <li>
              <strong>Mot de passe de connexion</strong> : sert à vous connecter au site.
            </li>
            <li>
              <strong>Mot de passe de signature</strong> : sert uniquement à signer ou à révoquer
              une signature.
            </li>
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-texte-doux">
            Précisez à l&apos;administrateur lequel des deux vous avez oublié.
          </p>

          <Link
            href="/parrain/connexion"
            className="mt-6 flex w-full items-center justify-center rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol"
          >
            Retour à la connexion
          </Link>
        </section>

        <p className="mt-6 text-center text-sm">
          <Link
            href="/"
            className="font-medium text-texte-doux underline decoration-bordure underline-offset-4 hover:text-titre dark:text-white/70 dark:hover:text-white"
          >
            Retour à l&apos;accueil
          </Link>
        </p>
      </div>
    </main>
  );
}

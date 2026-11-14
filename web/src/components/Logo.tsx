import Image from "next/image";

type Props = {
  /** Largeur affichée en pixels (la hauteur suit automatiquement). */
  largeur?: number;
  className?: string;
  priority?: boolean;
};

// Dimensions réelles des fichiers PNG (même taille pour les deux versions).
const LARGEUR_ORIGINALE = 830;
const HAUTEUR_ORIGINALE = 430;

/**
 * Logo TIC Technicien.
 * Affiche automatiquement la version « jour » (texte bleu marine, pour fond blanc)
 * ou la version « nuit » (texte blanc, pour fond bleu marine).
 */
export default function Logo({ largeur = 160, className = "", priority = false }: Props) {
  const hauteur = Math.round((largeur * HAUTEUR_ORIGINALE) / LARGEUR_ORIGINALE);

  return (
    <span className={`inline-block ${className}`} style={{ width: largeur }}>
      <Image
        src="/logo-tic-jour.png"
        alt="TIC Technicien"
        width={largeur}
        height={hauteur}
        priority={priority}
        className="block h-auto w-full dark:hidden"
      />
      <Image
        src="/logo-tic-nuit.png"
        alt="TIC Technicien"
        width={largeur}
        height={hauteur}
        priority={priority}
        className="hidden h-auto w-full dark:block"
      />
    </span>
  );
}

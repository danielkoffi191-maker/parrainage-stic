"use client";

// Champ du mot de passe de SIGNATURE (fenêtres de signature et de révocation).
//
// Un champ type="password" déclenche le gestionnaire de mots de passe du
// navigateur (« Enregistrer le mot de passe ? », suggestions, bouton pour
// l'afficher). Le mot de passe de signature ne doit jamais être enregistré
// sur l'appareil : on utilise donc un champ texte masqué par CSS
// (-webkit-text-security), que les gestionnaires ignorent.
// Si le navigateur ne connaît pas cette propriété, on garde type="password"
// pour que le mot de passe ne s'affiche jamais en clair.

import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "autoComplete"> & {
  value: string;
};

function masquageCssDisponible(): boolean {
  return typeof CSS !== "undefined" && CSS.supports("-webkit-text-security", "disc");
}

export default function ChampMdpSignature({ className = "", ...props }: Props) {
  const masqueCss = masquageCssDisponible();

  return (
    <input
      {...props}
      type={masqueCss ? "text" : "password"}
      // Ni enregistrement, ni suggestion, ni correction automatique.
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      data-lpignore="true"
      data-1p-ignore="true"
      data-bwignore="true"
      data-form-type="other"
      // Pas de copier / couper du mot de passe.
      onCopy={(e) => e.preventDefault()}
      onCut={(e) => e.preventDefault()}
      className={`${className} [-webkit-text-security:disc] [&::-ms-reveal]:hidden`}
    />
  );
}

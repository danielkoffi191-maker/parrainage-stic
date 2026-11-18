"use client";

// Petite notification affichée après une signature réussie :
// « Parrain Cheik vous a signé ». Elle se ferme avec × ou au bout de 8 s,
// et le paramètre ?signe= est retiré de l'adresse (pas de nouvel affichage
// en rechargeant la page).

import { useEffect, useState } from "react";

export default function NotificationSignature({ nom }: { nom: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
    const minuteur = window.setTimeout(() => setVisible(false), 8000);
    return () => window.clearTimeout(minuteur);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-bordure bg-carte p-4 shadow-lg sm:top-6"
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-900"
      >
        ✓
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-titre">Signature enregistrée</p>
        <p className="mt-0.5 text-sm text-texte">
          <strong>{nom}</strong> vous a signé.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Fermer la notification"
        className="rounded-md px-2 py-0.5 text-lg leading-none text-texte-doux hover:text-titre"
      >
        ×
      </button>
    </div>
  );
}

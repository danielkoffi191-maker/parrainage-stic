"use client";

import { createClient } from "@/lib/supabase/clients";

export default function BoutonDeconnexion({
  surFondSombre = false,
}: {
  surFondSombre?: boolean;
}) {
  async function seDeconnecter() {
    const supabase = createClient();
    await supabase.auth.signOut();
    // Les administrateurs se connectent sur la page de connexion parrain.
    // Rechargement complet : efface les données gardées en mémoire par le site.
    window.location.replace("/parrain/connexion");
  }

  return (
    <button
      type="button"
      onClick={seDeconnecter}
      className={`shrink-0 rounded-full border px-3 py-1 text-sm transition-colors ${
        surFondSombre
          ? "border-white/30 text-white hover:bg-white/10"
          : "border-black/10 hover:bg-black/5"
      }`}
    >
      Se déconnecter
    </button>
  );
}
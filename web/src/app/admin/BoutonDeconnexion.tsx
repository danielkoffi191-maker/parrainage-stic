"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/clients";

export default function BoutonDeconnexion({
  surFondSombre = false,
}: {
  surFondSombre?: boolean;
}) {
  const router = useRouter();

  async function seDeconnecter() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/connexion-admin");
    router.refresh();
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
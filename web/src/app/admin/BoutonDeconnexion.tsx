"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/clients";

export default function BoutonDeconnexion() {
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
      className="shrink-0 rounded-full border border-black/10 px-3 py-1 text-sm hover:bg-black/5"
    >
      Se déconnecter
    </button>
  );
}
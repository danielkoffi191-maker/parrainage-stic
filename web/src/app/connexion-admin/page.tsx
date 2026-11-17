"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/clients";

export default function ConnexionAdmin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  async function seConnecter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setDetail(null);
    setEnCours(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: motDePasse,
    });

    if (error) {
      setErreur("E-mail ou mot de passe incorrect.");
      // Le détail technique n'est montré qu'en développement.
      if (process.env.NODE_ENV === "development") {
        setDetail(error.message);
      }
      setEnCours(false);
      return;
    }

    router.push("/admin/dashboard");
    router.refresh();
  }

  const champ =
    "mt-1 w-full rounded-lg border border-[#172a40]/25 px-3 py-2 text-base text-[#172a40] sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16235c]";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#172a40] p-6">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
        <h1 className="text-2xl font-semibold text-[#16235c]">Connexion</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Espace réservé au coordinateur du parrainage.
        </p>

        <form onSubmit={seConnecter} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#172a40]"
            >
              Adresse e-mail
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={champ}
            />
          </div>

          <div>
            <label
              htmlFor="motdepasse"
              className="block text-sm font-medium text-[#172a40]"
            >
              Mot de passe
            </label>
            <input
              id="motdepasse"
              type="password"
              required
              autoComplete="current-password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              className={champ}
            />
          </div>

          {erreur && (
            <div
              role="alert"
              className="rounded bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              <p>{erreur}</p>
              {detail && (
                <p className="mt-1 font-mono text-xs text-red-600">
                  Détail (développement) : {detail}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={enCours}
            className="w-full rounded-full bg-[#f4c01f] px-4 py-2 text-sm font-medium text-[#172a40] transition-colors hover:bg-[#e0ad0f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16235c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enCours ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </div>
    </main>
  );
}
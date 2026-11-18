"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/clients";

const PAGE_APRES_CONNEXION = "/parrain/tableau-de-bord";

/**
 * Page où renvoyer après connexion (paramètre ?suite=...).
 * Utilisé par le lien « Ce n'était pas moi » des e-mails.
 * Seules les pages de l'espace parrain sont acceptées (évite les redirections externes).
 */
function pageDeSuite(): string {
  const suite = new URLSearchParams(window.location.search).get("suite");
  if (suite && suite.startsWith("/parrain/") && !suite.startsWith("//")) return suite;
  return PAGE_APRES_CONNEXION;
}

/** Traduit les erreurs de Supabase Auth en messages lisibles. */
function messageErreur(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) {
    return "E-mail ou mot de passe de connexion incorrect.";
  }
  if (m.includes("email not confirmed")) {
    return "Votre adresse e-mail n'est pas encore confirmée. Vérifiez votre boîte de réception.";
  }
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Trop de tentatives. Patientez quelques minutes avant de réessayer.";
  }
  if (m.includes("fetch") || m.includes("network")) {
    return "Impossible de joindre le serveur. Vérifiez votre connexion internet.";
  }
  return "La connexion a échoué. Réessayez dans un instant.";
}

export default function FormulaireConnexionParrain() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function seConnecter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);

    if (!email.trim() || !motDePasse) {
      setErreur("Renseignez votre e-mail et votre mot de passe de connexion.");
      return;
    }

    setChargement(true);
    const supabase = createClient();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: motDePasse,
      });

      if (error || !data.user) {
        setErreur(messageErreur(error?.message ?? ""));
        return;
      }

      // Vérifie que le compte est bien un compte parrain validé
      // (lecture autorisée par la politique RLS "profiles_select_own").
      const { data: profil, error: erreurProfil } = await supabase
        .from("profiles")
        .select("role, valide")
        .eq("id", data.user.id)
        .single();

      if (erreurProfil || !profil) {
        await supabase.auth.signOut();
        setErreur("Profil introuvable. Contactez l'administrateur.");
        return;
      }

      if (profil.role === "admin") {
        // Un administrateur qui se connecte ici est envoyé vers le back-office.
        // La garde /admin (GardeAdmin.tsx) revérifie le rôle et la validation.
        setEmail("");
        setMotDePasse("");
        setAfficherMdp(false);
        router.replace("/admin/dashboard");
        router.refresh();
        return;
      }

      if (profil.role !== "parrain") {
        await supabase.auth.signOut();
        setErreur("Ce compte n'est pas un compte parrain ou marraine. Utilisez la connexion filleul.");
        return;
      }

      if (!profil.valide) {
        // Pas une erreur : le compte attend la validation de l'administrateur.
        await supabase.auth.signOut();
        router.replace("/connexion/en-attente?role=parrain");
        return;
      }

      // Ne pas laisser l'e-mail et le mot de passe en mémoire après la connexion.
      setEmail("");
      setMotDePasse("");
      setAfficherMdp(false);
      router.replace(pageDeSuite());
      router.refresh();
    } catch {
      setErreur(messageErreur("network"));
    } finally {
      setChargement(false);
    }
  }

  const classeChamp =
    "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
    "placeholder:text-texte-doux/70 outline-none transition " +
    "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

  return (
    <form onSubmit={seConnecter} noValidate className="mt-6 space-y-5">
      {erreur && (
        <div
          role="alert"
          className="rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur"
        >
          {erreur}
        </div>
      )}

      <div>
        <label htmlFor="email" className="text-sm font-medium text-texte">
          Adresse e-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="nom@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={chargement}
          required
          className={classeChamp}
        />
      </div>

      <div>
        <label htmlFor="mot-de-passe" className="text-sm font-medium text-texte">
          Mot de passe de connexion
        </label>
        <div className="relative">
          <input
            id="mot-de-passe"
            type={afficherMdp ? "text" : "password"}
            autoComplete="current-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            disabled={chargement}
            required
            className={`${classeChamp} pr-24`}
          />
          <button
            type="button"
            onClick={() => setAfficherMdp((v) => !v)}
            aria-controls="mot-de-passe"
            aria-pressed={afficherMdp}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-medium text-texte-doux hover:text-titre"
          >
            {afficherMdp ? "Masquer" : "Afficher"}
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-texte-doux">
          Utilisez ici votre <strong>mot de passe de connexion</strong>. Votre mot de passe de
          signature ne sert qu&apos;à confirmer une signature ou une révocation.
        </p>
        <div className="mt-2 text-right">
          <Link
            href="/parrain/mot-de-passe-signature"
            className="text-sm font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
          >
            Mot de passe oublié ?
          </Link>
        </div>
      </div>

      <button
        type="submit"
        disabled={chargement}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {chargement && (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-sur-accent border-t-transparent"
          />
        )}
        {chargement ? "Connexion…" : "Se connecter"}
      </button>

      <p className="text-center text-sm text-texte-doux">
        Pas encore de compte ?{" "}
        <Link
          href="/parrain/creer-compte"
          className="font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Créer un compte
        </Link>
      </p>
    </form>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/clients";

const CLASSE_CHAMP =
  "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition " +
  "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

// Durée (en secondes) d'attente de la session de récupération avant de
// considérer le lien comme invalide.
const DELAI_VERIFICATION_S = 6;
// Durée (en secondes) d'affichage du message "lien expiré" avant redirection.
const DELAI_REDIRECTION_S = 5;

type Role = "parrain" | "filleul";

const CONFIG_ROLE: Record<
  Role,
  { connexion: string; oubli: string; libelle: string }
> = {
  parrain: {
    connexion: "/parrain/connexion",
    oubli: "/parrain/mot-de-passe-signature",
    libelle: "parrain",
  },
  filleul: {
    connexion: "/connexion",
    oubli: "/mot-de-passe-filleul",
    libelle: "filleul",
  },
};

type Props = {
  /** Rôle imposé par la page (ex. /nouveau-mot-de-passe-filleul). Sinon lu dans ?role=. */
  roleImpose?: Role;
};

export default function FormulaireNouveauMotDePasse({ roleImpose }: Props = {}) {
  const router = useRouter();

  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [afficher, setAfficher] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState(false);
  const [chargement, setChargement] = useState(false);

  // État de la session de récupération
  const [pret, setPret] = useState(false);
  const [lienInvalide, setLienInvalide] = useState(false);

  // Minuteurs
  const [secondesVerif, setSecondesVerif] = useState(DELAI_VERIFICATION_S);
  const [secondesRedir, setSecondesRedir] = useState(DELAI_REDIRECTION_S);

  // Le rôle est lu une seule fois au montage, avant que Supabase ne nettoie l'URL
  const [role, setRole] = useState<Role>(roleImpose ?? "parrain");
  const redirectionRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Lecture de l'URL et écoute de la session de récupération ---
  useEffect(() => {
    const supabase = createClient();
    let actif = true;

    const params = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));

    // 1. Rôle (parrain par défaut)
    if (!roleImpose && params.get("role") === "filleul") {
      setRole("filleul");
    }

    // 2. Erreur renvoyée par Supabase (lien expiré, déjà utilisé...)
    if (params.get("error") || hash.get("error")) {
      setLienInvalide(true);
      return;
    }

    // 3. Écoute de la création de la session de récupération
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((evenement, session) => {
      if (
        evenement === "PASSWORD_RECOVERY" ||
        (evenement === "SIGNED_IN" && session)
      ) {
        if (actif) setPret(true);
      }
    });

    // 4. Cas où la session existe déjà au montage
    supabase.auth.getSession().then(({ data }) => {
      if (actif && data.session) setPret(true);
    });

    return () => {
      actif = false;
      subscription.unsubscribe();
    };
  }, [roleImpose]);

  // --- Nettoyage de la redirection différée si le composant est démonté ---
  useEffect(() => {
    return () => {
      if (redirectionRef.current) clearTimeout(redirectionRef.current);
    };
  }, []);

  // --- Minuteur 1 : décompte pendant la vérification du lien ---
  useEffect(() => {
    if (pret || lienInvalide || secondesVerif <= 0) return;
    const t = setTimeout(() => setSecondesVerif((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [pret, lienInvalide, secondesVerif]);

  const delaiDepasse = secondesVerif <= 0;
  const lienExpire = !pret && (lienInvalide || delaiDepasse);
  const config = CONFIG_ROLE[role];

  // --- Minuteur 2 : décompte puis redirection quand le lien est expiré ---
  useEffect(() => {
    if (!lienExpire) return;
    if (secondesRedir <= 0) {
      router.replace(config.oubli);
      return;
    }
    const t = setTimeout(() => setSecondesRedir((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [lienExpire, secondesRedir, config.oubli, router]);

  // --- Enregistrement du nouveau mot de passe ---
  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);

    if (motDePasse.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    if (motDePasse !== confirmation) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setChargement(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: motDePasse,
      });

      if (error) {
        throw error;
      }

      // On ferme la session de récupération : l'utilisateur se reconnecte
      // avec son nouveau mot de passe.
      await supabase.auth.signOut();

      setSucces(true);
      redirectionRef.current = setTimeout(
        () => router.replace(config.connexion),
        2500
      );
    } catch {
      setErreur(
        "Impossible de modifier le mot de passe. Le lien a peut-être expiré ou déjà été utilisé. Redemandez une réinitialisation."
      );
    } finally {
      setChargement(false);
    }
  }

  // --- Écran : succès ---
  if (succes) {
    return (
      <div className="mt-6 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl font-bold text-sur-accent">
          ✓
        </div>

        <p className="text-base font-semibold text-titre">
          Mot de passe modifié.
        </p>

        <p className="mt-2 text-sm leading-relaxed text-texte-doux">
          Vous pouvez maintenant vous connecter. Redirection en cours…
        </p>

        <Link
          href={config.connexion}
          className="mt-6 inline-block text-sm font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Aller à la connexion {config.libelle}
        </Link>
      </div>
    );
  }

  // --- Écran : lien invalide ou expiré ---
  if (lienExpire) {
    return (
      <div className="mt-6 text-center">
        <div
          role="alert"
          className="rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur"
        >
          Lien invalide ou expiré.
        </div>

        <p className="mt-3 text-sm leading-relaxed text-texte-doux">
          Redirection dans {secondesRedir} s pour demander un nouveau lien…
        </p>

        <p className="mt-1 text-xs leading-relaxed text-texte-doux">
          Ouvrez le nouveau lien dans le même navigateur que celui utilisé
          pour la demande.
        </p>

        <Link
          href={config.oubli}
          className="mt-6 inline-block text-sm font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Redemander un lien maintenant
        </Link>
      </div>
    );
  }

  // --- Écran : vérification en cours ---
  if (!pret) {
    return (
      <p role="status" className="mt-6 text-center text-sm text-texte-doux">
        Vérification du lien… ({secondesVerif} s)
      </p>
    );
  }

  // --- Écran : formulaire ---
  return (
    <form onSubmit={enregistrer} noValidate className="mt-6 space-y-5">
      {erreur && (
        <div
          role="alert"
          className="rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur"
        >
          {erreur}
        </div>
      )}

      <div>
        <label
          htmlFor="nouveau-mot-de-passe"
          className="text-sm font-medium text-texte"
        >
          Nouveau mot de passe de connexion
        </label>

        <div className="relative">
          <input
            id="nouveau-mot-de-passe"
            type={afficher ? "text" : "password"}
            autoComplete="new-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            disabled={chargement}
            required
            className={`${CLASSE_CHAMP} pr-24`}
          />

          <button
            type="button"
            onClick={() => setAfficher((valeur) => !valeur)}
            aria-controls="nouveau-mot-de-passe"
            aria-pressed={afficher}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-medium text-texte-doux hover:text-titre"
          >
            {afficher ? "Masquer" : "Afficher"}
          </button>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-texte-doux">
          Au moins 6 caractères.
        </p>
      </div>

      <div>
        <label
          htmlFor="confirmation-mot-de-passe"
          className="text-sm font-medium text-texte"
        >
          Confirmer le mot de passe
        </label>

        <input
          id="confirmation-mot-de-passe"
          type={afficher ? "text" : "password"}
          autoComplete="new-password"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          disabled={chargement}
          required
          className={CLASSE_CHAMP}
        />
      </div>

      <button
        type="submit"
        disabled={chargement}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {chargement ? "Enregistrement…" : "Enregistrer le mot de passe"}
      </button>

      <p className="text-center text-sm text-texte-doux">
        <Link
          href={config.connexion}
          className="font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Retour à la connexion {config.libelle}
        </Link>
      </p>
    </form>
  );
}
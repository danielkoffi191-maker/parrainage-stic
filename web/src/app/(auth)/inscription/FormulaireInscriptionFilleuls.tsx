"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/clients";

type Valeurs = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  motDePasse: string;
  confirmation: string;
};

const initial: Valeurs = {
  nom: "",
  prenom: "",
  email: "",
  telephone: "",
  motDePasse: "",
  confirmation: "",
};

type Erreurs = Partial<Record<keyof Valeurs, string>>;

function valider(v: Valeurs): Erreurs {
  const e: Erreurs = {};
  if (!v.nom.trim()) e.nom = "Entrez votre nom.";
  if (!v.prenom.trim()) e.prenom = "Entrez votre prénom.";
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Adresse e-mail invalide.";
  if (!/^[0-9+\s]{8,15}$/.test(v.telephone)) e.telephone = "Numéro invalide.";
  if (v.motDePasse.length < 8) e.motDePasse = "Au moins 8 caractères.";
  if (v.confirmation !== v.motDePasse) {
    e.confirmation = "Les mots de passe ne correspondent pas.";
  }
  return e;
}

const MESSAGES_INDISPONIBLE = {
  email_existe:
    "Cette adresse e-mail est déjà utilisée par un compte. Utilisez une autre adresse e-mail.",
  telephone_existe:
    "Ce numéro de téléphone n'est pas disponible : il appartient déjà à un compte validé. Utilisez un autre numéro.",
};

function messageErreur(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("already registered") || m.includes("duplicate")) {
    return "Un compte existe déjà avec cet e-mail.";
  }
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Trop de tentatives. Patientez quelques minutes avant de réessayer.";
  }
  if (m.includes("fetch") || m.includes("network")) {
    return "Impossible de joindre le serveur. Vérifiez votre connexion internet.";
  }
  if (m.includes("row-level security")) {
    return "Création du profil refusée. Contactez l'administrateur.";
  }
  return "L'inscription a échoué. Réessayez dans un instant.";
}

const classeChamp =
  "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition " +
  "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

export default function FormulaireInscription() {
  const router = useRouter();
  const [valeurs, setValeurs] = useState<Valeurs>(initial);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [chargement, setChargement] = useState(false);

  function changer(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setValeurs((v) => ({ ...v, [name]: value }));
    setErreurs((er) => ({ ...er, [name]: undefined }));
  }

  function signalerIndisponible(code: "email_existe" | "telephone_existe") {
    if (code === "email_existe") {
      setErreur(MESSAGES_INDISPONIBLE.email_existe);
      setErreurs((er) => ({ ...er, email: "Adresse déjà utilisée : choisissez-en une autre." }));
    } else {
      setErreur(MESSAGES_INDISPONIBLE.telephone_existe);
      setErreurs((er) => ({ ...er, telephone: "Numéro non disponible : utilisez un autre numéro." }));
    }
  }

  async function sInscrire(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);

    const trouvees = valider(valeurs);
    setErreurs(trouvees);
    if (Object.keys(trouvees).length > 0) return;

    setChargement(true);
    const supabase = createClient();

    try {
      const email = valeurs.email.trim().toLowerCase();

      // E-mail déjà utilisé, ou numéro d'un compte déjà validé (migration 030) :
      // on prévient avant de créer le compte.
      const { data: dispo, error: erreurDispo } = await supabase.rpc(
        "verifier_disponibilite_inscription",
        { p_email: email, p_telephone: valeurs.telephone.trim() },
      );
      if (erreurDispo) {
        setErreur(messageErreur(erreurDispo.message));
        return;
      }
      if (dispo === "email_existe" || dispo === "telephone_existe") {
        signalerIndisponible(dispo);
        return;
      }

      // Le profil filleul (non validé) est créé côté base par le déclencheur
      // « inscription_filleul » (migration 024) à partir de ces métadonnées :
      // aucune écriture directe dans la table profiles depuis le site.
      const { data, error } = await supabase.auth.signUp({
        email,
        password: valeurs.motDePasse,
        options: {
          // Lien du mail de confirmation d'adresse : retour sur la connexion filleul
          // (l'adresse doit figurer dans les « Redirect URLs » de Supabase).
          emailRedirectTo: `${window.location.origin}/connexion`,
          data: {
            inscription: "filleul",
            nom: valeurs.nom.trim(),
            prenom: valeurs.prenom.trim(),
            telephone: valeurs.telephone.trim(),
          },
        },
      });
      if (error || !data.user) {
        const m = (error?.message ?? "").toLowerCase();
        if (m.includes("already registered")) {
          signalerIndisponible("email_existe");
        } else if (m.includes("database error")) {
          // Refus du déclencheur de la base (numéro pris entre-temps).
          signalerIndisponible("telephone_existe");
        } else {
          setErreur(messageErreur(error?.message ?? ""));
        }
        return;
      }
      // Adresse déjà inscrite : Supabase renvoie un faux compte sans identité.
      if (data.user.identities && data.user.identities.length === 0) {
        signalerIndisponible("email_existe");
        return;
      }

      await supabase.auth.signOut();
      router.replace("/en-attente");
    } catch {
      setErreur(messageErreur("network"));
    } finally {
      setChargement(false);
    }
  }

  function champ(
    label: string,
    name: keyof Valeurs,
    type: string = "text",
    autoComplete?: string
  ) {
    return (
      <div>
        <label htmlFor={name} className="text-sm font-medium text-texte">
          {label}
        </label>
        <input
          id={name}
          name={name}
          type={type}
          autoComplete={autoComplete}
          value={valeurs[name]}
          onChange={changer}
          disabled={chargement}
          className={`${classeChamp} ${erreurs[name] ? "border-erreur" : ""}`}
        />
        {erreurs[name] && <p className="mt-1 text-sm text-erreur">{erreurs[name]}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={sInscrire} noValidate className="mt-6 space-y-5">
      {erreur && (
        <div
          role="alert"
          className="rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur"
        >
          {erreur}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {champ("Nom", "nom", "text", "family-name")}
        {champ("Prénom", "prenom", "text", "given-name")}
      </div>
      {champ("Adresse e-mail", "email", "email", "email")}
      {champ("Téléphone", "telephone", "tel", "tel")}

      {champ("Mot de passe", "motDePasse", afficherMdp ? "text" : "password", "new-password")}
      {champ(
        "Confirmer le mot de passe",
        "confirmation",
        afficherMdp ? "text" : "password",
        "new-password"
      )}
      <button
        type="button"
        onClick={() => setAfficherMdp((v) => !v)}
        aria-pressed={afficherMdp}
        className="text-sm font-medium text-texte-doux hover:text-titre"
      >
        {afficherMdp ? "Masquer les mots de passe" : "Afficher les mots de passe"}
      </button>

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
        {chargement ? "Création en cours…" : "Créer mon compte"}
      </button>
    </form>
  );
}
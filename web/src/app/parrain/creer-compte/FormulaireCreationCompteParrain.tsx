"use client";

// Formulaire d'inscription parrain / marraine (auto-inscription, comme le filleul).
// Tous les champs sont obligatoires. Les erreurs de validation s'affichent sous
// chaque champ concerné ; les erreurs de serveur s'affichent en haut.
// Après l'envoi, le compte est créé mais INACTIF : il attend la validation de
// l'administrateur. Traité par l'Edge Function "inscription-parrain" (backend, P1).
// Utilise la charte partagée (couleurs nommées, mode jour/nuit).

import { useState, type FormEvent } from "react";
import Link from "next/link";

type Erreurs = Record<string, string>;

export default function FormulaireCreationCompteParrain() {
  const [genre, setGenre] = useState("");
  const [nom, setNom] = useState("");
  const [prenoms, setPrenoms] = useState("");
  const [nomParrain, setNomParrain] = useState("");
  const [telephone, setTelephone] = useState("");
  const [chambre, setChambre] = useState("");
  const [email, setEmail] = useState("");

  const [mdpConnexion, setMdpConnexion] = useState("");
  const [mdpConnexion2, setMdpConnexion2] = useState("");
  const [mdpSignature, setMdpSignature] = useState("");
  const [mdpSignature2, setMdpSignature2] = useState("");

  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [erreurServeur, setErreurServeur] = useState<string | null>(null);
  const [succes, setSucces] = useState(false);
  const [chargement, setChargement] = useState(false);

  // Met à jour un champ ET efface son erreur dès que l'utilisateur le corrige.
  function maj(setter: (v: string) => void, champ: string) {
    return (v: string) => {
      setter(v);
      setErreurs((prev) => {
        if (!prev[champ]) return prev;
        const copie = { ...prev };
        delete copie[champ];
        return copie;
      });
    };
  }

  // Valide tous les champs et renvoie les erreurs par champ.
  function valider(): Erreurs {
    const e: Erreurs = {};
    const alphaNum = /^[A-Za-z0-9]+$/;
    const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!genre) e.genre = "Choisissez parrain ou marraine.";
    if (!nom.trim()) e.nom = "Le nom est obligatoire.";
    if (!prenoms.trim()) e.prenoms = "Les prénoms sont obligatoires.";
    if (!nomParrain.trim()) e.nomParrain = "Le pseudo est obligatoire.";
    else if (nomParrain.trim().length < 3) e.nomParrain = "Au moins 3 caractères.";
    if (!telephone.trim()) e.telephone = "Le numéro de téléphone est obligatoire.";
    if (!chambre.trim()) e.chambre = "Le numéro de chambre est obligatoire.";
    if (!email.trim()) e.email = "L'adresse e-mail est obligatoire.";
    else if (!emailValide.test(email.trim())) e.email = "Format d'adresse e-mail invalide.";

    if (!mdpConnexion) e.mdpConnexion = "Le mot de passe de connexion est obligatoire.";
    else if (mdpConnexion.length < 6) e.mdpConnexion = "Au moins 6 caractères.";
    if (mdpConnexion2 !== mdpConnexion) e.mdpConnexion2 = "Ne correspond pas au mot de passe de connexion.";

    if (!mdpSignature) e.mdpSignature = "Le mot de passe de signature est obligatoire.";
    else if (mdpSignature.length < 8 || !alphaNum.test(mdpSignature))
      e.mdpSignature = "Au moins 8 caractères, lettres et chiffres uniquement.";
    else if (!/[A-Za-z]/.test(mdpSignature) || !/[0-9]/.test(mdpSignature))
      e.mdpSignature = "Doit contenir au moins une lettre et un chiffre.";
    else if (mdpSignature === mdpConnexion)
      e.mdpSignature = "Doit être différent du mot de passe de connexion.";
    if (mdpSignature2 !== mdpSignature) e.mdpSignature2 = "Ne correspond pas au mot de passe de signature.";

    return e;
  }

  async function sInscrire(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setErreurServeur(null);

    const e = valider();
    setErreurs(e);
    if (Object.keys(e).length > 0) return;

    setChargement(true);
    try {
      const reponse = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/inscription-parrain`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            genre,
            nom: nom.trim(),
            prenoms: prenoms.trim(),
            nom_parrain: nomParrain.trim(),
            telephone: telephone.trim(),
            chambre: chambre.trim(),
            email: email.trim().toLowerCase(),
            mdp_connexion: mdpConnexion,
            mdp_signature: mdpSignature,
          }),
        }
      );

      const data = await reponse.json().catch(() => ({}));
      const code = data?.code as string | undefined;

      const messages: Record<string, string> = {
        email_existe:
          "Cette adresse e-mail est déjà utilisée par un compte. Utilisez une autre adresse e-mail.",
        telephone_existe:
          "Ce numéro de téléphone n'est pas disponible : il appartient déjà à un compte validé. Utilisez un autre numéro.",
        trop_de_demandes:
          "Trop de tentatives d'inscription en peu de temps. Réessayez dans une heure.",
        pseudo_existe: "Ce pseudo est déjà pris, choisissez-en un autre.",
        nom_existe: "Un parrain avec ce nom et ce prénom existe déjà.",
        donnees_invalides: "Les informations saisies sont invalides.",
        erreur: "Une erreur est survenue. Réessayez plus tard.",
      };

      if (reponse.ok && code === "ok") {
        setSucces(true);
        return;
      }
      // Signaler aussi le champ concerné (migration 030).
      if (code === "email_existe") {
        setErreurs((prev) => ({ ...prev, email: "Adresse déjà utilisée : choisissez-en une autre." }));
      } else if (code === "telephone_existe") {
        setErreurs((prev) => ({ ...prev, telephone: "Numéro non disponible : utilisez un autre numéro." }));
      }
      setErreurServeur(messages[code ?? "erreur"] ?? "Une erreur est survenue.");
    } catch {
      setErreurServeur("Impossible de joindre le serveur. Vérifiez votre connexion internet.");
    } finally {
      setChargement(false);
    }
  }

  // Écran de confirmation : compte créé, en attente de validation.
  if (succes) {
    return (
      <div className="mt-6 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl font-bold text-sur-accent">
          ✓
        </div>
        <p className="text-base font-semibold text-titre">Inscription envoyée.</p>
        <p className="mt-2 text-sm leading-relaxed text-texte-doux">
          Votre compte a bien été créé. Il doit maintenant être validé par
          l&apos;administrateur avant que vous puissiez vous connecter. Vous
          serez prévenu par e-mail dès qu&apos;il sera activé.
        </p>
        <Link
          href="/parrain/connexion"
          className="mt-6 inline-block text-sm font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={sInscrire} noValidate className="mt-6 space-y-6">
      {erreurServeur && (
        <div
          role="alert"
          className="rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur"
        >
          {erreurServeur}
        </div>
      )}

      {/* Bloc Parrain / Marraine */}
      <fieldset>
        <legend className="text-sm font-semibold text-titre">Vous êtes</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <CarteGenre label="Parrain" valeur="parrain" actif={genre === "parrain"} onClick={maj(setGenre, "genre")} disabled={chargement} erreur={!!erreurs.genre} />
          <CarteGenre label="Marraine" valeur="marraine" actif={genre === "marraine"} onClick={maj(setGenre, "genre")} disabled={chargement} erreur={!!erreurs.genre} />
        </div>
        {erreurs.genre && <p className="mt-1.5 text-xs text-erreur">{erreurs.genre}</p>}
      </fieldset>

      {/* Informations */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold text-titre">Vos informations</legend>
        <ChampTexte id="nom" label="Nom" value={nom} onChange={maj(setNom, "nom")} autoComplete="family-name" disabled={chargement} erreur={erreurs.nom} />
        <ChampTexte id="prenoms" label="Prénoms" value={prenoms} onChange={maj(setPrenoms, "prenoms")} autoComplete="given-name" disabled={chargement} erreur={erreurs.prenoms} />
        <ChampTexte id="nomParrain" label="Pseudo" value={nomParrain} onChange={maj(setNomParrain, "nomParrain")} disabled={chargement} erreur={erreurs.nomParrain} aide="C'est le nom que verront vos filleuls, votre vrai nom reste masqué." />
        <ChampTexte id="telephone" label="Numéro de téléphone" type="tel" value={telephone} onChange={maj(setTelephone, "telephone")} autoComplete="tel" disabled={chargement} erreur={erreurs.telephone} />
        <ChampTexte id="chambre" label="Numéro de chambre" value={chambre} onChange={maj(setChambre, "chambre")} disabled={chargement} erreur={erreurs.chambre} />
        <ChampTexte id="email" label="Adresse e-mail" type="email" value={email} onChange={maj(setEmail, "email")} autoComplete="email" placeholder="nom@exemple.com" disabled={chargement} erreur={erreurs.email} />
      </fieldset>

      {/* Mots de passe */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold text-titre">Vos mots de passe</legend>

        <div className="rounded-lg border border-bordure bg-champ px-4 py-3 text-sm leading-relaxed text-texte">
          <p>
            <span className="font-medium text-titre">Connexion</span> : utilisé pour accéder au Dashboard.
          </p>
          <p className="mt-1.5">
            <span className="font-medium text-titre">Signature</span> : utilisé pour la signature ou la révocation des fiches de parrainage.
          </p>
        </div>

        <ChampMotDePasse id="mdpConnexion" label="Mot de passe de connexion" value={mdpConnexion} onChange={maj(setMdpConnexion, "mdpConnexion")} disabled={chargement} erreur={erreurs.mdpConnexion} aide="Au moins 6 caractères. Tous les caractères sont autorisés." />
        <ChampMotDePasse id="mdpConnexion2" label="Confirmer le mot de passe de connexion" value={mdpConnexion2} onChange={maj(setMdpConnexion2, "mdpConnexion2")} disabled={chargement} erreur={erreurs.mdpConnexion2} />
        <ChampMotDePasse id="mdpSignature" label="Mot de passe de signature" value={mdpSignature} onChange={maj(setMdpSignature, "mdpSignature")} disabled={chargement} erreur={erreurs.mdpSignature} aide="Au moins 8 caractères, avec au moins une lettre et un chiffre, différent du mot de passe de connexion." />
        <ChampMotDePasse id="mdpSignature2" label="Confirmer le mot de passe de signature" value={mdpSignature2} onChange={maj(setMdpSignature2, "mdpSignature2")} disabled={chargement} erreur={erreurs.mdpSignature2} />
      </fieldset>

      <button
        type="submit"
        disabled={chargement}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {chargement && (
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-sur-accent border-t-transparent" />
        )}
        {chargement ? "Inscription…" : "M'inscrire"}
      </button>

      <p className="text-center text-sm text-texte-doux">
        Déjà un compte ?{" "}
        <Link
          href="/parrain/connexion"
          className="font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Se connecter
        </Link>
      </p>
    </form>
  );
}

// Carte cliquable Parrain / Marraine.
function CarteGenre({
  label, valeur, actif, onClick, disabled, erreur,
}: {
  label: string; valeur: string; actif: boolean;
  onClick: (v: string) => void; disabled?: boolean; erreur?: boolean;
}) {
  const bordure = actif
    ? "border-accent bg-accent/10 text-titre"
    : erreur
    ? "border-erreur bg-champ text-texte"
    : "border-bordure bg-champ text-texte hover:border-accent/50";
  return (
    <button
      type="button"
      onClick={() => onClick(valeur)}
      disabled={disabled}
      aria-pressed={actif}
      className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-base font-medium transition-colors disabled:opacity-60 ${bordure}`}
    >
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
          actif ? "border-accent bg-accent text-sur-accent" : "border-bordure"
        }`}
      >
        {actif ? "✓" : ""}
      </span>
      {label}
    </button>
  );
}

// Classe de base d'un champ (la couleur de bordure est ajoutée selon l'état).
const CHAMP_BASE =
  "mt-1.5 block w-full rounded-lg border bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition focus:bg-white focus:ring-2 disabled:opacity-60";

function classeChamp(erreur?: string, extra = "") {
  const couleur = erreur
    ? "border-erreur focus:border-erreur focus:ring-erreur/30"
    : "border-bordure focus:border-accent focus:ring-accent/40";
  return `${CHAMP_BASE} ${couleur} ${extra}`;
}

// Champ texte réutilisable.
function ChampTexte({
  id, label, value, onChange, type = "text", autoComplete, placeholder, disabled, erreur, aide,
}: {
  id: string; label: string; value: string; onChange: (v: string) => void;
  type?: string; autoComplete?: string; placeholder?: string; disabled?: boolean; erreur?: string; aide?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-texte">{label}</label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-invalid={!!erreur}
        className={classeChamp(erreur)}
      />
      {erreur ? (
        <p className="mt-1 text-xs text-erreur">{erreur}</p>
      ) : (
        aide && <p className="mt-1.5 text-xs leading-relaxed text-texte-doux">{aide}</p>
      )}
    </div>
  );
}

// Champ mot de passe avec bouton Afficher/Masquer intégré.
function ChampMotDePasse({
  id, label, value, onChange, aide, disabled, erreur,
}: {
  id: string; label: string; value: string; onChange: (v: string) => void;
  aide?: string; disabled?: boolean; erreur?: string;
}) {
  const [voir, setVoir] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-texte">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={voir ? "text" : "password"}
          autoComplete="new-password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          aria-invalid={!!erreur}
          className={classeChamp(erreur, "pr-24")}
        />
        <button
          type="button"
          onClick={() => setVoir((v) => !v)}
          aria-controls={id}
          aria-pressed={voir}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-medium text-texte-doux hover:text-titre"
        >
          {voir ? "Masquer" : "Afficher"}
        </button>
      </div>
      {erreur ? (
        <p className="mt-1 text-xs text-erreur">{erreur}</p>
      ) : (
        aide && <p className="mt-1.5 text-xs leading-relaxed text-texte-doux">{aide}</p>
      )}
    </div>
  );
}

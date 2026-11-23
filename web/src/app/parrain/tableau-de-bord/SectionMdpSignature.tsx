"use client";

// Onglet « Mon profil » : changement du mot de passe de SIGNATURE.
//   - Changer : ancien + nouveau mot de passe → fonction SQL changer_mdp_signature (migration 021).
//   - Oublié : envoi d'un lien de réinitialisation à l'e-mail du parrain connecté
//     → fonction Edge reinitialiser-signature (migration 020).

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/clients";
import { messageAccesRefuse, type Genre } from "./genre";

type Msg = { type: "ok" | "erreur"; texte: string } | null;

const MESSAGES: Record<string, string> = {
  mdp_invalide: "Mot de passe de signature actuel incorrect.",
  bloque: "Trop d'échecs : le changement est bloqué pendant 24 heures. Utilisez « Mot de passe de signature oublié ? » si besoin.",
  identique: "Le nouveau mot de passe doit être différent de l'ancien.",
  donnees_invalides: "Le nouveau mot de passe doit contenir au moins 8 caractères, lettres et chiffres uniquement.",
};

const classeChamp =
  "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "outline-none transition focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

const classeBouton =
  "rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-sur-accent transition-colors hover:bg-accent-survol " +
  "disabled:cursor-not-allowed disabled:opacity-70";

function Message({ type, texte }: { type: "ok" | "erreur"; texte: string }) {
  return (
    <div
      role={type === "erreur" ? "alert" : "status"}
      className={`mt-4 rounded-lg px-3.5 py-2.5 text-sm ${
        type === "erreur"
          ? "border border-erreur/30 bg-erreur-fond text-erreur"
          : "border border-emerald-200 bg-emerald-50 text-emerald-900"
      }`}
    >
      {texte}
    </div>
  );
}

export default function SectionMdpSignature({ email, genre }: { email: string; genre?: Genre }) {
  const [ancien, setAncien] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [changement, setChangement] = useState(false);
  const [msgChangement, setMsgChangement] = useState<Msg>(null);

  const [envoi, setEnvoi] = useState(false);
  const [msgOubli, setMsgOubli] = useState<Msg>(null);

  async function changer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsgChangement(null);

    if (!ancien) {
      setMsgChangement({ type: "erreur", texte: "Saisissez votre mot de passe de signature actuel." });
      return;
    }
    if (nouveau.length < 8 || !/^[A-Za-z0-9]+$/.test(nouveau)) {
      setMsgChangement({ type: "erreur", texte: MESSAGES.donnees_invalides });
      return;
    }
    if (nouveau !== confirmation) {
      setMsgChangement({ type: "erreur", texte: "Les deux nouveaux mots de passe ne sont pas identiques." });
      return;
    }

    setChangement(true);
    try {
      const { data, error } = await createClient().rpc("changer_mdp_signature", {
        p_ancien_mdp: ancien,
        p_nouveau_mdp: nouveau,
      });
      if (error) {
        setMsgChangement({ type: "erreur", texte: "Le changement a échoué. Réessayez dans un instant." });
        return;
      }
      if (data !== "ok") {
        setMsgChangement({
          type: "erreur",
          texte:
            data === "acces_refuse"
              ? messageAccesRefuse(genre, "modifier ce mot de passe")
              : (MESSAGES[data as string] ?? "Le changement a échoué."),
        });
        return;
      }
      setMsgChangement({ type: "ok", texte: "Votre mot de passe de signature a été modifié." });
    } catch {
      setMsgChangement({ type: "erreur", texte: "Impossible de joindre le serveur. Vérifiez votre connexion internet." });
    } finally {
      // Ne pas garder de mot de passe en mémoire dans le formulaire.
      setAncien("");
      setNouveau("");
      setConfirmation("");
      setChangement(false);
    }
  }

  async function demanderLien() {
    setMsgOubli(null);
    setEnvoi(true);
    try {
      // Le lien de l'e-mail est construit par le serveur (secret SITE_URL) :
      // le site n'envoie plus son adresse (faille corrigée lors de l'audit).
      const { error } = await createClient().functions.invoke("reinitialiser-signature", {
        body: { email },
      });
      if (error) {
        const statut = (error as { context?: Response }).context?.status;
        setMsgOubli({
          type: "erreur",
          texte:
            statut === 429
              ? "Trop de demandes pour cette adresse. Réessayez dans une heure."
              : "L'envoi a échoué. Réessayez dans un instant.",
        });
        return;
      }
      setMsgOubli({
        type: "ok",
        texte: `Un lien pour choisir un nouveau mot de passe de signature a été envoyé à ${email}. Il est valable 1 heure.`,
      });
    } catch {
      setMsgOubli({ type: "erreur", texte: "Impossible de joindre le serveur. Vérifiez votre connexion internet." });
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <section className="rounded-2xl border border-bordure bg-carte p-4 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-titre">Mot de passe de signature</h2>
      <p className="mt-1 text-sm text-texte-doux">
        Sert à signer ou à révoquer une signature. Ne change pas votre mot de passe de connexion.
      </p>

      <form onSubmit={changer} noValidate className="mt-4">
        <div>
          <label htmlFor="ancien-mdp-signature" className="text-sm font-medium text-texte">
            Mot de passe de signature actuel
          </label>
          <input
            id="ancien-mdp-signature"
            type="password"
            autoComplete="current-password"
            value={ancien}
            onChange={(e) => setAncien(e.target.value)}
            disabled={changement}
            className={classeChamp}
          />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nouveau-mdp-signature" className="text-sm font-medium text-texte">
              Nouveau mot de passe
            </label>
            <input
              id="nouveau-mdp-signature"
              type="password"
              autoComplete="new-password"
              value={nouveau}
              onChange={(e) => setNouveau(e.target.value)}
              disabled={changement}
              className={classeChamp}
            />
          </div>
          <div>
            <label htmlFor="confirm-mdp-signature" className="text-sm font-medium text-texte">
              Confirmer
            </label>
            <input
              id="confirm-mdp-signature"
              type="password"
              autoComplete="new-password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              disabled={changement}
              className={classeChamp}
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-texte-doux">
          Au moins 8 caractères, lettres et chiffres uniquement.
        </p>
        {msgChangement && <Message {...msgChangement} />}
        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={changement} className={classeBouton}>
            {changement ? "Modification…" : "Changer le mot de passe de signature"}
          </button>
        </div>
      </form>

      {/* Mot de passe de signature oublié */}
      <div className="mt-6 border-t border-bordure pt-5">
        <h3 className="text-base font-semibold text-titre">Mot de passe de signature oublié ?</h3>
        <p className="mt-1 text-sm text-texte-doux">
          Recevez à l&apos;adresse <strong className="text-texte">{email}</strong> un lien pour
          choisir un nouveau mot de passe de signature.
        </p>
        {msgOubli && <Message {...msgOubli} />}
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={demanderLien}
            disabled={envoi}
            className="rounded-lg border border-bordure px-4 py-2.5 text-sm font-semibold text-titre transition-colors hover:bg-champ disabled:cursor-not-allowed disabled:opacity-70"
          >
            {envoi ? "Envoi…" : "Recevoir le lien par e-mail"}
          </button>
        </div>
      </div>
    </section>
  );
}

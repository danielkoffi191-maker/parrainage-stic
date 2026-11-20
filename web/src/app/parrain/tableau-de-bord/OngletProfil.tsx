"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/clients";
import SectionMdpSignature from "./SectionMdpSignature";
import SectionPseudo from "./SectionPseudo";
import { messageAccesRefuse, motsGenre } from "./genre";

export type ProfilComplet = {
  nom: string;
  prenom: string;
  email: string;
  genre: string | null;
  /** Pseudonyme du parrain (colonne nom_parrain, migration 023). */
  nom_parrain: string | null;
  telephone: string | null;
  chambre: string | null;
};

type Props = {
  profil: ProfilComplet;
  /** Appelé après un enregistrement réussi (pour recharger le profil). */
  onEnregistre: () => void;
};

const MESSAGES_PROFIL: Record<string, string> = {
  telephone_invalide: "Numéro de téléphone invalide (8 à 20 caractères : chiffres, espaces, +, -).",
  chambre_invalide: "Le numéro de chambre ne doit pas dépasser 30 caractères.",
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

function ChampLecture({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-texte-doux">{libelle}</dt>
      <dd className="mt-0.5 font-medium text-texte">{valeur}</dd>
    </div>
  );
}

export default function OngletProfil({ profil, onEnregistre }: Props) {
  // --- Coordonnées ---
  const [telephone, setTelephone] = useState(profil.telephone ?? "");
  const [chambre, setChambre] = useState(profil.chambre ?? "");
  const [enregistrement, setEnregistrement] = useState(false);
  const [msgProfil, setMsgProfil] = useState<{ type: "ok" | "erreur"; texte: string } | null>(null);

  // --- Mot de passe de connexion ---
  const [mdp, setMdp] = useState("");
  const [mdpConfirm, setMdpConfirm] = useState("");
  const [changementMdp, setChangementMdp] = useState(false);
  const [msgMdp, setMsgMdp] = useState<{ type: "ok" | "erreur"; texte: string } | null>(null);

  async function enregistrerProfil(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsgProfil(null);
    setEnregistrement(true);

    try {
      // Fonction SQL sécurisée (migration 017) : jamais de modification directe de la table.
      const { data, error } = await createClient().rpc("modifier_profil_parrain", {
        p_telephone: telephone,
        p_chambre: chambre,
      });

      if (error) {
        setMsgProfil({ type: "erreur", texte: "L'enregistrement a échoué. Réessayez dans un instant." });
        return;
      }
      if (data !== "ok") {
        setMsgProfil({
          type: "erreur",
          texte:
            data === "acces_refuse"
              ? messageAccesRefuse(profil.genre, "modifier ce profil")
              : (MESSAGES_PROFIL[data as string] ?? "L'enregistrement a échoué."),
        });
        return;
      }
      setMsgProfil({ type: "ok", texte: "Vos coordonnées ont été enregistrées." });
      onEnregistre();
    } catch {
      setMsgProfil({ type: "erreur", texte: "Impossible de joindre le serveur. Vérifiez votre connexion internet." });
    } finally {
      setEnregistrement(false);
    }
  }

  async function changerMotDePasse(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsgMdp(null);

    if (mdp.length < 8) {
      setMsgMdp({ type: "erreur", texte: "Le mot de passe doit contenir au moins 8 caractères." });
      return;
    }
    if (mdp !== mdpConfirm) {
      setMsgMdp({ type: "erreur", texte: "Les deux mots de passe ne sont pas identiques." });
      return;
    }

    setChangementMdp(true);
    try {
      const { error } = await createClient().auth.updateUser({ password: mdp });
      if (error) {
        const m = error.message.toLowerCase();
        setMsgMdp({
          type: "erreur",
          texte: m.includes("different")
            ? "Le nouveau mot de passe doit être différent de l'ancien."
            : m.includes("reauthentication") || m.includes("session")
              ? "Pour des raisons de sécurité, déconnectez-vous puis reconnectez-vous avant de changer votre mot de passe."
              : "Le changement de mot de passe a échoué. Réessayez dans un instant.",
        });
        return;
      }
      setMdp("");
      setMdpConfirm("");
      setMsgMdp({ type: "ok", texte: "Votre mot de passe de connexion a été modifié." });
    } catch {
      setMsgMdp({ type: "erreur", texte: "Impossible de joindre le serveur. Vérifiez votre connexion internet." });
    } finally {
      setChangementMdp(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Informations gérées par l'administrateur */}
      <section className="rounded-2xl border border-bordure bg-carte p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-titre">Mes informations</h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ChampLecture libelle="Nom" valeur={profil.nom} />
          <ChampLecture libelle="Prénom" valeur={profil.prenom} />
          <ChampLecture libelle="E-mail" valeur={profil.email} />
          <ChampLecture libelle="Rôle" valeur={motsGenre(profil.genre).Role} />
        </dl>
        <p className="mt-4 text-xs text-texte-doux">
          Pour corriger ces informations, contactez l&apos;administrateur.
        </p>
      </section>

      {/* Pseudo visible par les filleuls (modifiable) */}
      <SectionPseudo
        pseudoActuel={profil.nom_parrain}
        genre={profil.genre}
        onEnregistre={onEnregistre}
      />

      {/* Coordonnées modifiables */}
      <section className="rounded-2xl border border-bordure bg-carte p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-titre">Mes coordonnées</h2>
        <p className="mt-1 text-sm text-texte-doux">
          Visibles par les filleuls pour vous contacter et vous trouver.
        </p>
        <form onSubmit={enregistrerProfil} noValidate className="mt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="telephone" className="text-sm font-medium text-texte">Téléphone</label>
              <input
                id="telephone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="07 00 00 00 00"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                disabled={enregistrement}
                className={classeChamp}
              />
            </div>
            <div>
              <label htmlFor="chambre" className="text-sm font-medium text-texte">Chambre</label>
              <input
                id="chambre"
                type="text"
                placeholder="Ex. B12"
                value={chambre}
                onChange={(e) => setChambre(e.target.value)}
                disabled={enregistrement}
                className={classeChamp}
              />
            </div>
          </div>
          {msgProfil && <Message {...msgProfil} />}
          <div className="mt-5 flex justify-end">
            <button type="submit" disabled={enregistrement} className={classeBouton}>
              {enregistrement ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      </section>

      {/* Mot de passe de connexion */}
      <section className="rounded-2xl border border-bordure bg-carte p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-titre">Mot de passe de connexion</h2>
        <p className="mt-1 text-sm text-texte-doux">
          Ne change pas votre mot de passe de signature.
        </p>
        <form onSubmit={changerMotDePasse} noValidate className="mt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="nouveau-mdp" className="text-sm font-medium text-texte">Nouveau mot de passe</label>
              <input
                id="nouveau-mdp"
                type="password"
                autoComplete="new-password"
                value={mdp}
                onChange={(e) => setMdp(e.target.value)}
                disabled={changementMdp}
                className={classeChamp}
              />
            </div>
            <div>
              <label htmlFor="confirm-mdp" className="text-sm font-medium text-texte">Confirmer</label>
              <input
                id="confirm-mdp"
                type="password"
                autoComplete="new-password"
                value={mdpConfirm}
                onChange={(e) => setMdpConfirm(e.target.value)}
                disabled={changementMdp}
                className={classeChamp}
              />
            </div>
          </div>
          {msgMdp && <Message {...msgMdp} />}
          <div className="mt-5 flex justify-end">
            <button type="submit" disabled={changementMdp} className={classeBouton}>
              {changementMdp ? "Modification…" : "Changer le mot de passe"}
            </button>
          </div>
        </form>
      </section>

      {/* Mot de passe de signature : changement + oubli */}
      <SectionMdpSignature email={profil.email} genre={profil.genre} />
    </div>
  );
}

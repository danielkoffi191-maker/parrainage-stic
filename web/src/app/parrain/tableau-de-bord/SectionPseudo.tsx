"use client";

// Onglet « Mon profil » : choisir ou modifier son pseudo (nom_parrain).
// C'est le seul nom que voient les filleuls (le vrai nom reste masqué).
// Fonction SQL modifier_pseudo_parrain (migration 028) ; l'unicité du pseudo,
// sans tenir compte des majuscules, est garantie par la migration 026.

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/clients";
import { messageAccesRefuse, type Genre } from "./genre";

type Msg = { type: "ok" | "erreur"; texte: string } | null;

const MESSAGES: Record<string, string> = {
  pseudo_invalide: "Le pseudo doit contenir entre 3 et 30 caractères.",
  pseudo_existe: "Ce pseudo est déjà pris, choisissez-en un autre.",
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

type Props = {
  pseudoActuel: string | null;
  genre?: Genre;
  /** Appelé après un enregistrement réussi (pour recharger le profil et la salutation). */
  onEnregistre: () => void;
};

export default function SectionPseudo({ pseudoActuel, genre, onEnregistre }: Props) {
  const [pseudo, setPseudo] = useState(pseudoActuel ?? "");
  const [enCours, setEnCours] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const role = genre === "marraine" ? "Marraine" : "Parrain";
  const apercu = pseudo.trim();

  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);

    const valeur = pseudo.trim();
    if (valeur.length < 3 || valeur.length > 30) {
      setMsg({ type: "erreur", texte: MESSAGES.pseudo_invalide });
      return;
    }

    setEnCours(true);
    try {
      const { data, error } = await createClient().rpc("modifier_pseudo_parrain", {
        p_nom_parrain: valeur,
      });
      if (error) {
        setMsg({ type: "erreur", texte: "L'enregistrement a échoué. Réessayez dans un instant." });
        return;
      }
      if (data !== "ok") {
        setMsg({
          type: "erreur",
          texte:
            data === "acces_refuse"
              ? messageAccesRefuse(genre, "modifier ce pseudo")
              : (MESSAGES[data as string] ?? "L'enregistrement a échoué."),
        });
        return;
      }
      setPseudo(valeur);
      setMsg({ type: "ok", texte: "Votre pseudo a été enregistré." });
      onEnregistre();
    } catch {
      setMsg({ type: "erreur", texte: "Impossible de joindre le serveur. Vérifiez votre connexion internet." });
    } finally {
      setEnCours(false);
    }
  }

  return (
    <section className="rounded-2xl border border-bordure bg-carte p-4 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-titre">Mon pseudo</h2>
      <p className="mt-1 text-sm text-texte-doux">
        C&apos;est le seul nom que voient vos filleuls : votre vrai nom reste masqué.
      </p>

      {!pseudoActuel && (
        <p className="mt-3 rounded-lg bg-accent/15 px-3.5 py-2.5 text-sm text-texte">
          Vous n&apos;avez pas encore de pseudo : vos filleuls voient
          « {role} (pseudonyme non renseigné) ». Choisissez-en un ci-dessous.
        </p>
      )}

      <form onSubmit={enregistrer} noValidate className="mt-4">
        <label htmlFor="pseudo" className="text-sm font-medium text-texte">
          Pseudo
        </label>
        <input
          id="pseudo"
          type="text"
          autoComplete="off"
          maxLength={30}
          value={pseudo}
          onChange={(e) => setPseudo(e.target.value)}
          disabled={enCours}
          className={classeChamp}
        />
        <p className="mt-1.5 text-xs text-texte-doux">
          3 à 30 caractères, unique.
          {apercu && (
            <>
              {" "}
              Vos filleuls verront : <strong className="text-texte">{role} {apercu}</strong>
            </>
          )}
        </p>
        {msg && <Message {...msg} />}
        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={enCours || pseudo.trim() === (pseudoActuel ?? "")}
            className={classeBouton}
          >
            {enCours ? "Enregistrement…" : "Enregistrer le pseudo"}
          </button>
        </div>
      </form>
    </section>
  );
}

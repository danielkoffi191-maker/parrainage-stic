"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/clients";
import { formaterDate, nomComplet, type Parrainage } from "./TableauDeBordParrain";
import { messageAccesRefuse, type Genre } from "./genre";

type Props = {
  parrainage: Parrainage;
  onFermer: () => void;
  /** Appelé après une révocation réussie (pour recharger la liste). */
  onRevoque: () => void;
  /** Genre du compte connecté ("parrain" ou "marraine"), pour accorder les messages. */
  genre?: Genre;
};

/** Messages affichés selon le code renvoyé par la fonction Edge "revoquer-signature". */
const MESSAGES: Record<string, string> = {
  mdp_invalide: "Mot de passe de signature incorrect. Attention : après 3 erreurs, ce parrainage est bloqué jusqu'au déblocage par un administrateur.",
  bloque: "Trop de tentatives incorrectes : ce parrainage est bloqué. Seul un administrateur peut le débloquer.",
  statut_invalide: "Ce parrainage n'est plus signé : il ne peut pas être révoqué.",
  erreur_configuration: "Aucun mot de passe de signature n'est configuré pour votre compte. Contactez l'administrateur.",
};

export default function FenetreRevocation({ parrainage, onFermer, onRevoque, genre }: Props) {
  const [mdpSignature, setMdpSignature] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [dateRevocation, setDateRevocation] = useState<string | null>(null);

  // Fermer avec la touche Échap (sauf pendant l'envoi).
  useEffect(() => {
    function surTouche(e: KeyboardEvent) {
      if (e.key === "Escape" && !enCours) onFermer();
    }
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [enCours, onFermer]);

  async function revoquer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);

    if (!mdpSignature) {
      setErreur("Saisissez votre mot de passe de signature pour confirmer.");
      return;
    }

    setEnCours(true);
    const supabase = createClient();

    try {
      // Jamais de modification directe de la table : on passe par la fonction Edge,
      // qui appelle la fonction SQL revoquer().
      const { data, error } = await supabase.functions.invoke("revoquer-signature", {
        body: { parrainage_id: parrainage.id, mdp_signature: mdpSignature },
      });

      let code: string | undefined = data?.code;

      if (error) {
        // Réponse 4xx / 5xx : le détail est dans le corps de la réponse.
        const reponse = (error as { context?: Response }).context;
        try {
          const corps = await reponse?.json();
          code = corps?.code;
          if (!code) {
            setErreur(
              reponse?.status === 401
                ? "Votre session a expiré. Reconnectez-vous."
                : "Le serveur n'a pas pu traiter la révocation. Réessayez dans un instant."
            );
            return;
          }
        } catch {
          setErreur("Impossible de joindre le serveur. Vérifiez votre connexion internet.");
          return;
        }
      }

      if (code !== "ok") {
        setMdpSignature("");
        setErreur(
          code === "acces_refuse"
            ? messageAccesRefuse(genre, "révoquer ce parrainage")
            : (MESSAGES[code ?? ""] ?? "La révocation a échoué. Réessayez dans un instant."),
        );
        return;
      }

      // Date officielle enregistrée par la base (sinon l'heure actuelle).
      const { data: ligne } = await supabase
        .from("parrainages")
        .select("date_revocation")
        .eq("id", parrainage.id)
        .single();

      setDateRevocation(ligne?.date_revocation ?? new Date().toISOString());
      onRevoque();
    } catch {
      setErreur("Impossible de joindre le serveur. Vérifiez votre connexion internet.");
    } finally {
      setEnCours(false);
    }
  }

  const nom = nomComplet(parrainage);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 sm:items-center"
      onClick={() => !enCours && onFermer()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titre-revocation"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        {dateRevocation ? (
          <>
            <h2 id="titre-revocation" className="text-xl font-bold text-titre">
              Signature révoquée
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-texte">
              Le parrainage de <strong>{nom}</strong> est maintenant <strong>révoqué</strong>.
            </p>
            <p className="mt-3 rounded-lg bg-champ px-3 py-2 text-sm text-texte">
              Révoqué le <strong>{formaterDate(dateRevocation)}</strong>
            </p>
            <button
              type="button"
              onClick={onFermer}
              className="mt-6 w-full rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol"
            >
              Fermer
            </button>
          </>
        ) : (
          <>
            <h2 id="titre-revocation" className="text-xl font-bold text-titre">
              Révoquer cette signature ?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-texte">
              Vous allez révoquer le parrainage de <strong>{nom}</strong>, signé le{" "}
              {formaterDate(parrainage.date_signature)}.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-texte-doux">
              Cette action ne peut pas être annulée. Une nouvelle demande ne sera possible
              qu&apos;après le délai prévu par le règlement.
            </p>

            <form onSubmit={revoquer} noValidate className="mt-5">
              <label htmlFor="mdp-signature" className="text-sm font-medium text-texte">
                Mot de passe de signature
              </label>
              <input
                id="mdp-signature"
                type="password"
                autoComplete="off"
                autoFocus
                value={mdpSignature}
                onChange={(e) => setMdpSignature(e.target.value)}
                disabled={enCours}
                className="mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte outline-none transition focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60 [&::-ms-reveal]:hidden"
              />
              <p className="mt-1.5 text-xs text-texte-doux">
                C&apos;est le mot de passe utilisé pour signer, pas celui de connexion.
              </p>

              {erreur && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur"
                >
                  {erreur}
                </div>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onFermer}
                  disabled={enCours}
                  className="rounded-lg border border-bordure px-4 py-2.5 text-sm font-semibold text-texte transition-colors hover:bg-champ disabled:opacity-60"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={enCours}
                  className="rounded-lg bg-erreur px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {enCours ? "Révocation…" : "Révoquer"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

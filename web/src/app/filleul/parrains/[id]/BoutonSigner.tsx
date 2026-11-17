"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/clients";

const MESSAGES: Record<string, string> = {
  mdp_invalide: "Mot de passe de signature incorrect.",
  bloque: "Trop d'échecs : ce parrainage est verrouillé. Contactez l'administrateur.",
};

const classeChamp =
  "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition " +
  "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

const classeBoutonPrincipal =
  "flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent " +
  "transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent " +
  "focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70";

const classeBoutonSecondaire =
  "flex w-full items-center justify-center rounded-lg border border-bordure px-4 py-3 text-base font-semibold text-texte " +
  "transition-colors hover:bg-champ focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm space-y-5 rounded-2xl border border-bordure bg-carte p-6 shadow-lg"
      >
        {children}
      </div>
    </div>
  );
}

export function BoutonSigner({ parrainId }: { parrainId: string }) {
  const router = useRouter();
  const [etape, setEtape] = useState<"ferme" | "confirmation" | "mdp">("ferme");
  const [mdp, setMdp] = useState("");
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  function fermer() {
    setEtape("ferme");
    setMdp("");
    setAfficherMdp(false);
    setErreur(null);
  }

  async function valider(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!mdp) {
      setErreur("Saisissez le mot de passe de signature.");
      return;
    }

    setChargement(true);
    setErreur(null);
    const supabase = createClient();

    try {
      // ⚠️ Nom de la fonction et des paramètres à confirmer avec Personne 1
      const { data, error } = await supabase.rpc("signer", {
        p_parrain_id: parrainId,
        p_mot_de_passe: mdp,
      });

      if (error || (data && data.code && data.code !== "ok")) {
        const code = data?.code ?? error?.message ?? "";
        setErreur(MESSAGES[code] ?? "Une erreur est survenue. Réessayez dans un instant.");
        return;
      }

      fermer();
      router.refresh();
    } catch {
      setErreur("Impossible de joindre le serveur. Vérifiez votre connexion internet.");
    } finally {
      setChargement(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setEtape("confirmation")}
        className={classeBoutonPrincipal}
      >
        Signer
      </button>

      {etape === "confirmation" && (
        <Modal>
          <p className="text-base text-texte">
            Cher parrain/marraine, voulez-vous confirmer cette signature ?
          </p>
          <div className="space-y-3">
            <button type="button" onClick={() => setEtape("mdp")} className={classeBoutonPrincipal}>
              Oui, confirmer
            </button>
            <button type="button" onClick={fermer} className={classeBoutonSecondaire}>
              Annuler
            </button>
          </div>
        </Modal>
      )}

      {etape === "mdp" && (
        <Modal>
          <form onSubmit={valider} noValidate className="space-y-5">
            {erreur && (
              <div
                role="alert"
                className="rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur"
              >
                {erreur}
              </div>
            )}

            <div>
              <label htmlFor="mdp-signature" className="text-sm font-medium text-texte">
                Mot de passe de signature
              </label>
              <p className="text-xs text-texte-doux">À saisir par le parrain lui-même.</p>
              <div className="relative">
                <input
                  id="mdp-signature"
                  type={afficherMdp ? "text" : "password"}
                  autoComplete="off"
                  value={mdp}
                  onChange={(e) => setMdp(e.target.value)}
                  disabled={chargement}
                  className={`${classeChamp} pr-24`}
                />
                <button
                  type="button"
                  onClick={() => setAfficherMdp((v) => !v)}
                  aria-controls="mdp-signature"
                  aria-pressed={afficherMdp}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-medium text-texte-doux hover:text-titre"
                >
                  {afficherMdp ? "Masquer" : "Afficher"}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <button type="submit" disabled={chargement} className={classeBoutonPrincipal}>
                {chargement && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-sur-accent border-t-transparent"
                  />
                )}
                {chargement ? "Vérification…" : "Valider la signature"}
              </button>
              <button
                type="button"
                onClick={fermer}
                disabled={chargement}
                className={classeBoutonSecondaire}
              >
                Annuler
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
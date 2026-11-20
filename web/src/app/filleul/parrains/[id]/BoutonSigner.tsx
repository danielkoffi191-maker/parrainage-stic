"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/clients";

const MESSAGES: Record<string, string> = {
  mdp_invalide: "Mot de passe de signature incorrect. Après 3 erreurs, ce parrainage est bloqué jusqu'au déblocage par un administrateur.",
  bloque: "Trop d'échecs : ce parrainage est bloqué. Seul un administrateur peut le débloquer.",
  statut_invalide:
    "Ce parrainage ne peut pas être signé : il est déjà signé, ou il a été révoqué il y a moins d'une semaine.",
  acces_refuse: "Votre compte n'est pas autorisé à faire signer ce parrainage.",
  erreur_configuration: "Ce parrain n'a pas encore de mot de passe de signature. Contactez l'administrateur.",
  introuvable: "Aucun parrainage avec ce parrain. Votre compte est-il bien validé ?",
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
      // 1) Le parrainage entre ce filleul et ce parrain (créé « en attente »
      //    à la validation du filleul, migration 024). La RLS ne renvoie que
      //    les parrainages du filleul connecté.
      const { data: parrainage } = await supabase
        .from("parrainages")
        .select("id")
        .eq("parrain_id", parrainId)
        .maybeSingle();

      if (!parrainage) {
        setErreur(MESSAGES.introuvable);
        return;
      }

      // 2) Signature par la fonction Edge notifier-signature (appelle signer()).
      const { data, error } = await supabase.functions.invoke("notifier-signature", {
        body: { parrainage_id: parrainage.id, mdp_signature: mdp },
      });

      let code: string | undefined = data?.code;
      let statut: number | undefined;
      let detail: string | undefined;
      if (error) {
        // Réponse 4xx / 5xx : le code est dans le corps de la réponse.
        const reponse = (error as { context?: Response }).context;
        statut = reponse?.status;
        const corps = await reponse?.json?.().catch(() => null);
        code = corps?.code;
        detail = corps?.message ?? error.message;
      }

      if (code !== "ok") {
        console.error("Signature refusée :", { statut, code, detail });
        setErreur(
          MESSAGES[code ?? ""] ??
            (statut === 401
              ? "Votre session a expiré. Déconnectez-vous puis reconnectez-vous, et réessayez."
              : `La signature a échoué (${statut ?? "réseau"}${code ? ` · ${code}` : ""}). Réessayez dans un instant.`),
        );
        return;
      }

      fermer();
      // Retour au tableau de bord : il affiche la notification « … vous a signé ».
      router.replace(`/filleul/tableau-de-bord?signe=${encodeURIComponent(parrainId)}`);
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
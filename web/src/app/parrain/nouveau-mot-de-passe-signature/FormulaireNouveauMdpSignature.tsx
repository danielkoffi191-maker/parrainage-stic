"use client";

// Page d'arrivée du lien de réinitialisation du mot de passe de SIGNATURE.
// L'URL contient ?id=<parrain_id>&jeton=<jeton>. Le parrain choisit un nouveau
// mot de passe de signature, enregistré par l'Edge Function
// "definir-mot-de-passe-signature" (qui vérifie le jeton et son expiration).

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const CLASSE_CHAMP =
  "mt-1.5 block w-full rounded-lg border border-bordure bg-champ px-3.5 py-2.5 text-base text-texte " +
  "placeholder:text-texte-doux/70 outline-none transition " +
  "focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40 disabled:opacity-60";

export default function FormulaireNouveauMdpSignature() {
  const router = useRouter();
  const [parrainId, setParrainId] = useState<string | null>(null);
  const [jeton, setJeton] = useState<string | null>(null);
  const [mdp, setMdp] = useState("");
  const [mdp2, setMdp2] = useState("");
  const [voir, setVoir] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState(false);
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setParrainId(params.get("id"));
    setJeton(params.get("jeton"));
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);

    if (!parrainId || !jeton) {
      setErreur("Lien invalide ou incomplet. Redemandez une réinitialisation.");
      return;
    }

    const alphaNum = /^[A-Za-z0-9]+$/;
    if (mdp.length < 8 || !alphaNum.test(mdp)) {
      setErreur("Au moins 8 caractères, lettres et chiffres uniquement.");
      return;
    }
    if (mdp !== mdp2) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setChargement(true);
    try {
      const reponse = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/definir-mot-de-passe-signature`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            parrain_id: parrainId,
            jeton,
            mdp_signature: mdp,
          }),
        }
      );

      const data = await reponse.json().catch(() => ({}));
      const code = data?.code as string | undefined;

      const messages: Record<string, string> = {
        jeton_invalide: "Ce lien n'est pas valide. Redemandez une réinitialisation.",
        jeton_expire: "Ce lien a expiré. Redemandez une réinitialisation.",
        donnees_invalides: "Mot de passe invalide.",
        erreur: "Une erreur est survenue. Réessayez plus tard.",
      };

      if (reponse.ok && code === "ok") {
        setSucces(true);
        setTimeout(() => router.replace("/parrain/connexions"), 2500);
        return;
      }
      setErreur(messages[code ?? "erreur"] ?? "Une erreur est survenue.");
    } catch {
      setErreur("Impossible de joindre le serveur. Vérifiez votre connexion internet.");
    } finally {
      setChargement(false);
    }
  }

  if (succes) {
    return (
      <div className="mt-6 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl font-bold text-sur-accent">
          ✓
        </div>
        <p className="text-base font-semibold text-titre">Mot de passe modifié.</p>
        <p className="mt-2 text-sm leading-relaxed text-texte-doux">
          Votre nouveau mot de passe de signature est enregistré. Redirection…
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
      {erreur && (
        <div role="alert" className="rounded-lg border border-erreur/30 bg-erreur-fond px-3.5 py-2.5 text-sm text-erreur">
          {erreur}
        </div>
      )}

      <div>
        <label htmlFor="mdp" className="text-sm font-medium text-texte">
          Nouveau mot de passe de signature
        </label>
        <div className="relative">
          <input
            id="mdp"
            type={voir ? "text" : "password"}
            autoComplete="new-password"
            value={mdp}
            onChange={(e) => setMdp(e.target.value)}
            disabled={chargement}
            className={`${CLASSE_CHAMP} pr-24`}
          />
          <button
            type="button"
            onClick={() => setVoir((v) => !v)}
            aria-pressed={voir}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-medium text-texte-doux hover:text-titre"
          >
            {voir ? "Masquer" : "Afficher"}
          </button>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-texte-doux">
          Au moins 8 caractères, lettres et chiffres uniquement.
        </p>
      </div>

      <div>
        <label htmlFor="mdp2" className="text-sm font-medium text-texte">
          Confirmer le mot de passe
        </label>
        <input
          id="mdp2"
          type={voir ? "text" : "password"}
          autoComplete="new-password"
          value={mdp2}
          onChange={(e) => setMdp2(e.target.value)}
          disabled={chargement}
          className={CLASSE_CHAMP}
        />
      </div>

      <button
        type="submit"
        disabled={chargement}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-base font-semibold text-sur-accent transition-colors hover:bg-accent-survol focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {chargement && (
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-sur-accent border-t-transparent" />
        )}
        {chargement ? "Enregistrement…" : "Enregistrer"}
      </button>

      <p className="text-center text-sm text-texte-doux">
        <Link
          href="/parrain/connexions"
          className="font-medium text-titre underline decoration-accent decoration-2 underline-offset-4 hover:decoration-accent-survol"
        >
          Retour à la connexion
        </Link>
      </p>
    </form>
  );
}

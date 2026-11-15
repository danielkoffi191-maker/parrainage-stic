// Edge Function : inscription-parrain
//
// Auto-inscription d'un parrain / marraine (endpoint public).
// Reçoit les informations personnelles + les deux mots de passe, crée le compte
// Auth (mot de passe de connexion), puis appelle la fonction SQL inscrire_parrain
// qui crée le profil (valide = FALSE) et stocke le mot de passe de signature haché.
//
// Corps attendu :
//   { genre, nom, prenoms, telephone, chambre, email, mdp_connexion, mdp_signature }
// Réponse :
//   { code: "ok" | "email_existe" | "donnees_invalides" | "erreur" }

import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "@supabase/supabase-js";

const enTetesCors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reponse(code: string, status: number) {
  return new Response(JSON.stringify({ code }), {
    status,
    headers: { ...enTetesCors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  // Pré-vol CORS (le navigateur l'envoie avant le POST).
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: enTetesCors });
  }
  if (req.method !== "POST") {
    return reponse("erreur", 405);
  }

  // Lire le corps JSON.
  let corps: Record<string, unknown>;
  try {
    corps = await req.json();
  } catch {
    return reponse("donnees_invalides", 400);
  }

  const genre = String(corps.genre ?? "");
  const nom = String(corps.nom ?? "").trim();
  const prenoms = String(corps.prenoms ?? "").trim();
  const telephone = String(corps.telephone ?? "").trim();
  const chambre = String(corps.chambre ?? "").trim();
  const email = String(corps.email ?? "").trim().toLowerCase();
  const mdpConnexion = String(corps.mdp_connexion ?? "");
  const mdpSignature = String(corps.mdp_signature ?? "");

  const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const alphaNum = /^[A-Za-z0-9]+$/;

  // Revérifier côté serveur (ne jamais faire confiance au navigateur).
  if (
    !["parrain", "marraine"].includes(genre) ||
    !nom ||
    !prenoms ||
    !emailValide.test(email) ||
    mdpConnexion.length < 6 ||
    mdpSignature.length < 8 ||
    !alphaNum.test(mdpSignature) ||
    mdpSignature === mdpConnexion
  ) {
    return reponse("donnees_invalides", 400);
  }

  // Client serveur (clé service_role, fournie automatiquement par Supabase).
  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  // 1. Créer le compte Auth avec le mot de passe de connexion.
  const { data: creation, error: erreurAuth } = await admin.auth.admin.createUser({
    email,
    password: mdpConnexion,
    email_confirm: true,
  });

  if (erreurAuth || !creation?.user) {
    const message = (erreurAuth?.message ?? "").toLowerCase();
    if (
      message.includes("already") ||
      message.includes("exist") ||
      message.includes("registered")
    ) {
      return reponse("email_existe", 409);
    }
    console.error("Erreur createUser:", erreurAuth);
    return reponse("erreur", 500);
  }

  // 2. Créer le profil + stocker le hash du mot de passe de signature.
  const { data: code, error: erreurRpc } = await admin.rpc("inscrire_parrain", {
    p_user_id: creation.user.id,
    p_genre: genre,
    p_nom: nom,
    p_prenom: prenoms,
    p_email: email,
    p_telephone: telephone,
    p_chambre: chambre,
    p_mdp_signature: mdpSignature,
  });

  if (erreurRpc || code !== "ok") {
    // Annuler : supprimer le compte Auth pour ne pas laisser d'orphelin.
    await admin.auth.admin.deleteUser(creation.user.id);
    const resultat = typeof code === "string" ? code : "erreur";
    console.error("Erreur inscrire_parrain:", erreurRpc, code);
    return reponse(resultat, resultat === "email_existe" ? 409 : 400);
  }

  return reponse("ok", 200);
});

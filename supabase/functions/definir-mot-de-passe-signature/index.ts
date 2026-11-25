// Edge Function : definir-mot-de-passe-signature
// Enregistre le nouveau mot de passe de signature à partir du jeton reçu par
// e-mail. Reçoit { parrain_id, jeton, mdp_signature }. Appelle la fonction SQL
// definir_mdp_signature qui vérifie le jeton, son expiration, et enregistre.
// Réponse : { code: "ok" | "jeton_invalide" | "jeton_expire" | "donnees_invalides" }.

import { createClient } from "jsr:@supabase/supabase-js@2";

/** Seul le site officiel (secret SITE_URL) peut appeler cette fonction depuis un navigateur. */
const ORIGINE_AUTORISEE = Deno.env.get("SITE_URL")?.trim().replace(/\/+$/, "") ?? "";

const cors = {
  "Access-Control-Allow-Origin": ORIGINE_AUTORISEE,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
function reponse(code: string, status: number) {
  return new Response(JSON.stringify({ code }), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reponse("erreur", 405);

  let corps: Record<string, unknown>;
  try {
    corps = await req.json();
  } catch {
    return reponse("donnees_invalides", 400);
  }

  const parrainId = String(corps.parrain_id ?? "");
  const jeton = String(corps.jeton ?? "");
  const mdpSignature = String(corps.mdp_signature ?? "");

  const alphaNum = /^[A-Za-z0-9]+$/;
  if (!parrainId || !jeton || mdpSignature.length < 8 || !alphaNum.test(mdpSignature)) {
    return reponse("donnees_invalides", 400);
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  const { data: code, error } = await admin.rpc("definir_mdp_signature", {
    p_parrain_id: parrainId,
    p_jeton: jeton,
    p_mdp_signature: mdpSignature,
  });

  if (error) {
    console.error("Erreur definir_mdp_signature:", error);
    return reponse("erreur", 500);
  }

  const resultat = typeof code === "string" ? code : "erreur";
  const status = resultat === "ok" ? 200 : resultat === "jeton_expire" ? 410 : 400;
  return reponse(resultat, status);
});

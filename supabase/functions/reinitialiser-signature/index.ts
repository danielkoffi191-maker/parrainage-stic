// Edge Function : reinitialiser-signature
// Demande de réinitialisation du mot de passe de signature (endpoint public).
// Reçoit { email, base_url }. Génère un jeton, l'enregistre haché (fonction SQL),
// puis envoie un e-mail (Resend) avec un lien. Renvoie toujours { code: "ok" }.

import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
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
    return reponse("ok", 200);
  }

  const email = String(corps.email ?? "").trim().toLowerCase();
  const baseUrl = String(corps.base_url ?? "").replace(/\/+$/, "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reponse("ok", 200);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  const jeton =
    crypto.randomUUID().replaceAll("-", "") +
    crypto.randomUUID().replaceAll("-", "");
  const expiration = new Date(Date.now() + 3600 * 1000).toISOString();

  const { data, error } = await admin.rpc("demarrer_reinitialisation_signature", {
    p_email: email,
    p_jeton: jeton,
    p_expiration: expiration,
  });
  if (error) return reponse("ok", 200);

  const ligne = Array.isArray(data) ? data[0] : data;
  if (ligne && ligne.parrain_id) {
    const base = baseUrl || "http://localhost:3000";
    const lien =
      base + "/parrain/nouveau-mot-de-passe-signature?id=" +
      ligne.parrain_id + "&jeton=" + jeton;
    const apiKey = Deno.env.get("RESEND_API_KEY");

    if (!apiKey) {
      console.error("RESEND_API_KEY manquante — e-mail non envoyé");
    } else {
      const prenom = String(ligne.prenom ?? "").trim() || "Cher parrain";
      const html =
        "<p>Bonjour " + prenom + ",</p>" +
        "<p>Vous avez demandé à réinitialiser votre mot de passe de signature. " +
        "Ce lien est valable 1 heure :</p>" +
        '<p><a href="' + lien + '">Choisir un nouveau mot de passe de signature</a></p>' +
        "<p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>";

      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Plateforme de Parrainage TS STIC 25-26 INP <notifications@mail.parrainagets-stic.app>",
            to: [email],
            subject: "Réinitialisation du mot de passe de signature",
            html,
          }),
        });

        if (!res.ok) {
          const body = await res.text();
          console.error("Resend HTTP " + res.status + ": " + body.slice(0, 500));
        }
      } catch (e) {
        console.error("Erreur réseau Resend:", e);
      }
    }
  }

  return reponse("ok", 200);
});

// Edge Function : reinitialiser-signature
// Demande de réinitialisation du mot de passe de signature (endpoint public).
// Reçoit { email }. Génère un jeton, l'enregistre haché (fonction SQL),
// puis envoie un e-mail (Resend) avec un lien.
// Renvoie { code: "ok" } (même si l'adresse n'a pas de compte), ou
// { code: "trop_de_demandes" } (429) au-delà de la limite de fréquence.
//
// Sécurité (audit) :
//   - le lien est construit avec le secret SITE_URL, JAMAIS avec une adresse
//     envoyée par le navigateur (sinon un attaquant pourrait faire pointer le
//     lien vers son site et voler le jeton) ;
//   - le prénom est échappé avant d'être inséré dans l'e-mail ;
//   - limite : 3 demandes par heure et par adresse, 10 par heure et par IP
//     (fonction SQL autoriser_appel, migration 031).

import { createClient } from "jsr:@supabase/supabase-js@2";

/** Seul le site officiel (secret SITE_URL) peut appeler cette fonction depuis un navigateur. */
const ORIGINE_AUTORISEE = Deno.env.get("SITE_URL")?.trim().replace(/\/+$/, "") ?? "";

const cors = {
  "Access-Control-Allow-Origin": ORIGINE_AUTORISEE,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

/** Adresse publique du site (secret SITE_URL), sans « / » final. */
function urlSite(): string | null {
  const url = Deno.env.get("SITE_URL")?.trim().replace(/\/+$/, "");
  return url && /^https?:\/\/[^\s"'<>]+$/.test(url) ? url : null;
}

function echapper(texte: string): string {
  return texte.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c] ?? c);
}

/** Adresse IP de l'appelant (en-tête ajouté par Supabase). */
function adresseIp(req: Request): string {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "inconnue";
}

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

  // « base_url » éventuellement envoyé par un ancien site est volontairement ignoré.
  const email = String(corps.email ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reponse("ok", 200);

  const site = urlSite();
  if (!site) {
    console.error("SITE_URL manquante ou invalide — aucun lien envoyé");
    return reponse("erreur", 500);
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  // Limite de fréquence (migration 031), même pour une adresse sans compte.
  const [parEmail, parIp] = await Promise.all([
    admin.rpc("autoriser_appel", { p_cle: "reinit-signature:email:" + email, p_max: 3, p_fenetre: "1 hour" }),
    admin.rpc("autoriser_appel", { p_cle: "reinit-signature:ip:" + adresseIp(req), p_max: 10, p_fenetre: "1 hour" }),
  ]);
  if (parEmail.error || parIp.error) {
    console.error("Erreur autoriser_appel:", parEmail.error ?? parIp.error);
    return reponse("erreur", 500);
  }
  if (parEmail.data !== true || parIp.data !== true) {
    return reponse("trop_de_demandes", 429);
  }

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
    const lien =
      site + "/parrain/nouveau-mot-de-passe-signature?id=" +
      encodeURIComponent(ligne.parrain_id) + "&jeton=" + jeton;
    const apiKey = Deno.env.get("RESEND_API_KEY");

    if (!apiKey) {
      console.error("RESEND_API_KEY manquante — e-mail non envoyé");
    } else {
      const prenom = echapper(String(ligne.prenom ?? "").trim()) || "Cher parrain";
      const html =
        "<p>Bonjour " + prenom + ",</p>" +
        "<p>Vous avez demandé à réinitialiser votre mot de passe de signature. " +
        "Ce lien est valable 1 heure :</p>" +
        '<p><a href="' + echapper(lien) + '">Choisir un nouveau mot de passe de signature</a></p>' +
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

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

/** Logo de l'en-tête des e-mails (secret LOGO_URL, sinon le logo du stockage public). */
const LOGO =
  Deno.env.get("LOGO_URL")?.trim() ||
  "https://sgoefbqqutwdgxrjmzmd.supabase.co/storage/v1/object/public/logos/logo-tic-nuit.png";

/**
 * E-mail « mot de passe de signature oublié » : même gabarit que l'e-mail
 * « mot de passe oublié » (supabase/templates/recovery.html) et que les e-mails
 * de signature. Toutes les valeurs reçues doivent déjà être échappées.
 */
function gabaritEmail({ prenom, email, lien }: { prenom: string; email: string; lien: string }): string {
  return `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Réinitialisation du mot de passe de signature</title>
  </head>
  <body style="margin:0;padding:0;background:#F7F8FB;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F8FB">
      <tr><td align="center" style="padding:24px 12px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
               style="max-width:560px;background:#ffffff;border:1px solid #E2E6EF;border-radius:14px;overflow:hidden">
          <tr><td style="background:#172A40;padding:22px 28px">
            <img src="${LOGO}" width="140" alt="Parrainage TS STIC"
                 style="display:block;width:140px;height:auto;border:0">
          </td></tr>
          <tr><td style="height:4px;background:#F4C01F;font-size:0;line-height:0">&nbsp;</td></tr>
          <tr><td style="padding:28px">
            <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#16235C">Réinitialisation de votre mot de passe de signature</h1>
            <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#1F2937">Bonjour${prenom ? " " + prenom : ""},</p>
            <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#1F2937">Une demande de changement du <strong>mot de passe de signature</strong> a été faite pour votre compte sur la plateforme de parrainage.</p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
                   style="margin:20px 0;background:#F7F8FB;border-radius:10px">
              <tr>
                <td style="padding:8px 16px;font-size:14px;color:#5B6475;width:120px;vertical-align:top">Compte</td>
                <td style="padding:8px 16px;font-size:14px;color:#1F2937;font-weight:bold">${email}</td>
              </tr>
              <tr>
                <td style="padding:8px 16px;font-size:14px;color:#5B6475;width:120px;vertical-align:top">Validité du lien</td>
                <td style="padding:8px 16px;font-size:14px;color:#1F2937;font-weight:bold">1 heure, une seule utilisation</td>
              </tr>
            </table>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
                   style="margin-top:8px;border:2px solid #F4C01F;border-radius:10px">
              <tr><td style="padding:18px 20px">
                <p style="margin:0 0 6px;font-size:16px;font-weight:bold;color:#16235C">Choisir un nouveau mot de passe de signature</p>
                <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#1F2937">Ce mot de passe sert uniquement à signer ou à révoquer un parrainage. Il doit rester différent de votre mot de passe de connexion.</p>
                <a href="${lien}"
                   style="display:inline-block;background:#B42318;color:#ffffff;text-decoration:none;
                          font-size:15px;font-weight:bold;padding:12px 22px;border-radius:8px">
                  Changer mon mot de passe de signature
                </a>
              </td></tr>
            </table>

            <p style="margin:16px 0 0;font-size:14px;line-height:1.5;color:#1F2937">Ce n'était pas vous ? Ignorez cet e-mail : votre mot de passe de signature actuel reste inchangé.</p>
          </td></tr>
          <tr><td style="padding:16px 28px;border-top:1px solid #E2E6EF">
            <p style="margin:0;font-size:12px;line-height:1.5;color:#5B6475">
              Parrainage TS STIC 25-26 INP<br>
              Message automatique, merci de ne pas y répondre.
            </p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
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
      const prenom = echapper(String(ligne.prenom ?? "").trim());
      const html = gabaritEmail({ prenom, email: echapper(email), lien: echapper(lien) });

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

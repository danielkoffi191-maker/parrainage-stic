// Edge Function : refuser-inscription
//
// Un administrateur refuse une inscription en attente (filleul, parrain ou marraine).
//   1. vérifie que l'appelant est un administrateur validé ;
//   2. vérifie que le compte visé est bien une inscription NON validée ;
//   3. envoie l'e-mail « inscription refusée » (même maquette que « inscription reçue ») ;
//   4. supprime le compte (auth.users → profiles en cascade) : la personne peut se
//      réinscrire avec la même adresse si le refus était une erreur.
//
// Corps attendu : { profil_id }
// Réponse : { code: "ok" | "acces_refuse" | "introuvable" | "deja_valide"
//                   | "donnees_invalides" | "erreur", email_envoye?: boolean }

import { createClient } from "jsr:@supabase/supabase-js@2";

/** Seul le site officiel (secret SITE_URL) peut appeler cette fonction depuis un navigateur. */
const ORIGINE_AUTORISEE = Deno.env.get("SITE_URL")?.trim().replace(/\/+$/, "") ?? "";

const enTetesCors = {
  "Access-Control-Allow-Origin": ORIGINE_AUTORISEE,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function reponse(code: string, status: number, extra: Record<string, unknown> = {}) {
  return new Response(JSON.stringify({ code, ...extra }), {
    status,
    headers: { ...enTetesCors, "Content-Type": "application/json" },
  });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: enTetesCors });
  }
  if (req.method !== "POST") {
    return reponse("erreur", 405);
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  // 1. Appelant : jeton de session de l'admin connecté.
  const jeton = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: appelant, error: erreurJeton } = await admin.auth.getUser(jeton);
  if (erreurJeton || !appelant?.user) {
    return reponse("acces_refuse", 401);
  }

  const { data: profilAdmin } = await admin
    .from("profiles")
    .select("role, valide")
    .eq("id", appelant.user.id)
    .maybeSingle();

  if (profilAdmin?.role !== "admin" || profilAdmin?.valide !== true) {
    return reponse("acces_refuse", 403);
  }

  // 2. Compte visé.
  let corps: Record<string, unknown>;
  try {
    corps = await req.json();
  } catch {
    return reponse("donnees_invalides", 400);
  }
  const profilId = String(corps.profil_id ?? "");
  if (!UUID.test(profilId)) {
    return reponse("donnees_invalides", 400);
  }

  const { data: cible } = await admin
    .from("profiles")
    .select("id, role, genre, prenom, nom, email, valide")
    .eq("id", profilId)
    .maybeSingle();

  if (!cible || !["filleul", "parrain"].includes(cible.role)) {
    return reponse("introuvable", 404);
  }
  if (cible.valide) {
    // Un compte déjà validé ne se « refuse » pas : il a peut-être des parrainages.
    return reponse("deja_valide", 409);
  }

  // 3. E-mail (best-effort : un échec d'envoi n'empêche pas le refus).
  const roleAffiche =
    cible.role === "filleul" ? "filleul" : (cible.genre === "marraine" ? "marraine" : "parrain");
  const emailEnvoye = cible.email
    ? await envoyerEmailRefus(cible.email, cible.prenom ?? "", cible.nom ?? "", roleAffiche)
    : false;

  // 4. Suppression du compte (le profil suit grâce à ON DELETE CASCADE).
  const { error: erreurSuppression } = await admin.auth.admin.deleteUser(profilId);
  if (erreurSuppression) {
    console.error("Erreur deleteUser:", erreurSuppression);
    return reponse("erreur", 500, { email_envoye: emailEnvoye });
  }

  return reponse("ok", 200, { email_envoye: emailEnvoye });
});

// Échappe le texte saisi par l'utilisateur avant de l'insérer dans le HTML.
function echapper(texte: string) {
  return texte
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Même maquette que l'e-mail « inscription reçue » (inscription-parrain).
async function envoyerEmailRefus(
  email: string,
  prenom: string,
  nom: string,
  role: string,
): Promise<boolean> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) {
    console.error("RESEND_API_KEY manquante — e-mail de refus non envoyé");
    return false;
  }

  const logo =
    "https://sgoefbqqutwdgxrjmzmd.supabase.co/storage/v1/object/public/logos/logo-tic-nuit.png";

  const html =
    '<!doctype html><html lang="fr"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background-color:#eef1f5;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#eef1f5;"><tr><td align="center" style="padding:24px 12px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:14px;overflow:hidden;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">' +
    '<tr><td style="background-color:#172A40;padding:20px 28px;"><img src="' + logo + '" alt="STIC · Parrainage" width="150" style="display:block;height:auto;border:0;" /></td></tr>' +
    '<tr><td style="padding:30px 28px;">' +
    '<h1 style="margin:0 0 6px;font-size:20px;color:#16235c;">Inscription non retenue</h1>' +
    '<p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#374151;">Bonjour ' + echapper(prenom) + " " + echapper(nom) + ',</p>' +
    '<p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#374151;">Votre demande d\'inscription en tant que <strong>' + role + '</strong> sur la plateforme de parrainage <strong>n\'a pas été validée</strong> par l\'administrateur. Le compte créé avec cette adresse a été supprimé.</p>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;"><tr><td style="background-color:#fdecec;border-left:4px solid #d03b3b;border-radius:6px;padding:14px 16px;"><p style="margin:0;font-size:14px;line-height:1.5;color:#8a1f1f;">S\'il s\'agit d\'une erreur (informations incomplètes ou incorrectes), vous pouvez vous réinscrire avec la même adresse e-mail en vérifiant vos informations, ou contacter l\'administrateur.</p></td></tr></table>' +
    '<p style="margin:0;font-size:14px;line-height:1.6;color:#6b7280;">Merci de l\'intérêt que vous portez au parrainage TS STIC.</p>' +
    "</td></tr>" +
    '<tr><td style="padding:18px 28px;background-color:#f7f8fb;border-top:1px solid #eef0f3;"><p style="margin:0;font-size:12px;line-height:1.5;color:#9ca3af;">Plateforme de Parrainage TS STIC — 25 INP / 26 INP · INP-HB, Yamoussoukro.<br>Cet e-mail vous est envoyé automatiquement, merci de ne pas y répondre.</p></td></tr>' +
    "</table></td></tr></table></body></html>";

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
        subject: "Votre inscription n'a pas été validée",
        html,
      }),
    });
    if (!res.ok) {
      const corps = await res.text();
      console.error("Resend HTTP " + res.status + ": " + corps.slice(0, 500));
      return false;
    }
    return true;
  } catch (e) {
    console.error("Erreur réseau Resend (refus):", e);
    return false;
  }
}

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
//   { code: "ok" | "email_existe" | "telephone_existe" | "trop_de_demandes" | "pseudo_existe" | "nom_existe" | "donnees_invalides" | "erreur" }

import { createClient } from "jsr:@supabase/supabase-js@2";

/** Seul le site officiel (secret SITE_URL) peut appeler cette fonction depuis un navigateur. */
const ORIGINE_AUTORISEE = Deno.env.get("SITE_URL")?.trim().replace(/\/+$/, "") ?? "";

const enTetesCors = {
  "Access-Control-Allow-Origin": ORIGINE_AUTORISEE,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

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
  const nomParrain = String(corps.nom_parrain ?? "").trim();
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
    !nom || nom.length > 80 ||
    !prenoms || prenoms.length > 120 ||
    !nomParrain || nomParrain.length > 30 ||
    telephone.length > 30 || chambre.length > 30 || email.length > 254 ||
    !emailValide.test(email) ||
    mdpConnexion.length < 8 ||
    mdpSignature.length < 8 ||
    !alphaNum.test(mdpSignature) ||
    !/[A-Za-z]/.test(mdpSignature) ||
    !/[0-9]/.test(mdpSignature) ||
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

  // Limite de fréquence (migration 031) : 5 inscriptions par heure et par IP,
  // 3 tentatives par heure et par adresse e-mail (évite comptes et e-mails en masse).
  const [parIp, parEmail] = await Promise.all([
    admin.rpc("autoriser_appel", { p_cle: "inscription-parrain:ip:" + adresseIp(req), p_max: 5, p_fenetre: "1 hour" }),
    admin.rpc("autoriser_appel", { p_cle: "inscription-parrain:email:" + email, p_max: 3, p_fenetre: "1 hour" }),
  ]);
  if (parIp.error || parEmail.error) {
    console.error("Erreur autoriser_appel:", parIp.error ?? parEmail.error);
    return reponse("erreur", 500);
  }
  if (parIp.data !== true || parEmail.data !== true) {
    return reponse("trop_de_demandes", 429);
  }

  // 0. E-mail déjà utilisé, ou numéro d'un compte déjà validé (migration 030).
  const { data: dispo, error: erreurDispo } = await admin.rpc(
    "verifier_disponibilite_inscription",
    { p_email: email, p_telephone: telephone },
  );
  if (erreurDispo) {
    console.error("Erreur verifier_disponibilite_inscription:", erreurDispo);
    return reponse("erreur", 500);
  }
  if (dispo === "email_existe" || dispo === "telephone_existe") {
    return reponse(dispo, 409);
  }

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
    p_nom_parrain: nomParrain,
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
    return reponse(resultat, (resultat === "email_existe" || resultat === "pseudo_existe" || resultat === "nom_existe") ? 409 : 400);
  }

  // 3. Envoyer l'e-mail « inscription reçue » (best-effort : n'empêche pas l'inscription).
  await envoyerEmailInscription(email, prenoms, nom, genre);

  return reponse("ok", 200);
});

// Envoi de l'e-mail de confirmation d'inscription (reprend la maquette « inscription reçue »).
// Best-effort : toute erreur est seulement journalisée, le compte reste créé.
async function envoyerEmailInscription(
  email: string,
  prenoms: string,
  nom: string,
  role: string,
) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) {
    console.error("RESEND_API_KEY manquante — e-mail d'inscription non envoyé");
    return;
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
    '<h1 style="margin:0 0 6px;font-size:20px;color:#16235c;">Inscription bien reçue</h1>' +
    '<p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#374151;">Bonjour ' + echapper(prenoms) + " " + echapper(nom) + ',</p>' +
    '<p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#374151;">Votre demande d\'inscription en tant que <strong>' + echapper(role) + '</strong> a bien été enregistrée. Elle est actuellement <strong>en attente de validation</strong> par l\'administrateur de la plateforme.</p>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;"><tr><td style="background-color:#f9eeda;border-left:4px solid #F4C01F;border-radius:6px;padding:14px 16px;"><p style="margin:0;font-size:14px;line-height:1.5;color:#7a5a00;">Votre compte sera activé après validation par l\'administrateur. Vous pourrez alors vous connecter et accéder à vos filleuls.</p></td></tr></table>' +
    '<p style="margin:0;font-size:14px;line-height:1.6;color:#6b7280;">Aucune action n\'est nécessaire de votre part pour le moment.</p>' +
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
        subject: "Votre inscription a bien été reçue",
        html,
      }),
    });
    if (!res.ok) {
      const corps = await res.text();
      console.error("Resend HTTP " + res.status + ": " + corps.slice(0, 500));
    }
  } catch (e) {
    console.error("Erreur réseau Resend (inscription):", e);
  }
}

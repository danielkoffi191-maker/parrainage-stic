import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

type Notification = {
  id: string;
  parrainage_id: string;
  destinataire_id: string;
  destinataire_email: string;
  destinataire_role: "filleul" | "parrain" | "admin";
  evenement: "signature";
  tentatives: number;
};

type Profile = {
  id: string;
  nom: string;
  prenom: string;
  nom_parrain: string | null;
  email: string;
  chambre: string | null;
  telephone: string | null;
  promotion: string | null;
  genre: "parrain" | "marraine" | null;
  role: "filleul" | "parrain" | "admin";
  valide: boolean;
};

/** Infos du parrainage utiles dans l'e-mail. */
type InfosParrainage = {
  id: string;
  date_signature: string | null;
};

/**
 * Adresse publique du site (ex. https://parrainagets-stic.app).
 * À définir dans les secrets des fonctions : supabase secrets set SITE_URL=...
 * Si elle est absente, l'e-mail est envoyé sans bouton.
 */
function urlSite(): string | null {
  const url = Deno.env.get("SITE_URL")?.trim().replace(/\/+$/, "");
  return url && /^https?:\/\//.test(url) ? url : null;
}

function formaterDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Abidjan",
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] ?? char);
}

function normaliserEmail(email: string): string {
  return email.trim().toLowerCase();
}

function nomComplet(profile: Profile): string {
  return `${profile.prenom} ${profile.nom}`;
}

// ---------------------------------------------------------------------------
// Charte graphique TIC (mêmes couleurs que le site)
// ---------------------------------------------------------------------------
const COULEURS = {
  marine: "#172A40", // fond de l'en-tête (bleu marine du logo)
  titre: "#16235C", // titres
  jaune: "#F4C01F", // accent
  texte: "#1F2937",
  doux: "#5B6475",
  bordure: "#E2E6EF",
  fondClair: "#F7F8FB",
  rouge: "#B42318",
};

const NOM_PLATEFORME = "Parrainage TS STIC 25-26 INP";

type Contenu = {
  /** Titre affiché en haut du message. */
  titre: string;
  /** Paragraphes d'introduction (HTML déjà échappé). */
  paragraphes: string[];
  /** Lignes d'informations « libellé : valeur » (valeurs déjà échappées). */
  infos: [string, string][];
  /** Encadré d'action (bouton), optionnel. */
  action?: { titre: string; texte: string; bouton: string; lien: string };
  /** Phrase affichée si aucun lien n'est disponible. */
  sansLien?: string;
};

/** Gabarit HTML commun à tous les e-mails (compatible Gmail, Outlook, téléphones). */
function gabaritHtml(contenu: Contenu, site: string | null): string {
  // Logo héberge sur Supabase Storage (toujours disponible, independant de l'URL du site).
  const enTete =
    `<img src="https://sgoefbqqutwdgxrjmzmd.supabase.co/storage/v1/object/public/logos/logo-tic-nuit.png" width="140" alt="Parrainage TS STIC"
           style="display:block;width:140px;height:auto;border:0">`;

  const infos = contenu.infos.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"
              style="margin:20px 0;background:${COULEURS.fondClair};border-radius:10px">
         ${contenu.infos.map(([libelle, valeur]) => `
           <tr>
             <td style="padding:8px 16px;font-size:14px;color:${COULEURS.doux};width:120px;vertical-align:top">${libelle}</td>
             <td style="padding:8px 16px;font-size:14px;color:${COULEURS.texte};font-weight:bold">${valeur}</td>
           </tr>`).join("")}
       </table>`
    : "";

  const action = contenu.action
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"
              style="margin-top:8px;border:2px solid ${COULEURS.jaune};border-radius:10px">
         <tr><td style="padding:18px 20px">
           <p style="margin:0 0 6px;font-size:16px;font-weight:bold;color:${COULEURS.titre}">${contenu.action.titre}</p>
           <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:${COULEURS.texte}">${contenu.action.texte}</p>
           <a href="${escapeHtml(contenu.action.lien)}"
              style="display:inline-block;background:${COULEURS.rouge};color:#ffffff;text-decoration:none;
                     font-size:15px;font-weight:bold;padding:12px 22px;border-radius:8px">
             ${contenu.action.bouton}
           </a>
         </td></tr>
       </table>`
    : contenu.sansLien
      ? `<p style="margin:16px 0 0;font-size:14px;line-height:1.5;color:${COULEURS.texte}">${contenu.sansLien}</p>`
      : "";

  return `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${escapeHtml(contenu.titre)}</title>
  </head>
  <body style="margin:0;padding:0;background:${COULEURS.fondClair};font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COULEURS.fondClair}">
      <tr><td align="center" style="padding:24px 12px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
               style="max-width:560px;background:#ffffff;border:1px solid ${COULEURS.bordure};border-radius:14px;overflow:hidden">
          <tr><td style="background:${COULEURS.marine};padding:22px 28px">${enTete}</td></tr>
          <tr><td style="height:4px;background:${COULEURS.jaune};font-size:0;line-height:0">&nbsp;</td></tr>
          <tr><td style="padding:28px">
            <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:${COULEURS.titre}">${escapeHtml(contenu.titre)}</h1>
            ${contenu.paragraphes.map((p) =>
              `<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:${COULEURS.texte}">${p}</p>`).join("")}
            ${infos}
            ${action}
          </td></tr>
          <tr><td style="padding:16px 28px;border-top:1px solid ${COULEURS.bordure}">
            <p style="margin:0;font-size:12px;line-height:1.5;color:${COULEURS.doux}">
              ${NOM_PLATEFORME}<br>
              Message automatique, merci de ne pas y répondre.
            </p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

/** Version texte brut (affichée par les messageries qui n'acceptent pas le HTML). */
function gabaritTexte(contenu: Contenu): string {
  const nettoyer = (h: string) =>
    h.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const lignes = [
    contenu.titre,
    "",
    ...contenu.paragraphes.map(nettoyer),
    "",
    ...contenu.infos.map(([l, v]) => `${l} : ${nettoyer(v)}`),
  ];
  if (contenu.action) {
    lignes.push("", contenu.action.titre, nettoyer(contenu.action.texte),
      `${contenu.action.bouton} : ${contenu.action.lien}`);
  } else if (contenu.sansLien) {
    lignes.push("", nettoyer(contenu.sansLien));
  }
  lignes.push("", "--", NOM_PLATEFORME, "Message automatique, merci de ne pas y répondre.");
  return lignes.join("\n");
}

function creerEmail(
  notification: Notification,
  filleul: Profile,
  parrain: Profile,
  parrainage: InfosParrainage,
) {
  const filleulNom = escapeHtml(nomComplet(filleul));
  const parrainNom = escapeHtml(nomComplet(parrain));
  // Vers le filleul, on affiche le pseudo (nom_parrain) + le genre, JAMAIS le vrai
  // nom (principe du parrain mystère). Sans pseudo (parrain créé avant la
  // migration 026 ou par ajouter_parrain), on écrit « votre parrain / marraine ».
  const genreParrain = parrain.genre === "marraine" ? "Marraine" : "Parrain";
  const pseudoParrain = parrain.nom_parrain?.trim() ?? "";
  const parrainPourFilleul = pseudoParrain
    ? `${genreParrain} ${pseudoParrain}`
    : parrain.genre === "marraine"
      ? "votre marraine"
      : "votre parrain";
  const dateSignature = parrainage.date_signature
    ? escapeHtml(formaterDate(parrainage.date_signature))
    : "";
  const site = urlSite();

  let subject: string;
  let contenu: Contenu;

  if (notification.destinataire_role === "parrain") {
    const lien = site
      ? `${site}/parrain/tableau-de-bord?parrainage=${encodeURIComponent(parrainage.id)}`
      : null;

    subject = `Vous avez signé le parrainage de ${nomComplet(filleul)}`;
    contenu = {
      titre: "Signature enregistrée",
      paragraphes: [
        `Bonjour ${escapeHtml(parrain.prenom)},`,
        `Votre signature pour le parrainage de <strong>${filleulNom}</strong> vient d'être enregistrée.`,
      ],
      infos: [
        ["Filleul", filleulNom],
        ...(filleul.promotion ? [["Promotion", escapeHtml(filleul.promotion)]] as [string, string][] : []),
        ...(filleul.chambre ? [["Chambre", escapeHtml(filleul.chambre)]] as [string, string][] : []),
        ...(filleul.telephone ? [["Téléphone", escapeHtml(filleul.telephone)]] as [string, string][] : []),
        ...(dateSignature ? [["Signé le", dateSignature]] as [string, string][] : []),
      ],
      action: lien
        ? {
          titre: "Ce n'était pas moi",
          texte: "Si vous n'avez pas signé ce parrainage, révoquez-le immédiatement. " +
            "Votre mot de passe de signature vous sera demandé.",
          bouton: "Révoquer cette signature",
          lien,
        }
        : undefined,
      sansLien: lien
        ? undefined
        : "Si vous n'avez pas signé ce parrainage, révoquez-le depuis votre tableau de bord " +
          "ou contactez l'administration de la plateforme.",
    };
  } else if (notification.destinataire_role === "filleul") {
    subject = `Votre parrainage avec ${parrainPourFilleul} est signé`;
    contenu = {
      titre: "Parrainage signé",
      paragraphes: [
        `Bonjour ${escapeHtml(filleul.prenom)},`,
        `La signature de votre parrainage avec <strong>${escapeHtml(parrainPourFilleul)}</strong> a bien été enregistrée.`,
      ],
      infos: [
        [genreParrain, pseudoParrain ? escapeHtml(pseudoParrain) : "Pseudonyme non renseigné"],
        ...(dateSignature ? [["Signé le", dateSignature]] as [string, string][] : []),
      ],
    };
  } else {
    subject = `Nouvelle signature : ${nomComplet(filleul)} / ${nomComplet(parrain)}`;
    contenu = {
      titre: "Nouvelle signature de parrainage",
      paragraphes: ["Bonjour,", "Une nouvelle signature de parrainage a été enregistrée."],
      infos: [
        ["Filleul", filleulNom],
        [parrain.genre === "marraine" ? "Marraine" : "Parrain", parrainNom],
        ...(dateSignature ? [["Signé le", dateSignature]] as [string, string][] : []),
      ],
    };
  }

  return {
    subject,
    html: gabaritHtml(contenu, site),
    text: gabaritTexte(contenu),
  };
}

async function envoyerEmail(
  apiKey: string,
  destinataire: string,
  subject: string,
  html: string,
  text: string,
  notificationId: string,
): Promise<void> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": notificationId,
    },
    body: JSON.stringify({
      from:
        "Plateforme de Parrainage TS STIC 25-26 INP <notifications@mail.parrainagets-stic.app>",
      to: [destinataire],
      subject,
      html,
      text,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Resend HTTP ${response.status}: ${errorText.slice(0, 500)}`,
    );
  }
}

export default {
  fetch: withSupabase(
    { auth: "secret" },
    async (req, ctx) => {
      if (req.method !== "POST") {
        return Response.json(
          { error: "Méthode non autorisée." },
          {
            status: 405,
            headers: { Allow: "POST" },
          },
        );
      }

      const apiKey = Deno.env.get("RESEND_API_KEY");

      if (!apiKey) {
        return Response.json(
          { error: "Configuration Resend manquante." },
          { status: 500 },
        );
      }

      const { data, error } = await ctx.supabaseAdmin.rpc(
        "reclamer_notifications",
        { p_limite: 10 },
      );

      if (error) {
        console.error(
          "Erreur de réservation des notifications:",
          error,
        );

        return Response.json(
          { error: "Impossible de récupérer les notifications." },
          { status: 500 },
        );
      }

      const notifications = (data ?? []) as Notification[];

      let envoyees = 0;
      let echecs = 0;

      for (const notification of notifications) {
        try {
          if (notification.evenement !== "signature") {
            throw new Error("Événement non pris en charge.");
          }

          // Vérification du parrainage.
          const { data: pairing, error: pairingError } =
            await ctx.supabaseAdmin
              .from("parrainages")
              .select("filleul_id, parrain_id, statut, date_signature")
              .eq("id", notification.parrainage_id)
              .maybeSingle();

          if (
            pairingError ||
            !pairing ||
            pairing.statut !== "signe"
          ) {
            throw new Error(
              "Parrainage introuvable ou non signé.",
            );
          }

          // Récupération des deux profils concernés.
          const { data: profiles, error: profilesError } =
            await ctx.supabaseAdmin
              .from("profiles")
              .select(
                "id, nom, prenom, nom_parrain, email, chambre, telephone, promotion, genre, role, valide",
              )
              .in("id", [
                pairing.filleul_id,
                pairing.parrain_id,
              ]);

          if (profilesError || !profiles) {
            throw new Error(
              "Impossible de récupérer les profils.",
            );
          }

          const filleul = profiles.find(
            (profile: Profile) =>
              profile.id === pairing.filleul_id,
          ) as Profile | undefined;

          const parrain = profiles.find(
            (profile: Profile) =>
              profile.id === pairing.parrain_id,
          ) as Profile | undefined;

          if (!filleul || !parrain) {
            throw new Error(
              "Profil du filleul ou du parrain introuvable.",
            );
          }

          // Vérification du rôle et de la validation des participants.
          if (
            filleul.role !== "filleul" ||
            !filleul.valide
          ) {
            throw new Error(
              "Profil du filleul invalide ou non validé.",
            );
          }

          if (
            parrain.role !== "parrain" ||
            !parrain.valide
          ) {
            throw new Error(
              "Profil du parrain invalide ou non validé.",
            );
          }

          // Identification du destinataire attendu.
          let destinataireProfile: Profile | null = null;

          if (notification.destinataire_role === "filleul") {
            if (
              filleul.id !== notification.destinataire_id
            ) {
              throw new Error(
                "Destinataire filleul incohérent.",
              );
            }

            destinataireProfile = filleul;
          } else if (
            notification.destinataire_role === "parrain"
          ) {
            if (
              parrain.id !== notification.destinataire_id
            ) {
              throw new Error(
                "Destinataire parrain incohérent.",
              );
            }

            destinataireProfile = parrain;
          } else if (
            notification.destinataire_role === "admin"
          ) {
            const { data: admin, error: adminError } =
              await ctx.supabaseAdmin
                .from("profiles")
                .select(
                  "id, nom, prenom, email, chambre, role, valide",
                )
                .eq("id", notification.destinataire_id)
                .eq("role", "admin")
                .eq("valide", true)
                .maybeSingle();

            if (adminError || !admin) {
              throw new Error(
                "Administrateur destinataire invalide.",
              );
            }

            destinataireProfile = admin as Profile;
          }

          if (!destinataireProfile) {
            throw new Error(
              "Impossible d'identifier le destinataire.",
            );
          }

          // Vérification de la cohérence des adresses email.
          if (
            !destinataireProfile.email ||
            normaliserEmail(destinataireProfile.email) !==
              normaliserEmail(notification.destinataire_email)
          ) {
            throw new Error(
              "Adresse email du destinataire incohérente.",
            );
          }

          // Construction et envoi de l'email.
          const email = creerEmail(
            notification,
            filleul,
            parrain,
            {
              id: notification.parrainage_id,
              date_signature: pairing.date_signature,
            },
          );

          await envoyerEmail(
            apiKey,
            notification.destinataire_email,
            email.subject,
            email.html,
            email.text,
            notification.id,
          );

          // Confirmation de l'envoi dans la base.
          const { data: updated, error: updateError } =
            await ctx.supabaseAdmin
              .from("notification_outbox")
              .update({
                statut: "envoyee",
                date_envoi: new Date().toISOString(),
                verrouille_jusqua: null,
                derniere_erreur: null,
              })
              .eq("id", notification.id)
              .eq("statut", "en_cours")
              .select("id")
              .maybeSingle();

          if (updateError || !updated) {
            throw new Error(
              "Email envoyé, mais statut non actualisé.",
            );
          }

          envoyees++;
        } catch (err) {
          echecs++;

          const message = err instanceof Error
            ? err.message.slice(0, 1000)
            : "Erreur inconnue.";

          const delaiMinutes = Math.min(
            2 ** Math.max(notification.tentatives - 1, 0),
            360,
          );

          const prochaineTentative = new Date(
            Date.now() + delaiMinutes * 60 * 1000,
          ).toISOString();

          const { error: updateError } =
            await ctx.supabaseAdmin
              .from("notification_outbox")
              .update({
                statut: "echec",
                prochaine_tentative: prochaineTentative,
                verrouille_jusqua: null,
                derniere_erreur: message,
              })
              .eq("id", notification.id)
              .eq("statut", "en_cours");

          if (updateError) {
            console.error(
              "Impossible d'enregistrer l'échec:",
              notification.id,
              updateError,
            );
          }

          console.error(
            "Échec notification:",
            notification.id,
            message,
          );
        }
      }

      return Response.json({
        success: true,
        notifications_traitees: notifications.length,
        envoyees,
        echecs,
      });
    },
  ),
};

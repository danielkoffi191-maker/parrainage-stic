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
  email: string;
  chambre: string | null;
  role: "filleul" | "parrain" | "admin";
  valide: boolean;
};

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

function creerEmail(
  notification: Notification,
  filleul: Profile,
  parrain: Profile,
) {
  const filleulNom = escapeHtml(nomComplet(filleul));
  const parrainNom = escapeHtml(nomComplet(parrain));

  const subject =
    "Confirmation de signature - Parrainage TS STIC 25-26 INP";

  let introduction = "";

  if (notification.destinataire_role === "filleul") {
    introduction = `
      Bonjour ${filleulNom},<br><br>
      Nous vous confirmons que la signature de votre parrainage
      avec <strong>${parrainNom}</strong> a été enregistrée.
    `;
  } else if (notification.destinataire_role === "parrain") {
    introduction = `
      Bonjour ${parrainNom},<br><br>
      Une signature de parrainage vous concernant a été enregistrée
      pour <strong>${filleulNom}</strong>.<br><br>
      Si vous ne reconnaissez pas cette opération, veuillez contacter
      l'administration de la plateforme.
    `;
  } else {
    introduction = `
      Bonjour,<br><br>
      Une nouvelle signature de parrainage a été enregistrée.<br><br>
      <strong>Filleul :</strong> ${filleulNom}<br>
      <strong>Parrain :</strong> ${parrainNom}
    `;
  }

  return {
    subject,
    html: `
      <!DOCTYPE html>
      <html lang="fr">
        <head>
          <meta charset="UTF-8">
        </head>
        <body style="font-family:Arial,sans-serif;color:#222;line-height:1.6">
          <h2>Plateforme de Parrainage TS STIC 25-26 INP</h2>
          <p>${introduction}</p>
          <hr>
          <p style="font-size:12px;color:#777">
            Message automatique. Merci de ne pas répondre directement
            à cet email.
          </p>
        </body>
      </html>
    `,
  };
}

async function envoyerEmail(
  apiKey: string,
  destinataire: string,
  subject: string,
  html: string,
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
              .select("filleul_id, parrain_id, statut")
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
                "id, nom, prenom, email, chambre, role, valide",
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
          );

          await envoyerEmail(
            apiKey,
            notification.destinataire_email,
            email.subject,
            email.html,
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

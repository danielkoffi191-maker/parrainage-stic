
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "npm:@supabase/server@1";

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    // 1. Récupérer l'identifiant du filleul authentifié.
    const filleulId = ctx.userClaims?.id;

    if (!filleulId) {
      return Response.json(
        { error: "Authentification requise." },
        { status: 401 }
      );
    }

    // 2. Accepter uniquement les requêtes POST.
    if (req.method !== "POST") {
      return Response.json(
        { error: "Méthode non autorisée." },
        {
          status: 405,
          headers: { Allow: "POST" }
        }
      );
    }

    // 3. Vérifier le type de contenu.
    const contentType = req.headers.get("content-type") ?? "";

    if (!contentType.toLowerCase().includes("application/json")) {
      return Response.json(
        { error: "Format de requête invalide." },
        { status: 415 }
      );
    }

    // 4. Lire le corps JSON sans lui faire confiance.
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return Response.json(
        { error: "Données JSON invalides." },
        { status: 400 }
      );
    }

    // 5. Vérifier que le corps est un objet JSON.
    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return Response.json(
        { error: "Le corps de la requête doit être un objet JSON." },
        { status: 400 }
      );
    }

    const payload = body as Record<string, unknown>;

    const parrainage_id = payload.parrainage_id;
    const mdp_signature = payload.mdp_signature;

    // 6. Vérifier les données reçues.
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      typeof parrainage_id !== "string" ||
      !uuidRegex.test(parrainage_id) ||
      typeof mdp_signature !== "string" ||
      mdp_signature.length === 0 ||
      mdp_signature.length > 256
    ) {
      return Response.json(
        { error: "Données de signature invalides." },
        { status: 400 }
      );
    }

    // 7. Appeler la fonction SQL sécurisée.
    // L'identifiant du filleul vient du JWT vérifié,
    // jamais des données envoyées par le navigateur.
    const { data, error } = await ctx.supabaseAdmin.rpc("signer", {
      p_parrainage_id: parrainage_id,
      p_mdp_signature: mdp_signature,
      p_adresse_ip: null,
      p_user_id: filleulId
    });

    // 8. Gérer les erreurs SQL sans exposer les détails internes.
    if (error) {
      return Response.json(
        { message: "Impossible de traiter la demande." },
        { status: 500 }
      );
    }

    if (typeof data !== "string") {
      return Response.json(
        { message: "Réponse inattendue du serveur." },
        { status: 500 }
      );
    }

    // 9. Traduire les résultats de la fonction SQL.
    const messages: Record<string, string> = {
      ok: "Signature enregistrée.",
      mdp_invalide: "Code de signature incorrect.",
      bloque: "Cette demande est temporairement ou définitivement bloquée.",
      statut_invalide: "Cette demande ne peut pas être signée actuellement.",
      acces_refuse: "Vous n'êtes pas autorisé à effectuer cette opération.",
      erreur_configuration: "Une erreur de configuration est survenue."
    };

    const statusCodes: Record<string, number> = {
      ok: 200,
      mdp_invalide: 400,
      bloque: 423,
      statut_invalide: 409,
      acces_refuse: 403,
      erreur_configuration: 500
    };

    // 10. Retourner uniquement un résultat connu.
    return Response.json(
      {
        code: data,
        message: messages[data] ?? "Résultat non reconnu."
      },
      {
        status: statusCodes[data] ?? 500
      }
    );
  })
};
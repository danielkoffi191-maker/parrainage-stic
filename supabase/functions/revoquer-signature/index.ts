
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "npm:@supabase/server@1";

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    // 1. Récupérer l'identifiant du parrain authentifié.
    const parrainId = ctx.userClaims?.id;

    if (!parrainId) {
      return Response.json(
        { message: "Authentification requise." },
        { status: 401 }
      );
    }

    // 2. Accepter uniquement les requêtes POST.
    if (req.method !== "POST") {
      return Response.json(
        { message: "Méthode non autorisée." },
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
        { message: "Format de requête invalide." },
        { status: 415 }
      );
    }

    // 4. Lire et vérifier le JSON.
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return Response.json(
        { message: "Données JSON invalides." },
        { status: 400 }
      );
    }

    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return Response.json(
        { message: "Le corps doit être un objet JSON." },
        { status: 400 }
      );
    }

    const payload = body as Record<string, unknown>;
    const parrainageId = payload.parrainage_id;

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      typeof parrainageId !== "string" ||
      !uuidRegex.test(parrainageId)
    ) {
      return Response.json(
        { message: "Identifiant de parrainage invalide." },
        { status: 400 }
      );
    }

    // 5. Appeler la fonction SQL.
    // L'identité vient du JWT vérifié, jamais du corps JSON.
    const { data, error } = await ctx.supabaseAdmin.rpc("revoquer", {
      p_parrainage_id: parrainageId,
      p_user_id: parrainId,
      p_adresse_ip: null
    });

    if (error) {
      return Response.json(
        { message: "Impossible de traiter la révocation." },
        { status: 500 }
      );
    }

    if (typeof data !== "string") {
      return Response.json(
        { message: "Réponse inattendue du serveur." },
        { status: 500 }
      );
    }

    // 6. Traduire les résultats SQL.
    const messages: Record<string, string> = {
      ok: "Signature révoquée.",
      acces_refuse: "Vous n'êtes pas autorisé à effectuer cette opération.",
      statut_invalide: "Ce parrainage ne peut pas être révoqué actuellement."
    };

    const statusCodes: Record<string, number> = {
      ok: 200,
      acces_refuse: 403,
      statut_invalide: 409
    };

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
-- Migration 018 : révocation protégée par le mot de passe de signature
--
-- PROPOSITION (frontend parrain) — à relire et appliquer par le responsable base de données.
--
-- La feuille de route demande que le parrain confirme une révocation avec son
-- mot de passe de signature. La fonction revoquer() de la migration 015 ne le
-- vérifiait pas. Cette version reprend exactement la vérification de signer()
-- (migration 010) :
--   - comparaison avec extensions.crypt() et le hash de secrets_parrains ;
--   - mêmes compteurs que la signature, sur la ligne du parrainage :
--       3 échecs consécutifs -> blocage 24 h, 5 échecs cumulés -> blocage définitif ;
--   - chaque tentative est enregistrée dans journal_signatures.
--
-- ORDRE DE DÉPLOIEMENT : appliquer cette migration PUIS déployer la fonction Edge
-- revoquer-signature mise à jour (elle envoie p_mdp_signature).

-- L'ancienne version (sans mot de passe) est supprimée pour qu'on ne puisse
-- plus révoquer sans le mot de passe.
DROP FUNCTION IF EXISTS public.revoquer(UUID, UUID, INET);

CREATE OR REPLACE FUNCTION public.revoquer(
    p_parrainage_id UUID,
    p_user_id UUID,
    p_mdp_signature TEXT,
    p_adresse_ip INET DEFAULT NULL
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_role TEXT;
    v_valide BOOLEAN;
    v_statut TEXT;
    v_hash TEXT;
    v_echecs_consecutifs INTEGER;
    v_echecs_cumules INTEGER;
    v_bloque_jusqua TIMESTAMPTZ;
    v_bloque_definitivement BOOLEAN;
BEGIN
    IF p_parrainage_id IS NULL OR p_user_id IS NULL THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier que l'utilisateur est un parrain validé.
    SELECT role, valide
    INTO v_role, v_valide
    FROM public.profiles
    WHERE id = p_user_id;

    IF v_role IS DISTINCT FROM 'parrain'
       OR v_valide IS DISTINCT FROM TRUE THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier que le parrainage appartient à ce parrain (et le verrouiller).
    SELECT
        statut,
        COALESCE(echecs_consecutifs, 0),
        COALESCE(echecs_cumules, 0),
        bloque_jusqua,
        COALESCE(bloque_definitivement, FALSE)
    INTO
        v_statut,
        v_echecs_consecutifs,
        v_echecs_cumules,
        v_bloque_jusqua,
        v_bloque_definitivement
    FROM public.parrainages
    WHERE id = p_parrainage_id
      AND parrain_id = p_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN 'acces_refuse';
    END IF;

    -- Seul un parrainage signé peut être révoqué.
    IF v_statut IS DISTINCT FROM 'signe' THEN
        INSERT INTO public.journal_signatures
            (parrainage_id, auteur_id, parrain_id,
             action, adresse_ip, code_retour)
        VALUES
            (p_parrainage_id, p_user_id, p_user_id,
             'tentative_echouee', p_adresse_ip, 'statut_invalide');

        RETURN 'statut_invalide';
    END IF;

    -- Blocage définitif.
    IF v_bloque_definitivement THEN
        INSERT INTO public.journal_signatures
            (parrainage_id, auteur_id, parrain_id,
             action, adresse_ip, code_retour)
        VALUES
            (p_parrainage_id, p_user_id, p_user_id,
             'tentative_echouee', p_adresse_ip, 'bloque');

        RETURN 'bloque';
    END IF;

    -- Blocage temporaire en cours.
    IF v_bloque_jusqua IS NOT NULL
       AND v_bloque_jusqua > NOW() THEN
        INSERT INTO public.journal_signatures
            (parrainage_id, auteur_id, parrain_id,
             action, adresse_ip, code_retour)
        VALUES
            (p_parrainage_id, p_user_id, p_user_id,
             'tentative_echouee', p_adresse_ip, 'bloque');

        RETURN 'bloque';
    END IF;

    -- Blocage temporaire expiré : remettre les échecs consécutifs à zéro.
    IF v_bloque_jusqua IS NOT NULL
       AND v_bloque_jusqua <= NOW() THEN
        v_echecs_consecutifs := 0;

        UPDATE public.parrainages
        SET echecs_consecutifs = 0,
            bloque_jusqua = NULL
        WHERE id = p_parrainage_id;
    END IF;

    -- Récupérer le hash du mot de passe de signature.
    SELECT mdp_signature_hache
    INTO v_hash
    FROM public.secrets_parrains
    WHERE parrain_id = p_user_id;

    IF v_hash IS NULL THEN
        INSERT INTO public.journal_signatures
            (parrainage_id, auteur_id, parrain_id,
             action, adresse_ip, code_retour)
        VALUES
            (p_parrainage_id, p_user_id, p_user_id,
             'tentative_echouee', p_adresse_ip, 'erreur_configuration');

        RETURN 'erreur_configuration';
    END IF;

    -- Vérifier le mot de passe de signature.
    IF p_mdp_signature IS NULL
       OR p_mdp_signature = ''
       OR extensions.crypt(p_mdp_signature, v_hash)
          IS DISTINCT FROM v_hash THEN

        v_echecs_consecutifs := v_echecs_consecutifs + 1;
        v_echecs_cumules := v_echecs_cumules + 1;

        IF v_echecs_cumules >= 5 THEN
            UPDATE public.parrainages
            SET echecs_consecutifs = v_echecs_consecutifs,
                echecs_cumules = v_echecs_cumules,
                bloque_definitivement = TRUE,
                bloque_jusqua = NULL
            WHERE id = p_parrainage_id;
        ELSIF v_echecs_consecutifs >= 3 THEN
            UPDATE public.parrainages
            SET echecs_consecutifs = v_echecs_consecutifs,
                echecs_cumules = v_echecs_cumules,
                bloque_jusqua = NOW() + INTERVAL '24 hours'
            WHERE id = p_parrainage_id;
        ELSE
            UPDATE public.parrainages
            SET echecs_consecutifs = v_echecs_consecutifs,
                echecs_cumules = v_echecs_cumules
            WHERE id = p_parrainage_id;
        END IF;

        INSERT INTO public.journal_signatures
            (parrainage_id, auteur_id, parrain_id,
             action, adresse_ip, code_retour)
        VALUES
            (p_parrainage_id, p_user_id, p_user_id,
             'tentative_echouee', p_adresse_ip,
             CASE
                WHEN v_echecs_cumules >= 5 OR v_echecs_consecutifs >= 3 THEN 'bloque'
                ELSE 'mdp_invalide'
             END);

        IF v_echecs_cumules >= 5 OR v_echecs_consecutifs >= 3 THEN
            RETURN 'bloque';
        END IF;

        RETURN 'mdp_invalide';
    END IF;

    -- Mot de passe correct : enregistrer la révocation.
    UPDATE public.parrainages
    SET statut = 'revoque',
        date_revocation = NOW(),
        echecs_consecutifs = 0,
        bloque_jusqua = NULL
    WHERE id = p_parrainage_id;

    INSERT INTO public.journal_signatures
        (parrainage_id, auteur_id, parrain_id,
         action, adresse_ip, code_retour)
    VALUES
        (p_parrainage_id, p_user_id, p_user_id,
         'revocation', p_adresse_ip, 'ok');

    RETURN 'ok';
END;
$$;

-- Exécution réservée au serveur (fonction Edge revoquer-signature).
REVOKE ALL ON FUNCTION public.revoquer(UUID, UUID, TEXT, INET)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.revoquer(UUID, UUID, TEXT, INET)
TO service_role;

-- Migration 009 : fonction sécurisée de signature

CREATE OR REPLACE FUNCTION public.signer(
    p_parrainage_id UUID,
    p_mdp_signature TEXT,
    p_adresse_ip INET,
    p_user_id UUID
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
    -- Vérifier l'identifiant transmis par l'Edge Function
    IF p_user_id IS NULL THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier le rôle et la validation du profil
    SELECT role, valide
    INTO v_role, v_valide
    FROM public.profiles
    WHERE id = p_user_id;

    IF v_role IS DISTINCT FROM 'parrain'
       OR v_valide IS DISTINCT FROM TRUE THEN
        RETURN 'acces_refuse';
    END IF;

    -- Récupérer le parrainage appartenant au parrain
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

    -- Vérifier le statut du parrainage
    IF v_statut IS DISTINCT FROM 'en_attente' THEN

        INSERT INTO public.journal_signatures (
            parrainage_id,
            auteur_id,
            action,
            adresse_ip,
            code_retour
        )
        VALUES (
            p_parrainage_id,
            p_user_id,
            'tentative_echouee',
            p_adresse_ip,
            'statut_invalide'
        );

        RETURN 'statut_invalide';
    END IF;

    -- Récupérer le mot de passe haché
    SELECT mdp_signature_hache
    INTO v_hash
    FROM public.secrets_parrains
    WHERE parrain_id = p_user_id;

    IF v_hash IS NULL THEN

        INSERT INTO public.journal_signatures (
            parrainage_id,
            auteur_id,
            action,
            adresse_ip,
            code_retour
        )
        VALUES (
            p_parrainage_id,
            p_user_id,
            'tentative_echouee',
            p_adresse_ip,
            'erreur_configuration'
        );

        RETURN 'erreur_configuration';
    END IF;

    -- Vérifier le blocage définitif
    IF v_bloque_definitivement THEN

        INSERT INTO public.journal_signatures (
            parrainage_id,
            auteur_id,
            action,
            adresse_ip,
            code_retour
        )
        VALUES (
            p_parrainage_id,
            p_user_id,
            'tentative_echouee',
            p_adresse_ip,
            'bloque'
        );

        RETURN 'bloque';
    END IF;

    -- Vérifier le blocage temporaire
    IF v_bloque_jusqua IS NOT NULL
       AND v_bloque_jusqua > NOW() THEN

        INSERT INTO public.journal_signatures (
            parrainage_id,
            auteur_id,
            action,
            adresse_ip,
            code_retour
        )
        VALUES (
            p_parrainage_id,
            p_user_id,
            'tentative_echouee',
            p_adresse_ip,
            'bloque'
        );

        RETURN 'bloque';
    END IF;

    -- Réinitialiser les échecs consécutifs après expiration
    IF v_bloque_jusqua IS NOT NULL
       AND v_bloque_jusqua <= NOW() THEN

        v_echecs_consecutifs := 0;

        UPDATE public.parrainages
        SET
            echecs_consecutifs = 0,
            bloque_jusqua = NULL
        WHERE id = p_parrainage_id;
    END IF;

    -- Vérifier le mot de passe de signature
    IF p_mdp_signature IS NULL
       OR p_mdp_signature = ''
       OR extensions.crypt(p_mdp_signature, v_hash)
          IS DISTINCT FROM v_hash THEN

        v_echecs_consecutifs := v_echecs_consecutifs + 1;
        v_echecs_cumules := v_echecs_cumules + 1;

        -- 5 échecs cumulés : blocage définitif
        IF v_echecs_cumules >= 5 THEN

            UPDATE public.parrainages
            SET
                echecs_consecutifs = v_echecs_consecutifs,
                echecs_cumules = v_echecs_cumules,
                bloque_definitivement = TRUE,
                bloque_jusqua = NULL
            WHERE id = p_parrainage_id;

        -- 3 échecs consécutifs : blocage de 24 heures
        ELSIF v_echecs_consecutifs >= 3 THEN

            UPDATE public.parrainages
            SET
                echecs_consecutifs = v_echecs_consecutifs,
                echecs_cumules = v_echecs_cumules,
                bloque_jusqua = NOW() + INTERVAL '24 hours'
            WHERE id = p_parrainage_id;

        ELSE

            UPDATE public.parrainages
            SET
                echecs_consecutifs = v_echecs_consecutifs,
                echecs_cumules = v_echecs_cumules
            WHERE id = p_parrainage_id;

        END IF;

        -- Journaliser la tentative échouée
        INSERT INTO public.journal_signatures (
            parrainage_id,
            auteur_id,
            action,
            adresse_ip,
            code_retour
        )
        VALUES (
            p_parrainage_id,
            p_user_id,
            'tentative_echouee',
            p_adresse_ip,
            CASE
                WHEN v_echecs_cumules >= 5
                  OR v_echecs_consecutifs >= 3
                THEN 'bloque'
                ELSE 'mdp_invalide'
            END
        );

        IF v_echecs_cumules >= 5
           OR v_echecs_consecutifs >= 3 THEN
            RETURN 'bloque';
        END IF;

        RETURN 'mdp_invalide';
    END IF;

    -- Mot de passe correct : enregistrer la signature
    UPDATE public.parrainages
    SET
        statut = 'signe',
        date_signature = NOW(),
        ip_signature = p_adresse_ip,
        echecs_consecutifs = 0,
        bloque_jusqua = NULL
    WHERE id = p_parrainage_id;

    -- Journaliser la signature réussie
    INSERT INTO public.journal_signatures (
        parrainage_id,
        auteur_id,
        action,
        adresse_ip,
        code_retour
    )
    VALUES (
        p_parrainage_id,
        p_user_id,
        'signature',
        p_adresse_ip,
        'ok'
    );

    RETURN 'ok';
END;
$$;

-- Réserver l'exécution à l'Edge Function
REVOKE ALL ON FUNCTION public.signer(UUID, TEXT, INET, UUID)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.signer(UUID, TEXT, INET, UUID)
TO service_role;
CREATE OR REPLACE FUNCTION public.revoquer(
    p_parrainage_id UUID,
    p_user_id UUID,
    p_adresse_ip INET DEFAULT NULL
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_role TEXT;
    v_valide BOOLEAN;
    v_filleul_id UUID;
    v_parrain_id UUID;
    v_statut TEXT;
BEGIN
    -- Vérifier les paramètres
    IF p_parrainage_id IS NULL OR p_user_id IS NULL THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier que l'utilisateur est un parrain valide
    SELECT role, valide
    INTO v_role, v_valide
    FROM public.profiles
    WHERE id = p_user_id;

    IF v_role IS DISTINCT FROM 'parrain'
       OR v_valide IS DISTINCT FROM TRUE THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier que le parrainage appartient au parrain
    SELECT filleul_id, parrain_id, statut
    INTO v_filleul_id, v_parrain_id, v_statut
    FROM public.parrainages
    WHERE id = p_parrainage_id
      AND parrain_id = p_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier que le parrainage est signé
    IF v_statut IS DISTINCT FROM 'signe' THEN
        RETURN 'statut_invalide';
    END IF;

    -- Enregistrer la révocation
    UPDATE public.parrainages
    SET statut = 'revoque',
        date_revocation = NOW()
    WHERE id = p_parrainage_id;

    -- Enregistrer l'opération dans le journal
    INSERT INTO public.journal_signatures (
        parrainage_id,
        auteur_id,
        parrain_id,
        action,
        adresse_ip,
        code_retour
    )
    VALUES (
        p_parrainage_id,
        p_user_id,
        v_parrain_id,
        'revocation',
        p_adresse_ip,
        'ok'
    );

    RETURN 'ok';
END;
$function$;

-- Réserver l'exécution au service_role et à postgres
REVOKE ALL ON FUNCTION public.revoquer(UUID, UUID, INET)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.revoquer(UUID, UUID, INET)
TO service_role;
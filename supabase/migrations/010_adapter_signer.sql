-- Migration 010 : adaptation de signer ()

-- Ajouter l'identité du parrain au journal.
ALTER TABLE public.journal_signatures
ADD COLUMN parrain_id UUID
REFERENCES public.profiles(id)
ON DELETE SET NULL;

CREATE INDEX idx_journal_parrain
ON public.journal_signatures(parrain_id);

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
    v_parrain_id UUID;
    v_role_filleul TEXT;
    v_valide_filleul BOOLEAN;
    v_role_parrain TEXT;
    v_valide_parrain BOOLEAN;
    v_statut TEXT;
    v_hash TEXT;
    v_echecs_consecutifs INTEGER;
    v_echecs_cumules INTEGER;
    v_bloque_jusqua TIMESTAMPTZ;
    v_bloque_definitivement BOOLEAN;
BEGIN
    IF p_user_id IS NULL OR p_parrainage_id IS NULL THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier le rôle du filleul.
    SELECT role, valide
INTO v_role_filleul, v_valide_filleul
FROM public.profiles
WHERE id = p_user_id;

IF v_role_filleul IS DISTINCT FROM 'filleul'
   OR v_valide_filleul IS DISTINCT FROM TRUE THEN
    RETURN 'acces_refuse';
END IF;

    -- Vérifier que le parrainage appartient au filleul.
    SELECT
        parrain_id,
        statut,
        COALESCE(echecs_consecutifs, 0),
        COALESCE(echecs_cumules, 0),
        bloque_jusqua,
        COALESCE(bloque_definitivement, FALSE)
    INTO
        v_parrain_id,
        v_statut,
        v_echecs_consecutifs,
        v_echecs_cumules,
        v_bloque_jusqua,
        v_bloque_definitivement
    FROM public.parrainages
    WHERE id = p_parrainage_id
      AND filleul_id = p_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier que le parrain est valide.
    SELECT role, valide
    INTO v_role_parrain, v_valide_parrain
    FROM public.profiles
    WHERE id = v_parrain_id;

    IF v_role_parrain IS DISTINCT FROM 'parrain'
       OR v_valide_parrain IS DISTINCT FROM TRUE THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier le statut du parrainage.
    IF v_statut IS DISTINCT FROM 'en_attente' THEN
        INSERT INTO public.journal_signatures
            (parrainage_id, auteur_id, parrain_id,
             action, adresse_ip, code_retour)
        VALUES
            (p_parrainage_id, p_user_id, v_parrain_id,
             'tentative_echouee', p_adresse_ip, 'statut_invalide');

        RETURN 'statut_invalide';
    END IF;

    -- Vérifier le blocage permanent.
    IF v_bloque_definitivement THEN
        INSERT INTO public.journal_signatures
            (parrainage_id, auteur_id, parrain_id,
             action, adresse_ip, code_retour)
        VALUES
            (p_parrainage_id, p_user_id, v_parrain_id,
             'tentative_echouee', p_adresse_ip, 'bloque');

        RETURN 'bloque';
    END IF;

    -- Vérifier le blocage temporaire.
    IF v_bloque_jusqua IS NOT NULL
       AND v_bloque_jusqua > NOW() THEN

        INSERT INTO public.journal_signatures
            (parrainage_id, auteur_id, parrain_id,
             action, adresse_ip, code_retour)
        VALUES
            (p_parrainage_id, p_user_id, v_parrain_id,
             'tentative_echouee', p_adresse_ip, 'bloque');

        RETURN 'bloque';
    END IF;

    -- Réinitialiser les échecs consécutifs après expiration.
    IF v_bloque_jusqua IS NOT NULL
       AND v_bloque_jusqua <= NOW() THEN

        v_echecs_consecutifs := 0;

        UPDATE public.parrainages
        SET echecs_consecutifs = 0,
            bloque_jusqua = NULL
        WHERE id = p_parrainage_id;
    END IF;

    -- Récupérer le hash du parrain.
    SELECT mdp_signature_hache
    INTO v_hash
    FROM public.secrets_parrains
    WHERE parrain_id = v_parrain_id;

    IF v_hash IS NULL THEN
        INSERT INTO public.journal_signatures
            (parrainage_id, auteur_id, parrain_id,
             action, adresse_ip, code_retour)
        VALUES
            (p_parrainage_id, p_user_id, v_parrain_id,
             'tentative_echouee', p_adresse_ip,
             'erreur_configuration');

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
            (p_parrainage_id, p_user_id, v_parrain_id,
             'tentative_echouee', p_adresse_ip,
             CASE
                WHEN v_echecs_cumules >= 5 THEN 'bloque'
                WHEN v_echecs_consecutifs >= 3 THEN 'bloque'
                ELSE 'mdp_invalide'
             END);

        IF v_echecs_cumules >= 5
           OR v_echecs_consecutifs >= 3 THEN
            RETURN 'bloque';
        END IF;

        RETURN 'mdp_invalide';
    END IF;

    -- Mot de passe correct : enregistrer la signature.
    UPDATE public.parrainages
    SET statut = 'signe',
        date_signature = NOW(),
        ip_signature = p_adresse_ip,
        echecs_consecutifs = 0,
        bloque_jusqua = NULL
    WHERE id = p_parrainage_id;

    INSERT INTO public.journal_signatures
        (parrainage_id, auteur_id, parrain_id,
         action, adresse_ip, code_retour)
    VALUES
        (p_parrainage_id, p_user_id, v_parrain_id,
         'signature', p_adresse_ip, 'ok');

    RETURN 'ok';
END;
$$;

-- Exécution réservée au serveur.
REVOKE ALL ON FUNCTION
    public.signer(UUID, TEXT, INET, UUID)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.signer(UUID, TEXT, INET, UUID)
TO service_role;
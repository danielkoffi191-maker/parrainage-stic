-- Migration 029 : blocage inscrit une seule fois dans le journal + déblocage par un admin
--
-- PROPOSITION (KARAMOKO HASSAN, demande de Boris) — à valider par Koffi avant tout déploiement.
--
-- Problème : un parrainage bloqué ajoutait une ligne « tentative_echouee / bloque »
-- dans journal_signatures à CHAQUE nouvel appui sur « Signer » (ou « Révoquer »).
-- Le journal se remplissait de lignes identiques.
--
-- Nouveau fonctionnement (signature ET révocation, mêmes compteurs) :
--   1. Mot de passe faux → « mdp_invalide » inscrit (1er et 2e échec).
--   2. 3e échec consécutif (ou 5e échec cumulé) → « bloque » inscrit UNE SEULE FOIS.
--   3. Ensuite, tant que le parrainage est bloqué : réponse « bloque », mais
--      AUCUNE ligne dans le journal.
--   4. Plus de déblocage automatique au bout de 24 h : seul un administrateur
--      débloque, avec debloquer_parrainage() (inscrit « deblocage » au journal).
--
-- Seules ces parties de signer() (migration 024) et de revoquer() (migration 018)
-- changent ; le reste de ces fonctions est identique.

------------------------------------------------------------------------------
-- 1. Journal : nouvelle action « deblocage »
------------------------------------------------------------------------------
ALTER TABLE public.journal_signatures
    DROP CONSTRAINT IF EXISTS journal_signatures_action_check;
ALTER TABLE public.journal_signatures
    ADD CONSTRAINT journal_signatures_action_check
    CHECK (action IN ('tentative_echouee', 'signature', 'revocation', 'deblocage'));

------------------------------------------------------------------------------
-- 2. Parrainages déjà bloqués 24 h : ils restent bloqués jusqu'au déblocage
--    par un admin ; les blocages de 24 h déjà expirés sont levés.
------------------------------------------------------------------------------
UPDATE public.parrainages
SET bloque_definitivement = TRUE,
    bloque_jusqua = NULL
WHERE bloque_jusqua IS NOT NULL
  AND bloque_jusqua > NOW();

UPDATE public.parrainages
SET bloque_jusqua = NULL,
    echecs_consecutifs = 0
WHERE bloque_jusqua IS NOT NULL
  AND bloque_jusqua <= NOW();

------------------------------------------------------------------------------
-- 3. signer()
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.signer(p_parrainage_id uuid, p_mdp_signature text, p_adresse_ip inet, p_user_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    -- Statut : « en_attente », ou « revoque » depuis au moins une semaine
    -- (README § 8.4 : nouvelle signature possible après une semaine).
    IF v_statut = 'revoque'
       AND EXISTS (
           SELECT 1 FROM public.parrainages
           WHERE id = p_parrainage_id
             AND date_revocation IS NOT NULL
             AND date_revocation <= NOW() - INTERVAL '7 days'
       ) THEN
        NULL;  -- nouvelle signature autorisée
    ELSIF v_statut IS DISTINCT FROM 'en_attente' THEN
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
        -- Déjà bloqué : rien dans le journal (le blocage y a été inscrit une seule fois,
        -- au moment où il s'est produit). Bloqué jusqu'au déblocage par un admin.
        RETURN 'bloque';
    END IF;

    -- Ancien blocage de 24 h (avant la migration 029) : bloqué lui aussi jusqu'au
    -- déblocage par un admin, sans nouvelle ligne dans le journal.
    IF v_bloque_jusqua IS NOT NULL THEN
        RETURN 'bloque';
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
                bloque_definitivement = TRUE,  -- plus de déblocage automatique (migration 029)
                bloque_jusqua = NULL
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
$function$;

REVOKE ALL ON FUNCTION public.signer(UUID, TEXT, INET, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.signer(UUID, TEXT, INET, UUID) TO service_role;

------------------------------------------------------------------------------
-- 4. revoquer()
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.revoquer(p_parrainage_id uuid, p_user_id uuid, p_mdp_signature text, p_adresse_ip inet DEFAULT NULL::inet)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
        -- Déjà bloqué : rien dans le journal (le blocage y a été inscrit une seule fois,
        -- au moment où il s'est produit). Bloqué jusqu'au déblocage par un admin.
        RETURN 'bloque';
    END IF;

    -- Ancien blocage de 24 h (avant la migration 029) : bloqué lui aussi jusqu'au
    -- déblocage par un admin, sans nouvelle ligne dans le journal.
    IF v_bloque_jusqua IS NOT NULL THEN
        RETURN 'bloque';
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
                bloque_definitivement = TRUE,  -- plus de déblocage automatique (migration 029)
                bloque_jusqua = NULL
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
$function$;

REVOKE ALL ON FUNCTION public.revoquer(UUID, UUID, TEXT, INET) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.revoquer(UUID, UUID, TEXT, INET) TO service_role;

------------------------------------------------------------------------------
-- 5. Déblocage d'un parrainage par un administrateur
--    Remet à zéro les échecs consécutifs et lève le blocage. Les échecs
--    cumulés sont gardés : 5 échecs au total rebloquent le parrainage.
--    Codes : ok, acces_refuse, introuvable, non_bloque.
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.debloquer_parrainage(p_parrainage_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_admin_id UUID := (SELECT auth.uid());
    v_admin_ok BOOLEAN;
    v_parrain_id UUID;
    v_bloque BOOLEAN;
BEGIN
    SELECT (role = 'admin' AND valide = TRUE) INTO v_admin_ok
    FROM public.profiles
    WHERE id = v_admin_id;

    IF v_admin_ok IS DISTINCT FROM TRUE THEN
        RETURN 'acces_refuse';
    END IF;

    SELECT parrain_id,
           (COALESCE(bloque_definitivement, FALSE) OR bloque_jusqua IS NOT NULL)
    INTO v_parrain_id, v_bloque
    FROM public.parrainages
    WHERE id = p_parrainage_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN 'introuvable';
    END IF;
    IF NOT v_bloque THEN
        RETURN 'non_bloque';
    END IF;

    UPDATE public.parrainages
    SET bloque_definitivement = FALSE,
        bloque_jusqua = NULL,
        echecs_consecutifs = 0
    WHERE id = p_parrainage_id;

    INSERT INTO public.journal_signatures
        (parrainage_id, auteur_id, parrain_id, action, adresse_ip, code_retour)
    VALUES
        (p_parrainage_id, v_admin_id, v_parrain_id, 'deblocage', NULL, 'ok');

    RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.debloquer_parrainage(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.debloquer_parrainage(UUID) TO authenticated;

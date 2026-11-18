-- Migration 024 : inscription filleul, validation admin et parrainages automatiques
--
-- PROPOSITION (KARAMOKO HASSAN) — à valider par Koffi avant tout déploiement.
--
-- Nouveau fonctionnement décidé par l'équipe :
--   1. Le filleul s'inscrit : son profil est créé NON validé (valide = FALSE).
--   2. L'administrateur valide l'inscription : valider_inscription().
--   3. Dès qu'un filleul est validé, un parrainage « en_attente » est créé avec
--      CHAQUE parrain / marraine validé. Inversement, un nouveau parrain validé
--      reçoit un parrainage « en_attente » avec chaque filleul validé.
--   4. Signature → « signe » ; révocation → « revoque » ; nouvelle signature
--      possible une semaine après la révocation (README § 8.4), avec les mêmes
--      règles de blocage (3 échecs consécutifs → 24 h, 5 cumulés → définitif).
--
-- Raisons :
--   - le site ne doit jamais écrire directement dans les tables : l'inscription
--     filleul faisait un INSERT dans profiles, refusé par la RLS ;
--   - aucune fonction ne créait de parrainage ni n'enregistrait la validation.

------------------------------------------------------------------------------
-- 1. Profil filleul créé à l'inscription (Supabase Auth → profiles)
--    Le site appelle auth.signUp avec options.data = { inscription: 'filleul',
--    nom, prenom, telephone }. Rôle et validation sont imposés ici : un
--    utilisateur ne peut pas se donner un autre rôle par les métadonnées.
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.creer_profil_filleul_inscription()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NEW.raw_user_meta_data ->> 'inscription' IS DISTINCT FROM 'filleul' THEN
        RETURN NEW;  -- comptes parrain / admin : créés par leurs propres fonctions
    END IF;

    INSERT INTO public.profiles (id, nom, prenom, email, telephone, role, promotion, valide)
    VALUES (
        NEW.id,
        UPPER(TRIM(NEW.raw_user_meta_data ->> 'nom')),
        TRIM(NEW.raw_user_meta_data ->> 'prenom'),
        LOWER(NEW.email),
        NULLIF(TRIM(NEW.raw_user_meta_data ->> 'telephone'), ''),
        'filleul',
        '26 INP',
        FALSE
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.creer_profil_filleul_inscription() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS inscription_filleul ON auth.users;
CREATE TRIGGER inscription_filleul
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.creer_profil_filleul_inscription();

------------------------------------------------------------------------------
-- 2. Parrainages « en_attente » créés automatiquement à la validation
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.creer_parrainages_en_attente()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NEW.valide IS DISTINCT FROM TRUE
       OR (TG_OP = 'UPDATE' AND OLD.valide IS TRUE) THEN
        RETURN NEW;
    END IF;

    IF NEW.role = 'filleul' THEN
        INSERT INTO public.parrainages (filleul_id, parrain_id, statut)
        SELECT NEW.id, p.id, 'en_attente'
        FROM public.profiles AS p
        WHERE p.role = 'parrain' AND p.valide = TRUE
        ON CONFLICT (filleul_id, parrain_id) DO NOTHING;
    ELSIF NEW.role = 'parrain' THEN
        INSERT INTO public.parrainages (filleul_id, parrain_id, statut)
        SELECT f.id, NEW.id, 'en_attente'
        FROM public.profiles AS f
        WHERE f.role = 'filleul' AND f.valide = TRUE
        ON CONFLICT (filleul_id, parrain_id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.creer_parrainages_en_attente() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS parrainages_a_la_validation ON public.profiles;
CREATE TRIGGER parrainages_a_la_validation
AFTER INSERT OR UPDATE OF valide ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.creer_parrainages_en_attente();

-- Rattrapage : couples filleul / parrain déjà validés sans parrainage.
INSERT INTO public.parrainages (filleul_id, parrain_id, statut)
SELECT f.id, p.id, 'en_attente'
FROM public.profiles AS f
CROSS JOIN public.profiles AS p
WHERE f.role = 'filleul' AND f.valide = TRUE
  AND p.role = 'parrain' AND p.valide = TRUE
ON CONFLICT (filleul_id, parrain_id) DO NOTHING;

------------------------------------------------------------------------------
-- 3. Validation d'une inscription filleul par un administrateur
--    Codes : ok, acces_refuse, introuvable, deja_valide.
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.valider_inscription(p_filleul_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_admin_ok BOOLEAN;
    v_role TEXT;
    v_valide BOOLEAN;
BEGIN
    SELECT (role = 'admin' AND valide = TRUE) INTO v_admin_ok
    FROM public.profiles
    WHERE id = (SELECT auth.uid());

    IF v_admin_ok IS DISTINCT FROM TRUE THEN
        RETURN 'acces_refuse';
    END IF;

    SELECT role, valide INTO v_role, v_valide
    FROM public.profiles
    WHERE id = p_filleul_id
    FOR UPDATE;

    IF v_role IS DISTINCT FROM 'filleul' THEN
        RETURN 'introuvable';
    END IF;
    IF v_valide THEN
        RETURN 'deja_valide';
    END IF;

    -- Le déclencheur parrainages_a_la_validation crée les parrainages en attente.
    UPDATE public.profiles SET valide = TRUE WHERE id = p_filleul_id;
    RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.valider_inscription(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.valider_inscription(UUID) TO authenticated;

------------------------------------------------------------------------------
-- 4. signer() : nouvelle signature possible une semaine après une révocation
--    Seul le contrôle du statut change (reste identique à la migration 010).
--    Avant une semaine, le code reste « statut_invalide ».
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
$function$;

REVOKE ALL ON FUNCTION public.signer(UUID, TEXT, INET, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.signer(UUID, TEXT, INET, UUID) TO service_role;

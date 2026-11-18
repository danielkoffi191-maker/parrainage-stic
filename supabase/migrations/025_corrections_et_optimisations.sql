-- Migration 025 : corrections et optimisations après relecture des migrations 001 à 024
--
-- PROPOSITION (KARAMOKO HASSAN) — à valider par Koffi avant tout déploiement.
--
-- Corrections :
--   1. parrains_public n'affichait pas que les parrains validés : un parrain
--      inscrit mais refusé / pas encore validé apparaissait dans la liste des
--      filleuls (et sa signature échouait). Filtre p.valide = TRUE ajouté.
--   2. Aucun moyen de valider un parrain inscrit par « Créer un compte »
--      (inscrire_parrain, migration 019, crée valide = FALSE).
--      valider_inscription() accepte maintenant les filleuls ET les parrains ;
--      le déclencheur de la migration 024 crée ensuite les parrainages en attente.
--   3. inscrire_parrain : même règle de mot de passe de signature que les
--      migrations 020 et 021 (8 caractères minimum, lettres et chiffres uniquement).
--
-- Optimisations (recommandations Supabase) :
--   4. Politiques RLS : current_user_role() était appelée pour CHAQUE ligne.
--      Écrite (SELECT public.current_user_role()), elle n'est calculée qu'une
--      fois par requête. Les deux politiques SELECT de profiles et de
--      parrainages (« own » + « admin ») sont fusionnées en une seule.
--   5. Index : suppression de idx_parrainages_filleul (doublon de la contrainte
--      unique (filleul_id, parrain_id), qui commence par la même colonne) ;
--      ajout d'un index sur notification_outbox.destinataire_id (clé étrangère).

------------------------------------------------------------------------------
-- 1. parrains_public : uniquement les parrains / marraines validés
--    Mêmes colonnes, dans le même ordre que la migration 022 (version de
--    Koffi : sans nom ni prénom, avec le pseudonyme nom_parrain), pour que
--    CREATE OR REPLACE VIEW soit accepté.
------------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.parrains_public
WITH (
    security_invoker = false,
    security_barrier = true
)
AS
SELECT
    p.id,
    p.genre,
    p.telephone,
    p.chambre,
    p.valide,
    p.promotion,
    p.nom_parrain
FROM public.profiles AS p
WHERE
    p.role = 'parrain'
    AND p.valide = TRUE
    AND EXISTS (
        SELECT 1
        FROM public.profiles AS utilisateur
        WHERE utilisateur.id = (SELECT auth.uid())
          AND utilisateur.role IN ('filleul', 'admin')
          AND utilisateur.valide = TRUE
    );

-- Lecture seule (voir migration 022).
REVOKE ALL ON public.parrains_public FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.parrains_public TO authenticated;

------------------------------------------------------------------------------
-- 2. valider_inscription : filleuls et parrains
--    Le nom du paramètre (p_filleul_id) est conservé pour ne pas casser le site.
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

    IF v_role IS NULL OR v_role NOT IN ('filleul', 'parrain') THEN
        RETURN 'introuvable';
    END IF;
    IF v_valide THEN
        RETURN 'deja_valide';
    END IF;

    -- Le déclencheur parrainages_a_la_validation (migration 024) crée les
    -- parrainages en attente avec tous les comptes validés de l'autre rôle.
    UPDATE public.profiles SET valide = TRUE WHERE id = p_filleul_id;
    RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.valider_inscription(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.valider_inscription(UUID) TO authenticated;

------------------------------------------------------------------------------
-- 3. inscrire_parrain : règle du mot de passe de signature harmonisée
--    (identique à la migration 019, seul le contrôle du mot de passe change)
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.inscrire_parrain(
    p_user_id UUID,
    p_genre TEXT,
    p_nom TEXT,
    p_prenom TEXT,
    p_email TEXT,
    p_telephone TEXT DEFAULT NULL,
    p_chambre TEXT DEFAULT NULL,
    p_mdp_signature TEXT DEFAULT NULL
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF p_user_id IS NULL
       OR NULLIF(TRIM(p_nom), '') IS NULL
       OR NULLIF(TRIM(p_prenom), '') IS NULL
       OR NULLIF(TRIM(p_email), '') IS NULL
       OR p_genre IS NULL
       OR p_genre NOT IN ('parrain', 'marraine')
       OR p_mdp_signature IS NULL
       OR LENGTH(p_mdp_signature) < 8
       OR p_mdp_signature !~ '^[A-Za-z0-9]+$' THEN
        RETURN 'donnees_invalides';
    END IF;

    INSERT INTO public.profiles (
        id, nom, prenom, email, telephone, chambre,
        role, promotion, genre, valide
    )
    VALUES (
        p_user_id,
        TRIM(p_nom),
        TRIM(p_prenom),
        LOWER(TRIM(p_email)),
        NULLIF(TRIM(p_telephone), ''),
        NULLIF(TRIM(p_chambre), ''),
        'parrain',
        '25 INP',
        p_genre,
        FALSE
    );

    INSERT INTO public.secrets_parrains (parrain_id, mdp_signature_hache)
    VALUES (
        p_user_id,
        extensions.crypt(p_mdp_signature, extensions.gen_salt('bf'))
    );

    RETURN 'ok';
EXCEPTION
    WHEN unique_violation THEN
        RETURN 'email_existe';
END;
$$;

REVOKE ALL ON FUNCTION public.inscrire_parrain(
    UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.inscrire_parrain(
    UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO service_role;

------------------------------------------------------------------------------
-- 4. Politiques RLS : une seule politique SELECT par table,
--    current_user_role() calculée une fois par requête
------------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
CREATE POLICY "profiles_select"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    id = (SELECT auth.uid())
    OR (SELECT public.current_user_role()) = 'admin'
);

DROP POLICY IF EXISTS "parrainages_select_own" ON public.parrainages;
DROP POLICY IF EXISTS "parrainages_select_admin" ON public.parrainages;
DROP POLICY IF EXISTS "parrainages_select" ON public.parrainages;
CREATE POLICY "parrainages_select"
ON public.parrainages
FOR SELECT
TO authenticated
USING (
    filleul_id = (SELECT auth.uid())
    OR parrain_id = (SELECT auth.uid())
    OR (SELECT public.current_user_role()) = 'admin'
);

DROP POLICY IF EXISTS "journal_select_admin" ON public.journal_signatures;
CREATE POLICY "journal_select_admin"
ON public.journal_signatures
FOR SELECT
TO authenticated
USING (
    (SELECT public.current_user_role()) = 'admin'
);

------------------------------------------------------------------------------
-- 5. Index
------------------------------------------------------------------------------
DROP INDEX IF EXISTS public.idx_parrainages_filleul;

CREATE INDEX IF NOT EXISTS idx_notification_outbox_destinataire
ON public.notification_outbox (destinataire_id);

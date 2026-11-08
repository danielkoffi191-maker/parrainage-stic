-- Sécurisation des accès directs aux tables

REVOKE ALL ON public.profiles FROM PUBLIC,anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;

REVOKE ALL ON public.parrainages FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.parrainages TO authenticated;

REVOKE ALL ON public.secrets_parrains FROM PUBLIC, anon, authenticated;

REVOKE ALL ON public.journal_signatures FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.journal_signatures TO authenticated;

-- Fonction sécurisée pour récupérer le rôle de l'utilisateur connecté


CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT role
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND valide = TRUE
    LIMIT 1;
$$;


-- Autorisations d'exécution
REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

-- Étape 1 : lecture du profil personnel

CREATE POLICY "profiles_select_own"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    id = (SELECT auth.uid())
);

-- Étape 2 : lecture des parrainages personnels

CREATE POLICY "parrainages_select_own"
ON public.parrainages
FOR SELECT
TO authenticated
USING (
    filleul_id = (SELECT auth.uid())
    OR
    parrain_id = (SELECT auth.uid())
);

-- Étape 3 : lecture de tous les profils par l'administrateur

CREATE POLICY "profiles_select_admin"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    public.current_user_role() = 'admin'
);

-- Étape 4 : lecture de tous les parrainages par l'administrateur

CREATE POLICY "parrainages_select_admin"
ON public.parrainages
FOR SELECT
TO authenticated
USING (
    public.current_user_role() = 'admin'
);

-- Étape 5 : consultation du journal par l'administrateur

CREATE POLICY "journal_select_admin"
ON public.journal_signatures
FOR SELECT
TO authenticated
USING (
    public.current_user_role() = 'admin'
);

REVOKE ALL ON public.parrains_public FROM PUBLIC, anon;
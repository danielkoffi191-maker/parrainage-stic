-- Autorisations de lecture des profils
REVOKE ALL ON public.profiles FROM anon;
GRANT SELECT ON public.profiles TO authenticated;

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
    LIMIT 1;
$$;

-- Autorisations d'exécution
REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC;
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

GRANT SELECT ON public.journal_signatures TO authenticated;

CREATE POLICY "journal_select_admin"
ON public.journal_signatures
FOR SELECT
TO authenticated
USING (
    public.current_user_role() = 'admin'
);

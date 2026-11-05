-- Migration 005 : vue publique des parrains

CREATE OR REPLACE VIEW public.parrains_public
WITH (security_invoker = false)
AS
SELECT
    p.id,
    p.nom,
    p.prenom,
    p.genre,
    p.telephone,
    p.chambre
FROM public.profiles AS p
WHERE
    p.role = 'parrain'
    AND EXISTS (
        SELECT 1
        FROM public.profiles AS utilisateur
        WHERE utilisateur.id = (SELECT auth.uid())
          AND utilisateur.role IN ('filleul', 'admin')
    );

-- Autoriser les utilisateurs authentifiés à consulter la vue
GRANT SELECT ON public.parrains_public TO authenticated;

-- Interdire l'accès aux visiteurs non connectés
REVOKE ALL ON public.parrains_public FROM PUBLIC, anon;
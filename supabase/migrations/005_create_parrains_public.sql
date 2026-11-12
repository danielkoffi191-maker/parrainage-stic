-- Migration 005 : vue des parrains

CREATE OR REPLACE VIEW public.parrains_public
WITH (
    security_invoker = false,
    security_barrier = true
)
AS
SELECT
    p.id,
    p.nom,
    p.prenom,
    p.genre,
    p.telephone,
    p.chambre,
    p.valide
FROM public.profiles AS p
WHERE
    p.role = 'parrain'
    AND EXISTS (
        SELECT 1
        FROM public.profiles AS utilisateur
        WHERE utilisateur.id = (SELECT auth.uid())
          AND utilisateur.role IN ('filleul', 'admin')
          AND utilisateur.valide = TRUE
    );

GRANT SELECT ON public.parrains_public TO authenticated;

REVOKE ALL ON public.parrains_public
FROM PUBLIC, anon;
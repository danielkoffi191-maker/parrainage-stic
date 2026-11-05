-- Migration 005 : vue publique des parrains

CREATE OR REPLACE VIEW public.parrains_public
WITH (security_invoker = true)
AS
SELECT
    id,
    nom,
    prenom,
    genre
FROM public.profiles
WHERE role = 'parrain';

-- Autoriser les utilisateurs authentifiés à consulter la vue
GRANT SELECT ON public.parrains_public TO authenticated;
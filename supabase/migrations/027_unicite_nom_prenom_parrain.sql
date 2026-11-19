-- Migration 027 : interdit deux parrains avec le meme nom + prenom
--
-- Ajoute une unicite sur (nom, prenom) pour le role 'parrain', insensible a la
-- casse, et fait renvoyer 'nom_existe' par inscrire_parrain quand c'est le cas.
--
-- NOTE : si cette migration echoue avec « could not create unique index ...
-- duplicate key », c'est qu'il existe deja deux parrains avec le meme nom+prenom
-- en base. Il faut en renommer / supprimer un avant de relancer.

------------------------------------------------------------------------------
-- 1. Unicite nom+prenom parmi les parrains (insensible a la casse).
------------------------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS profiles_nom_prenom_parrain_unique
    ON public.profiles (lower(nom), lower(prenom))
    WHERE role = 'parrain';

------------------------------------------------------------------------------
-- 2. inscrire_parrain : distingue desormais 'nom_existe' en plus de 'pseudo_existe'.
--    (meme signature a 9 parametres que la migration 026 : CREATE OR REPLACE)
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.inscrire_parrain(
    p_user_id UUID,
    p_genre TEXT,
    p_nom TEXT,
    p_prenom TEXT,
    p_nom_parrain TEXT,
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
DECLARE
    v_contrainte TEXT;
BEGIN
    IF p_user_id IS NULL
       OR NULLIF(TRIM(p_nom), '') IS NULL
       OR NULLIF(TRIM(p_prenom), '') IS NULL
       OR NULLIF(TRIM(p_nom_parrain), '') IS NULL
       OR NULLIF(TRIM(p_email), '') IS NULL
       OR p_genre IS NULL
       OR p_genre NOT IN ('parrain', 'marraine')
       OR p_mdp_signature IS NULL
       OR LENGTH(p_mdp_signature) < 8
       OR p_mdp_signature !~ '^[A-Za-z0-9]+$' THEN
        RETURN 'donnees_invalides';
    END IF;

    INSERT INTO public.profiles (
        id, nom, prenom, nom_parrain, email, telephone, chambre,
        role, promotion, genre, valide
    )
    VALUES (
        p_user_id,
        TRIM(p_nom),
        TRIM(p_prenom),
        TRIM(p_nom_parrain),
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
        GET STACKED DIAGNOSTICS v_contrainte = CONSTRAINT_NAME;
        IF v_contrainte = 'profiles_nom_parrain_unique' THEN
            RETURN 'pseudo_existe';
        ELSIF v_contrainte = 'profiles_nom_prenom_parrain_unique' THEN
            RETURN 'nom_existe';
        END IF;
        RETURN 'email_existe';
END;
$$;

REVOKE ALL ON FUNCTION public.inscrire_parrain(
    UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.inscrire_parrain(
    UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO service_role;

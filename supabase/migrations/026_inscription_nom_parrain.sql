-- Migration 026 : capture du pseudo (nom_parrain) a l'inscription du parrain
--
-- Contexte : la colonne nom_parrain (migrations 022/023) est le nom affiche aux
-- filleuls via la vue parrains_public (le vrai nom/prenom est masque).
-- Jusqu'ici, rien ne remplissait nom_parrain -> les filleuls verraient un nom vide.
--
-- Cette migration :
--   1. garantit l'unicite du pseudo (index unique partiel, insensible a la casse) ;
--   2. redefinit inscrire_parrain pour qu'elle recoive et stocke nom_parrain
--      (obligatoire), en distinguant « pseudo deja pris » de « email deja pris ».

------------------------------------------------------------------------------
-- 1. Unicite du pseudo
--    - partiel (WHERE nom_parrain IS NOT NULL) : n'affecte pas les lignes sans pseudo ;
--    - lower(...) : insensible a la casse (« Max » = « max »).
------------------------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS profiles_nom_parrain_unique
    ON public.profiles (lower(nom_parrain))
    WHERE nom_parrain IS NOT NULL;

------------------------------------------------------------------------------
-- 2. Redefinition de inscrire_parrain avec le parametre p_nom_parrain.
--    On supprime d'abord l'ancienne signature (8 parametres) de la migration 025.
------------------------------------------------------------------------------
DROP FUNCTION IF EXISTS public.inscrire_parrain(
    UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
);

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
    -- Controle serveur : tous les champs requis + regle du mot de passe de signature.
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
        -- Distingue le pseudo deja pris de l'email deja pris.
        GET STACKED DIAGNOSTICS v_contrainte = CONSTRAINT_NAME;
        IF v_contrainte = 'profiles_nom_parrain_unique' THEN
            RETURN 'pseudo_existe';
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

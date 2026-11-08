-- Migration 008 : fonction sécurisée ajouter_parrain

CREATE OR REPLACE FUNCTION public.ajouter_parrain(
    p_id UUID,
    p_nom TEXT,
    p_prenom TEXT,
    p_email TEXT,
    p_telephone TEXT DEFAULT NULL,
    p_chambre TEXT DEFAULT NULL,
    p_genre TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Vérifier que l'utilisateur connecté est administrateur
    IF public.current_user_role() IS DISTINCT FROM 'admin' THEN
        RAISE EXCEPTION 'acces_refuse';
    END IF;

    -- Vérifier les informations obligatoires
IF p_id IS NULL
   OR NULLIF(TRIM(p_nom), '') IS NULL
   OR NULLIF(TRIM(p_prenom), '') IS NULL
   OR NULLIF(TRIM(p_email), '') IS NULL
   OR p_genre NOT IN ('parrain', 'marraine')
   OR p_genre IS NULL THEN
    RAISE EXCEPTION 'donnees_invalides';
END IF;

    -- Enregistrer le profil du parrain
    INSERT INTO public.profiles (
        id,
        nom,
        prenom,
        email,
        telephone,
        chambre,
        role,
        promotion,
        genre,
        valide
    )
    VALUES (
        p_id,
        TRIM(p_nom),
        TRIM(p_prenom),
        LOWER(TRIM(p_email)),
        NULLIF(TRIM(p_telephone), ''),
        NULLIF(TRIM(p_chambre), ''),
        'parrain',
        '25 INP',
        p_genre,
        TRUE
    );

    RETURN p_id;
END;
$$;

-- Réserver l'exécution à l'administrateur connecté
REVOKE ALL ON FUNCTION public.ajouter_parrain(
    UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.ajouter_parrain(
    UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO authenticated;
-- Migration 016 : inscription autonome d'un parrain / marraine
--
-- Le parrain s'inscrit lui-même (auto-inscription, comme le filleul).
-- Son compte Auth est créé par l'Edge Function "inscription-parrain" ; cette
-- fonction appelle ensuite inscrire_parrain() qui :
--   - crée le profil avec role = 'parrain' et valide = FALSE
--     (en attente de validation par l'administrateur) ;
--   - stocke le mot de passe de signature haché en bcrypt, exactement comme
--     la fonction signer() le vérifie (extensions.crypt).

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
    -- Vérifier les données obligatoires
    IF p_user_id IS NULL
       OR NULLIF(TRIM(p_nom), '') IS NULL
       OR NULLIF(TRIM(p_prenom), '') IS NULL
       OR NULLIF(TRIM(p_email), '') IS NULL
       OR p_genre NOT IN ('parrain', 'marraine')
       OR p_mdp_signature IS NULL
       OR LENGTH(p_mdp_signature) < 8 THEN
        RETURN 'donnees_invalides';
    END IF;

    -- Créer le profil (compte en attente de validation par l'administrateur)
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

    -- Stocker le mot de passe de signature haché
    -- (bcrypt, même méthode que celle vérifiée par signer())
    INSERT INTO public.secrets_parrains (parrain_id, mdp_signature_hache)
    VALUES (
        p_user_id,
        extensions.crypt(p_mdp_signature, extensions.gen_salt('bf'))
    );

    RETURN 'ok';

EXCEPTION
    -- E-mail (ou profil) déjà existant
    WHEN unique_violation THEN
        RETURN 'email_existe';
END;
$$;

-- Exécution réservée au serveur (Edge Function via service_role)
REVOKE ALL ON FUNCTION public.inscrire_parrain(
    UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.inscrire_parrain(
    UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO service_role;

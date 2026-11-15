-- Migration 017 : réinitialisation du mot de passe de signature (par e-mail)

-- Étape 1 : enregistrer un jeton de réinitialisation pour un parrain, par e-mail.
-- Renvoie l'id et le prénom du parrain (pour composer l'e-mail), ou aucune ligne
-- si aucun parrain n'a cette adresse (ne révèle rien à l'appelant).
CREATE OR REPLACE FUNCTION public.demarrer_reinitialisation_signature(
    p_email TEXT,
    p_jeton TEXT,
    p_expiration TIMESTAMPTZ
)
RETURNS TABLE (parrain_id UUID, prenom TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_id UUID;
    v_prenom TEXT;
BEGIN
    SELECT p.id, p.prenom INTO v_id, v_prenom
    FROM public.profiles AS p
    WHERE p.email = LOWER(TRIM(p_email))
      AND p.role = 'parrain';

    IF v_id IS NULL THEN
        RETURN;  -- aucun parrain avec cet e-mail
    END IF;

    UPDATE public.secrets_parrains
    SET jeton_reinitialisation_hache =
            extensions.crypt(p_jeton, extensions.gen_salt('bf')),
        expiration_reinitialisation = p_expiration
    WHERE secrets_parrains.parrain_id = v_id;

    IF NOT FOUND THEN
        INSERT INTO public.secrets_parrains (
            parrain_id, jeton_reinitialisation_hache, expiration_reinitialisation
        )
        VALUES (
            v_id,
            extensions.crypt(p_jeton, extensions.gen_salt('bf')),
            p_expiration
        );
    END IF;

    parrain_id := v_id;
    prenom := v_prenom;
    RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.demarrer_reinitialisation_signature(TEXT, TEXT, TIMESTAMPTZ)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.demarrer_reinitialisation_signature(TEXT, TEXT, TIMESTAMPTZ)
TO service_role;


-- Étape 2 : définir le nouveau mot de passe de signature avec le jeton reçu.
CREATE OR REPLACE FUNCTION public.definir_mdp_signature(
    p_parrain_id UUID,
    p_jeton TEXT,
    p_mdp_signature TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_hash TEXT;
    v_expiration TIMESTAMPTZ;
BEGIN
    IF p_parrain_id IS NULL
       OR p_jeton IS NULL OR p_jeton = ''
       OR p_mdp_signature IS NULL
       OR LENGTH(p_mdp_signature) < 8
       OR p_mdp_signature !~ '^[A-Za-z0-9]+$' THEN
        RETURN 'donnees_invalides';
    END IF;

    SELECT jeton_reinitialisation_hache, expiration_reinitialisation
    INTO v_hash, v_expiration
    FROM public.secrets_parrains
    WHERE parrain_id = p_parrain_id;

    IF v_hash IS NULL
       OR extensions.crypt(p_jeton, v_hash) IS DISTINCT FROM v_hash THEN
        RETURN 'jeton_invalide';
    END IF;

    IF v_expiration IS NULL OR v_expiration < NOW() THEN
        RETURN 'jeton_expire';
    END IF;

    UPDATE public.secrets_parrains
    SET mdp_signature_hache =
            extensions.crypt(p_mdp_signature, extensions.gen_salt('bf')),
        jeton_reinitialisation_hache = NULL,
        expiration_reinitialisation = NULL
    WHERE parrain_id = p_parrain_id;

    RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.definir_mdp_signature(UUID, TEXT, TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.definir_mdp_signature(UUID, TEXT, TEXT)
TO service_role;

-- Migration 017 : modification du profil par le parrain
--
-- PROPOSITION (frontend parrain) — à relire et appliquer par le responsable base de données.
--
-- Les parrains n'ont aucun droit d'écriture sur public.profiles (migration 007).
-- Cette fonction leur permet de modifier UNIQUEMENT leur téléphone et leur chambre.
-- Nom, prénom, e-mail, genre, rôle et validation restent gérés par l'administrateur.
-- L'identité vient de auth.uid() : un parrain ne peut modifier que son propre profil.

CREATE OR REPLACE FUNCTION public.modifier_profil_parrain(
    p_telephone TEXT,
    p_chambre TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID := (SELECT auth.uid());
    v_role TEXT;
    v_valide BOOLEAN;
    v_telephone TEXT := NULLIF(TRIM(p_telephone), '');
    v_chambre TEXT := NULLIF(TRIM(p_chambre), '');
BEGIN
    IF v_user_id IS NULL THEN
        RETURN 'acces_refuse';
    END IF;

    -- Vérifier que l'utilisateur est un parrain validé.
    SELECT role, valide
    INTO v_role, v_valide
    FROM public.profiles
    WHERE id = v_user_id;

    IF v_role IS DISTINCT FROM 'parrain'
       OR v_valide IS DISTINCT FROM TRUE THEN
        RETURN 'acces_refuse';
    END IF;

    -- Téléphone : chiffres, espaces, +, -, ., parenthèses ; 8 à 20 caractères.
    IF v_telephone IS NOT NULL
       AND v_telephone !~ '^[0-9 +().-]{8,20}$' THEN
        RETURN 'telephone_invalide';
    END IF;

    -- Chambre : 30 caractères maximum.
    IF v_chambre IS NOT NULL
       AND LENGTH(v_chambre) > 30 THEN
        RETURN 'chambre_invalide';
    END IF;

    UPDATE public.profiles
    SET telephone = v_telephone,
        chambre = v_chambre
    WHERE id = v_user_id;

    RETURN 'ok';
END;
$$;

-- Appelable par un utilisateur connecté (supabase.rpc) ;
-- les contrôles sont faits dans la fonction.
REVOKE ALL ON FUNCTION public.modifier_profil_parrain(TEXT, TEXT)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.modifier_profil_parrain(TEXT, TEXT)
TO authenticated;

-- Migration 030 : e-mail ou téléphone déjà utilisé à l'inscription
--
-- PROPOSITION (KARAMOKO HASSAN) — à valider par Koffi avant tout déploiement.
--
-- Règle demandée :
--   - une adresse e-mail déjà utilisée par un compte ne peut pas servir à
--     créer un nouveau compte ;
--   - un numéro de téléphone appartenant à un compte DÉJÀ VALIDÉ par un
--     administrateur ne peut pas servir à créer un nouveau compte.
--   La personne est prévenue et doit utiliser un autre e-mail / numéro.
--
-- Contenu :
--   1. normaliser_telephone() : « 07 00 00 00 00 », « +225 0700000000 » et
--      « 00225-07-00-00-00-00 » donnent le même numéro.
--   2. verifier_disponibilite_inscription() : appelée par le site AVANT la
--      création du compte (filleul) et par la fonction Edge inscription-parrain.
--      Renvoie 'ok' | 'email_existe' | 'telephone_existe' | 'donnees_invalides'.
--   3. Déclencheur sur profiles : refuse aussi la création d'un profil avec le
--      numéro d'un compte validé, même si on passe à côté du site.

------------------------------------------------------------------------------
-- 1. Normalisation du numéro
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.normaliser_telephone(p_telephone TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
    SELECT NULLIF(
        CASE
            -- Indicatif de la Côte d'Ivoire (+225 / 00225) devant un numéro à 10 chiffres
            WHEN chiffres ~ '^(00)?225[0-9]{10}$' THEN RIGHT(chiffres, 10)
            ELSE chiffres
        END,
        ''
    )
    FROM (SELECT regexp_replace(COALESCE(p_telephone, ''), '[^0-9]', '', 'g') AS chiffres) AS t;
$$;

GRANT EXECUTE ON FUNCTION public.normaliser_telephone(TEXT) TO anon, authenticated;

-- Recherche rapide des numéros des comptes validés.
CREATE INDEX IF NOT EXISTS profiles_telephone_valide_idx
    ON public.profiles (public.normaliser_telephone(telephone))
    WHERE valide = TRUE AND telephone IS NOT NULL;

------------------------------------------------------------------------------
-- 2. Vérification avant inscription
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.verifier_disponibilite_inscription(
    p_email TEXT,
    p_telephone TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_email TEXT := LOWER(TRIM(COALESCE(p_email, '')));
    v_tel   TEXT := public.normaliser_telephone(p_telephone);
BEGIN
    IF v_email = '' OR LENGTH(v_email) > 320 OR LENGTH(COALESCE(p_telephone, '')) > 30 THEN
        RETURN 'donnees_invalides';
    END IF;

    -- E-mail : n'importe quel compte (validé ou non, profil ou compte de connexion).
    IF EXISTS (SELECT 1 FROM auth.users WHERE LOWER(email) = v_email)
       OR EXISTS (SELECT 1 FROM public.profiles WHERE LOWER(email) = v_email) THEN
        RETURN 'email_existe';
    END IF;

    -- Téléphone : seulement les comptes déjà validés par un administrateur.
    IF v_tel IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.profiles
        WHERE valide = TRUE
          AND telephone IS NOT NULL
          AND public.normaliser_telephone(telephone) = v_tel
    ) THEN
        RETURN 'telephone_existe';
    END IF;

    RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.verifier_disponibilite_inscription(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verifier_disponibilite_inscription(TEXT, TEXT)
    TO anon, authenticated, service_role;

------------------------------------------------------------------------------
-- 3. Garde-fou côté base : pas de nouveau profil avec le numéro d'un compte validé
--    (inscription filleul par le déclencheur de la migration 024, inscrire_parrain,
--    ajouter_parrain). Le message 'telephone_existe' remonte dans l'erreur.
------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.refuser_telephone_deja_utilise()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NEW.telephone IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.profiles
        WHERE valide = TRUE
          AND id <> NEW.id
          AND telephone IS NOT NULL
          AND public.normaliser_telephone(telephone) = public.normaliser_telephone(NEW.telephone)
    ) THEN
        RAISE EXCEPTION 'telephone_existe' USING ERRCODE = 'unique_violation';
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.refuser_telephone_deja_utilise() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS telephone_disponible ON public.profiles;
CREATE TRIGGER telephone_disponible
BEFORE INSERT ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.refuser_telephone_deja_utilise();

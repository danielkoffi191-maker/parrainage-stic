-- Migration 028 : le parrain connecté choisit ou modifie son pseudo (nom_parrain)
--
-- PROPOSITION (KARAMOKO HASSAN) — à valider par Koffi avant tout déploiement.
--
-- Objectif : onglet « Mon profil » du tableau de bord parrain.
-- Raison : depuis les migrations 026/027 (Kebe), le pseudo est demandé à
-- l'inscription (« Créer un compte »), mais :
--   - les parrains inscrits AVANT la migration 026 n'en ont pas ;
--   - ceux créés par l'admin (ajouter_parrain, migration 008) non plus ;
--   - personne ne peut le changer ensuite.
-- Sans pseudo, les filleuls voient « Parrain (pseudonyme non renseigné) ».
--
-- Nouvelle fonction séparée : inscrire_parrain (026/027) et
-- modifier_profil_parrain (017) ne sont PAS modifiées.
--
-- Règles (mêmes que le formulaire d'inscription de Kebe) :
--   - 3 caractères minimum (30 maximum), espaces de début / fin retirés ;
--   - unique, sans tenir compte des majuscules : l'index
--     profiles_nom_parrain_unique (migration 026) le garantit.
-- Codes : ok, acces_refuse, pseudo_invalide, pseudo_existe.

CREATE OR REPLACE FUNCTION public.modifier_pseudo_parrain(p_nom_parrain TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID := (SELECT auth.uid());
    v_role TEXT;
    v_valide BOOLEAN;
    v_pseudo TEXT := NULLIF(TRIM(p_nom_parrain), '');
    v_contrainte TEXT;
BEGIN
    IF v_user_id IS NULL THEN
        RETURN 'acces_refuse';
    END IF;

    SELECT role, valide INTO v_role, v_valide
    FROM public.profiles
    WHERE id = v_user_id;

    IF v_role IS DISTINCT FROM 'parrain' OR v_valide IS DISTINCT FROM TRUE THEN
        RETURN 'acces_refuse';
    END IF;

    IF v_pseudo IS NULL OR LENGTH(v_pseudo) < 3 OR LENGTH(v_pseudo) > 30 THEN
        RETURN 'pseudo_invalide';
    END IF;

    UPDATE public.profiles
    SET nom_parrain = v_pseudo
    WHERE id = v_user_id;

    RETURN 'ok';
EXCEPTION
    WHEN unique_violation THEN
        GET STACKED DIAGNOSTICS v_contrainte = CONSTRAINT_NAME;
        IF v_contrainte = 'profiles_nom_parrain_unique' THEN
            RETURN 'pseudo_existe';
        END IF;
        RAISE;
END;
$$;

REVOKE ALL ON FUNCTION public.modifier_pseudo_parrain(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.modifier_pseudo_parrain(TEXT) TO authenticated;

-- Migration 021 : changement du mot de passe de signature par le parrain connecté
--
-- PROPOSITION (frontend parrain, KARAMOKO HASSAN) — à valider par Koffi avant tout déploiement.
--
-- Objectif : dans l'onglet « Mon profil » du tableau de bord, un parrain connecté
-- peut remplacer son mot de passe de signature en donnant l'ancien.
-- Raison : la migration 020 ne permet qu'une réinitialisation par e-mail (mot de
-- passe oublié) ; il manquait le changement « classique » avec l'ancien mot de passe.
--
-- Sécurité :
--   - l'identité vient de auth.uid() : un parrain ne modifie que son propre secret ;
--   - l'ancien mot de passe est vérifié avec extensions.crypt (bcrypt) ;
--   - protection contre les essais répétés : 3 échecs consécutifs → blocage 24 h
--     (mêmes règles que la signature, mais compteurs propres au changement) ;
--   - nouveau mot de passe : mêmes règles que la migration 020
--     (au moins 8 caractères, lettres et chiffres uniquement).
--
-- Codes renvoyés : ok, acces_refuse, donnees_invalides, identique, mdp_invalide, bloque.

ALTER TABLE public.secrets_parrains
    ADD COLUMN IF NOT EXISTS echecs_changement_consecutifs INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS changement_bloque_jusqua TIMESTAMPTZ;

CREATE OR REPLACE FUNCTION public.changer_mdp_signature(
    p_ancien_mdp TEXT,
    p_nouveau_mdp TEXT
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
    v_hash TEXT;
    v_echecs INTEGER;
    v_bloque TIMESTAMPTZ;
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

    IF p_ancien_mdp IS NULL OR p_ancien_mdp = ''
       OR p_nouveau_mdp IS NULL
       OR LENGTH(p_nouveau_mdp) < 8
       OR p_nouveau_mdp !~ '^[A-Za-z0-9]+$' THEN
        RETURN 'donnees_invalides';
    END IF;

    -- Verrouille la ligne pour éviter deux tentatives simultanées.
    SELECT mdp_signature_hache, echecs_changement_consecutifs, changement_bloque_jusqua
    INTO v_hash, v_echecs, v_bloque
    FROM public.secrets_parrains
    WHERE parrain_id = v_user_id
    FOR UPDATE;

    IF v_hash IS NULL THEN
        -- Aucun mot de passe de signature défini : passer par la réinitialisation.
        RETURN 'acces_refuse';
    END IF;

    IF v_bloque IS NOT NULL AND v_bloque > NOW() THEN
        RETURN 'bloque';
    END IF;

    IF extensions.crypt(p_ancien_mdp, v_hash) IS DISTINCT FROM v_hash THEN
        v_echecs := COALESCE(v_echecs, 0) + 1;
        UPDATE public.secrets_parrains
        SET echecs_changement_consecutifs = CASE WHEN v_echecs >= 3 THEN 0 ELSE v_echecs END,
            changement_bloque_jusqua = CASE WHEN v_echecs >= 3 THEN NOW() + INTERVAL '24 hours'
                                            ELSE changement_bloque_jusqua END
        WHERE parrain_id = v_user_id;
        RETURN CASE WHEN v_echecs >= 3 THEN 'bloque' ELSE 'mdp_invalide' END;
    END IF;

    IF p_nouveau_mdp = p_ancien_mdp THEN
        RETURN 'identique';
    END IF;

    UPDATE public.secrets_parrains
    SET mdp_signature_hache = extensions.crypt(p_nouveau_mdp, extensions.gen_salt('bf')),
        echecs_changement_consecutifs = 0,
        changement_bloque_jusqua = NULL,
        jeton_reinitialisation_hache = NULL,
        expiration_reinitialisation = NULL
    WHERE parrain_id = v_user_id;

    RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.changer_mdp_signature(TEXT, TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.changer_mdp_signature(TEXT, TEXT)
TO authenticated;

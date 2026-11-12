CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Migration 002 : secrets des parrains

CREATE TABLE public.secrets_parrains (

    parrain_id UUID PRIMARY KEY
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    -- Mot de passe de signature sous forme hachée
    mdp_signature_hache TEXT,

    -- Invitation : jeton haché et expiration
    jeton_invitation_hache TEXT,
    expiration_invitation TIMESTAMPTZ,

    -- Réinitialisation : jeton haché et expiration
    jeton_reinitialisation_hache TEXT,
    expiration_reinitialisation TIMESTAMPTZ
);

-- Protection des informations sensibles
REVOKE ALL ON public.secrets_parrains FROM PUBLIC;
REVOKE ALL ON public.secrets_parrains FROM anon, authenticated;

-- Accès réservé au serveur via service_role
GRANT SELECT, INSERT, UPDATE, DELETE ON public.secrets_parrains TO service_role;
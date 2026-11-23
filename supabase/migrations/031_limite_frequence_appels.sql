-- Migration 031 : limite de fréquence des fonctions publiques
--
-- PROPOSITION (KARAMOKO HASSAN) — à valider par Koffi avant tout déploiement.
--
-- Raison (audit de sécurité) : inscription-parrain et reinitialiser-signature
-- sont appelables sans compte. Sans limite, un script peut créer des comptes en
-- masse ou envoyer des e-mails en rafale (et épuiser le quota Resend).
--
-- autoriser_appel(cle, max, fenetre) : enregistre l'appel et renvoie TRUE tant
-- que la clé a été utilisée moins de « max » fois pendant la « fenêtre ».
-- Réservée aux fonctions Edge (service_role) : aucun accès depuis le site.

CREATE TABLE IF NOT EXISTS public.limites_appels (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cle        TEXT        NOT NULL CHECK (LENGTH(cle) <= 400),
    date_appel TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS limites_appels_cle_date_idx
    ON public.limites_appels (cle, date_appel DESC);

-- Personne ne lit ni n'écrit cette table depuis le site.
ALTER TABLE public.limites_appels ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.limites_appels FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.autoriser_appel(
    p_cle TEXT,
    p_max INTEGER,
    p_fenetre INTERVAL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_nombre INTEGER;
BEGIN
    IF p_cle IS NULL OR p_cle = '' OR p_max IS NULL OR p_max < 1 OR p_fenetre IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Un seul calcul à la fois par clé (appels simultanés).
    PERFORM pg_advisory_xact_lock(hashtext(p_cle));

    -- Ménage : les traces de plus d'une journée ne servent plus.
    DELETE FROM public.limites_appels WHERE date_appel < NOW() - INTERVAL '1 day';

    SELECT COUNT(*) INTO v_nombre
    FROM public.limites_appels
    WHERE cle = p_cle AND date_appel > NOW() - p_fenetre;

    IF v_nombre >= p_max THEN
        RETURN FALSE;
    END IF;

    INSERT INTO public.limites_appels (cle) VALUES (LEFT(p_cle, 400));
    RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.autoriser_appel(TEXT, INTEGER, INTERVAL) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.autoriser_appel(TEXT, INTEGER, INTERVAL) TO service_role;

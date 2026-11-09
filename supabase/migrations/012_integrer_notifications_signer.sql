-- Migration 012 : création automatique des notifications

-- 1. Fonction déclenchée lors d'une signature réussie.
CREATE OR REPLACE FUNCTION public.creer_notifications_signature()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

    -- Notification destinée au filleul.
    INSERT INTO public.notification_outbox (
        parrainage_id,
        destinataire_id,
        destinataire_email,
        destinataire_role,
        evenement
    )
    SELECT
        NEW.id,
        p.id,
        p.email,
        'filleul',
        'signature'
    FROM public.profiles AS p
    WHERE p.id = NEW.filleul_id
      AND p.role = 'filleul'
      AND p.valide = TRUE;

    -- Notification destinée au parrain.
    INSERT INTO public.notification_outbox (
        parrainage_id,
        destinataire_id,
        destinataire_email,
        destinataire_role,
        evenement
    )
    SELECT
        NEW.id,
        p.id,
        p.email,
        'parrain',
        'signature'
    FROM public.profiles AS p
    WHERE p.id = NEW.parrain_id
      AND p.role = 'parrain'
      AND p.valide = TRUE;

    -- Notifications destinées aux administrateurs validés.
    INSERT INTO public.notification_outbox (
        parrainage_id,
        destinataire_id,
        destinataire_email,
        destinataire_role,
        evenement
    )
    SELECT
        NEW.id,
        p.id,
        p.email,
        'admin',
        'signature'
    FROM public.profiles AS p
    WHERE p.role = 'admin'
      AND p.valide = TRUE;

    RETURN NEW;
END;
$$;

-- 2. Supprimer l'ancien déclencheur s'il existe.
DROP TRIGGER IF EXISTS trg_notifications_signature
ON public.parrainages;

-- 3. Créer le déclencheur.
CREATE TRIGGER trg_notifications_signature
AFTER UPDATE OF statut
ON public.parrainages
FOR EACH ROW
WHEN (
    OLD.statut IS DISTINCT FROM NEW.statut
    AND NEW.statut = 'signe'
)
EXECUTE FUNCTION public.creer_notifications_signature();

-- 4. Réserver l'exécution directe de la fonction.
REVOKE ALL ON FUNCTION
    public.creer_notifications_signature()
FROM PUBLIC, anon, authenticated;
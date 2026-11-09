CREATE OR REPLACE FUNCTION public.reclamer_notifications(
    p_limite INTEGER DEFAULT 10
)
RETURNS SETOF public.notification_outbox
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Clôturer les traitements interrompus après la cinquième tentative.
    UPDATE public.notification_outbox
    SET
        statut = 'echec',
        verrouille_jusqua = NULL,
        derniere_erreur = COALESCE(
            derniere_erreur,
            'Nombre maximal de tentatives atteint.'
        )
    WHERE statut = 'en_cours'
      AND tentatives >= 5
      AND verrouille_jusqua <= NOW();

    -- Réclamer uniquement les notifications ayant moins de cinq tentatives.
    RETURN QUERY
    WITH candidates AS (
        SELECT n.id
        FROM public.notification_outbox AS n
        WHERE n.tentatives < 5
          AND (
            (
                n.statut IN ('en_attente', 'echec')
                AND n.prochaine_tentative <= NOW()
            )
            OR (
                n.statut = 'en_cours'
                AND n.verrouille_jusqua <= NOW()
            )
          )
        ORDER BY n.prochaine_tentative, n.date_creation
        LIMIT LEAST(GREATEST(COALESCE(p_limite, 10), 1), 50)
        FOR UPDATE SKIP LOCKED
    )
    UPDATE public.notification_outbox AS n
    SET
        statut = 'en_cours',
        tentatives = n.tentatives + 1,
        derniere_tentative = NOW(),
        verrouille_jusqua = NOW() + INTERVAL '10 minutes'
    FROM candidates AS c
    WHERE n.id = c.id
    RETURNING n.*;
END;
$$;

REVOKE ALL ON FUNCTION public.reclamer_notifications(INTEGER)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.reclamer_notifications(INTEGER)
TO service_role;
-- Migration 011 : table des notifications en attente

CREATE TABLE public.notification_outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    parrainage_id UUID NOT NULL
        REFERENCES public.parrainages(id)
        ON DELETE RESTRICT,

    destinataire_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE RESTRICT,

    destinataire_email TEXT NOT NULL,

    destinataire_role TEXT NOT NULL
        CHECK (
            destinataire_role IN ('filleul', 'parrain', 'admin')
        ),

    evenement TEXT NOT NULL
        CHECK (evenement IN ('signature')),

    statut TEXT NOT NULL DEFAULT 'en_attente'
        CHECK (
            statut IN (
                'en_attente',
                'en_cours',
                'envoyee',
                'echec'
            )
        ),

    tentatives INTEGER NOT NULL DEFAULT 0
        CHECK (tentatives >= 0),

    prochaine_tentative TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    verrouille_jusqua TIMESTAMPTZ,

    derniere_tentative TIMESTAMPTZ,

    date_envoi TIMESTAMPTZ,

    derniere_erreur TEXT,

    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index pour retrouver rapidement les notifications à traiter.
CREATE INDEX idx_notification_outbox_a_traiter
ON public.notification_outbox (
    statut,
    prochaine_tentative
);

CREATE INDEX idx_notification_outbox_parrainage
ON public.notification_outbox (parrainage_id);

-- Activer la sécurité au niveau des lignes.
ALTER TABLE public.notification_outbox
ENABLE ROW LEVEL SECURITY;

-- Aucun accès direct aux utilisateurs du navigateur.
REVOKE ALL ON TABLE public.notification_outbox
FROM PUBLIC, anon, authenticated;

-- Accès réservé au serveur.
GRANT SELECT, INSERT, UPDATE
ON TABLE public.notification_outbox
TO service_role;
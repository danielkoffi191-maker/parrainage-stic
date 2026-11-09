-- Migration 004 : journal des signatures

CREATE TABLE public.journal_signatures (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    parrainage_id UUID NOT NULL
        REFERENCES public.parrainages(id)
        ON DELETE RESTRICT,

    auteur_id UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    action TEXT NOT NULL
        CHECK (
            action IN (
                'tentative_echouee',
                'signature',
                'revocation'
            )
        ),

    date_operation TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    adresse_ip INET,

    code_retour TEXT NOT NULL
    CHECK (
        code_retour IN (
            'ok',
            'mdp_invalide',
            'bloque',
            'statut_invalide',
            'erreur_configuration'
        )
    )
);

-- Index pour consulter rapidement l'historique
CREATE INDEX idx_journal_parrainage
ON public.journal_signatures(parrainage_id);

CREATE INDEX idx_journal_date
ON public.journal_signatures(date_operation);

CREATE INDEX idx_journal_auteur
ON public.journal_signatures(auteur_id);

-- Interdire les modifications directes du journal
REVOKE ALL ON public.journal_signatures
FROM PUBLIC, anon, authenticated;

-- Accès réservé au serveur
GRANT SELECT, INSERT ON public.journal_signatures
TO service_role;
-- Migration 003 : création de la table parrainages

CREATE TABLE public.parrainages (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    filleul_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    parrain_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    statut TEXT NOT NULL DEFAULT 'en_attente'
        CHECK (statut IN ('en_attente', 'signe', 'revoque')),

    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    date_signature TIMESTAMPTZ,

    date_revocation TIMESTAMPTZ,

    -- Gestion des tentatives incorrectes
    echecs_consecutifs INTEGER NOT NULL DEFAULT 0
        CHECK (echecs_consecutifs >= 0),

    echecs_cumules INTEGER NOT NULL DEFAULT 0
        CHECK (echecs_cumules >= 0),

    -- Blocage temporaire
    bloque_jusqua TIMESTAMPTZ,

    -- Blocage définitif nécessitant l'intervention de l'admin
    bloque_definitivement BOOLEAN NOT NULL DEFAULT FALSE,

    -- Adresse IP enregistrée lors de la signature
    ip_signature INET,

    -- Un seul parrainage par couple filleul-parrain
    CONSTRAINT unique_filleul_parrain
        UNIQUE (filleul_id, parrain_id)
);

-- Index pour faciliter les recherches
CREATE INDEX idx_parrainages_filleul
ON public.parrainages(filleul_id);

CREATE INDEX idx_parrainages_parrain
ON public.parrainages(parrain_id);

CREATE INDEX idx_parrainages_statut
ON public.parrainages(statut);
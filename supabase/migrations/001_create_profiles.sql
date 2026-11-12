-- Migration 001 : création de la table profiles

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

    nom TEXT NOT NULL,
    prenom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    telephone TEXT,
    chambre TEXT,

    role TEXT NOT NULL
        CHECK (role IN ('admin', 'filleul', 'parrain')),

    promotion TEXT
        CHECK (promotion IN ('25 INP', '26 INP')),

    genre TEXT
        CHECK (genre IN ('parrain', 'marraine')),

    valide BOOLEAN NOT NULL DEFAULT FALSE,

    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index pour accélérer les recherches par rôle
CREATE INDEX idx_profiles_role
ON public.profiles(role);

-- Index pour accélérer les recherches par promotion
CREATE INDEX idx_profiles_promotion
ON public.profiles(promotion);
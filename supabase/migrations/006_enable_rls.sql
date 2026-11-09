-- Migration 006 : activation de RLS

-- Protection des profils
ALTER TABLE public.profiles
ENABLE ROW LEVEL SECURITY;

-- Protection des secrets des parrains
ALTER TABLE public.secrets_parrains
ENABLE ROW LEVEL SECURITY;

-- Protection des parrainages
ALTER TABLE public.parrainages
ENABLE ROW LEVEL SECURITY;

-- Protection du journal des signatures
ALTER TABLE public.journal_signatures
ENABLE ROW LEVEL SECURITY;
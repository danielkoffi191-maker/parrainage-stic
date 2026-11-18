-- =====================================================================
-- Migration 016 : ajout de la colonne nom_parrain dans profiles
-- Placer dans supabase/migrations/ puis exécuter dans le SQL Editor.
-- =====================================================================

alter table public.profiles
  add column if not exists nom_parrain text;

-- Vérification : la colonne doit apparaître
select column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'profiles'
  and column_name = 'nom_parrain';
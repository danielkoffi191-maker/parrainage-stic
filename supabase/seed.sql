-- Données de test pour la base LOCALE uniquement.
-- Rejouées automatiquement à chaque `supabase db reset` (voir [db.seed] dans config.toml).
-- Ne jamais exécuter ce fichier sur la base de l'équipe.
--
-- Comptes créés (mot de passe de connexion : test1234) :
--   parrain@test.com  -> parrain validé,  mot de passe de SIGNATURE : signature1234
--   marraine@test.com -> marraine validée, mot de passe de SIGNATURE : signature1234
--   admin@test.com    -> administrateur validé
--   + 6 parrains / marraines validés (kouame, adjoua, ibrahim, grace, didier, christelle @test.com),
--     avec pseudonyme, téléphone et chambre (voir le deuxième bloc en bas du fichier)
--   Filleuls validés (en attente avec chaque parrain / marraine, sauf) :
--     aya@test.com    -> SIGNÉ avec Hassan
--     marie@test.com  -> RÉVOQUÉ avec Hassan il y a 3 jours (nouvelle signature impossible avant 1 semaine)
--     yao@test.com    -> RÉVOQUÉ avec Hassan il y a 8 jours (peut être signé à nouveau)
--     ismael@test.com, fatou@test.com, awa@test.com -> en attente
--   nouveau@test.com  -> filleul NON validé (à valider dans /admin/inscriptions)

DO $$
DECLARE
  v_parrain UUID := '10000000-0000-4000-8000-000000000001';
  v_admin   UUID := '10000000-0000-4000-8000-000000000002';
  v_marraine UUID := '10000000-0000-4000-8000-000000000003';
  v_f1      UUID := '20000000-0000-4000-8000-000000000001';
  v_f2      UUID := '20000000-0000-4000-8000-000000000002';
  v_f3      UUID := '20000000-0000-4000-8000-000000000003';
  v_f4      UUID := '20000000-0000-4000-8000-000000000004';
  v_f5      UUID := '20000000-0000-4000-8000-000000000005';
  v_f6      UUID := '20000000-0000-4000-8000-000000000006';
  v_f7      UUID := '20000000-0000-4000-8000-000000000007';
  u RECORD;
BEGIN
  -- Comptes de connexion (Supabase Auth)
  FOR u IN SELECT * FROM (VALUES
      (v_parrain, 'parrain@test.com'),
      (v_admin,   'admin@test.com'),
      (v_marraine, 'marraine@test.com'),
      (v_f1,      'aya@test.com'),
      (v_f2,      'ismael@test.com'),
      (v_f3,      'marie@test.com'),
      (v_f4,      'fatou@test.com'),
      (v_f5,      'yao@test.com'),
      (v_f6,      'awa@test.com'),
      (v_f7,      'nouveau@test.com')) AS t(id, email)
  LOOP
    INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token)
    VALUES ('00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated',
      u.email, extensions.crypt('test1234', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

    INSERT INTO auth.identities (provider_id, user_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at)
    VALUES (u.id::text, u.id, jsonb_build_object('sub', u.id::text, 'email', u.email),
      'email', now(), now(), now());
  END LOOP;

  -- Profils
  INSERT INTO public.profiles (id, nom, prenom, email, telephone, chambre, role, promotion, genre, valide) VALUES
    (v_parrain, 'KARAMOKO',  'Hassan', 'parrain@test.com', '07 00 00 00 01', 'B12', 'parrain', '25 INP', 'parrain', TRUE),
    (v_admin,   'ADMIN',     'Test',   'admin@test.com',   NULL, NULL,  'admin',   NULL,     NULL,      TRUE),
    (v_marraine,'COULIBALY', 'Mariam', 'marraine@test.com','07 00 00 00 02', 'A05', 'parrain', '25 INP', 'marraine', TRUE),
    (v_f1,      'KOUASSI',   'Aya',    'aya@test.com',     NULL, NULL,  'filleul', '26 INP', NULL,      TRUE),
    (v_f2,      'TRAORE',    'Ismaël', 'ismael@test.com',  NULL, NULL,  'filleul', '26 INP', NULL,      TRUE),
    (v_f3,      'N''GUESSAN','Marie',  'marie@test.com',   NULL, NULL,  'filleul', '26 INP', NULL,      TRUE),
    (v_f4,      'DIALLO',    'Fatou',  'fatou@test.com',   NULL, NULL,  'filleul', '26 INP', NULL,      TRUE),
    (v_f5,      'KONAN',     'Yao',    'yao@test.com',     NULL, NULL,  'filleul', '26 INP', NULL,      TRUE),
    (v_f6,      'BAMBA',     'Awa',    'awa@test.com',     NULL, NULL,  'filleul', '26 INP', NULL,      TRUE),
    (v_f7,      'N''DRI',    'Koffi',  'nouveau@test.com', NULL, NULL,  'filleul', '26 INP', NULL,      FALSE);

  -- Pseudonymes des parrains (colonne nom_parrain, migration 023)
  UPDATE public.profiles SET nom_parrain = 'Cheik' WHERE id = v_parrain;
  UPDATE public.profiles SET nom_parrain = 'Mimi'  WHERE id = v_marraine;

  -- Mot de passe de signature du parrain (haché comme en production)
  INSERT INTO public.secrets_parrains (parrain_id, mdp_signature_hache)
  VALUES (v_parrain,  extensions.crypt('signature1234', extensions.gen_salt('bf'))),
         (v_marraine, extensions.crypt('signature1234', extensions.gen_salt('bf')));

  -- Parrainages : la migration 024 crée automatiquement un parrainage « en_attente »
  -- entre chaque filleul validé et chaque parrain / marraine validé.
  -- On fixe ensuite quelques statuts pour les tests (avec Hassan).
  INSERT INTO public.parrainages (filleul_id, parrain_id, statut, date_signature, date_revocation) VALUES
    (v_f1, v_parrain, 'signe',   now() - interval '2 days',  NULL),
    (v_f3, v_parrain, 'revoque', now() - interval '5 days',  now() - interval '3 days'),
    (v_f5, v_parrain, 'revoque', now() - interval '10 days', now() - interval '8 days')
  ON CONFLICT (filleul_id, parrain_id) DO UPDATE
    SET statut = EXCLUDED.statut,
        date_signature = EXCLUDED.date_signature,
        date_revocation = EXCLUDED.date_revocation;
END $$;

-- Parrains et marraines supplémentaires (tous validés, mot de passe de connexion
-- test1234, mot de passe de SIGNATURE signature1234). Le déclencheur de la
-- migration 024 crée leurs parrainages « en attente » avec chaque filleul validé.
DO $$
DECLARE
  p RECORD;
BEGIN
  FOR p IN SELECT * FROM (VALUES
      ('10000000-0000-4000-8000-000000000010'::uuid, 'kouame@test.com',   'KOUAME',   'Serge',     'parrain',  'Le Sage',   '07 11 22 33 01', 'C07'),
      ('10000000-0000-4000-8000-000000000011'::uuid, 'adjoua@test.com',   'YAO',      'Adjoua',    'marraine', 'Perle',     '07 11 22 33 02', 'A12'),
      ('10000000-0000-4000-8000-000000000012'::uuid, 'ibrahim@test.com',  'OUATTARA', 'Ibrahim',   'parrain',  'Capitaine', '07 11 22 33 03', 'D03'),
      ('10000000-0000-4000-8000-000000000013'::uuid, 'grace@test.com',    'KONE',     'Grâce',     'marraine', 'Lumière',   '07 11 22 33 04', 'A20'),
      ('10000000-0000-4000-8000-000000000014'::uuid, 'didier@test.com',   'ASSI',     'Didier',    'parrain',  'Pilote',    '07 11 22 33 05', 'B08'),
      ('10000000-0000-4000-8000-000000000015'::uuid, 'christelle@test.com','GBANE',   'Christelle','marraine', 'Douce',     '07 11 22 33 06', 'A03')
    ) AS t(id, email, nom, prenom, genre, pseudo, tel, chambre)
  LOOP
    IF EXISTS (SELECT 1 FROM auth.users WHERE id = p.id) THEN
      CONTINUE;
    END IF;
    INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token)
    VALUES ('00000000-0000-0000-0000-000000000000', p.id, 'authenticated', 'authenticated',
      p.email, extensions.crypt('test1234', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    INSERT INTO auth.identities (provider_id, user_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at)
    VALUES (p.id::text, p.id, jsonb_build_object('sub', p.id::text, 'email', p.email),
      'email', now(), now(), now());
    INSERT INTO public.profiles (id, nom, prenom, email, telephone, chambre, role, promotion, genre, valide, nom_parrain)
    VALUES (p.id, p.nom, p.prenom, p.email, p.tel, p.chambre, 'parrain', '25 INP', p.genre, TRUE, p.pseudo);
    INSERT INTO public.secrets_parrains (parrain_id, mdp_signature_hache)
    VALUES (p.id, extensions.crypt('signature1234', extensions.gen_salt('bf')));
  END LOOP;
END $$;

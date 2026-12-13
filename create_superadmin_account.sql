-- ==============================================================================
-- SKRIP PEMBUATAN AKUN SUPER ADMIN KASKOS
-- Membuat akun superadmin@kaskos.id (login dengan username: superadmin)
-- Ganti 'ISI_PASSWORD_SUPERADMIN_ANDA' dengan kata sandi yang diinginkan sebelum menjalankan.
-- Otomatis terkonfirmasi (tanpa verifikasi email) dan diberi role 'super_admin'.
--
-- CARA PENGGUNAAN:
-- Buka Supabase Dashboard -> SQL Editor -> Tempel skrip ini -> Klik "Run".
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_email TEXT := 'superadmin@kaskos.id';
  v_password TEXT := 'ISI_PASSWORD_SUPERADMIN_ANDA';
  v_user_id UUID;
BEGIN
  SELECT id INTO v_user_id FROM auth.users WHERE email = v_email LIMIT 1;

  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();

    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    )
    VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      v_email,
      extensions.crypt(v_password, extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Super Admin KasKos"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    INSERT INTO auth.identities (
      id,
      user_id,
      provider_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    )
    VALUES (
      gen_random_uuid(),
      v_user_id,
      v_user_id::text,
      jsonb_build_object(
        'sub', v_user_id::text,
        'email', v_email,
        'email_verified', true,
        'phone_verified', false
      ),
      'email',
      now(),
      now(),
      now()
    );
  ELSE
    -- Jika sudah pernah ada, perbarui password & pastikan email terkonfirmasi
    UPDATE auth.users
    SET
      encrypted_password = extensions.crypt(v_password, extensions.gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      updated_at = now()
    WHERE id = v_user_id;
  END IF;

  -- Pastikan profil ada dan ber-role super_admin
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (v_user_id, 'Super Admin KasKos', 'super_admin')
  ON CONFLICT (id) DO UPDATE
  SET role = 'super_admin',
      full_name = COALESCE(NULLIF(public.profiles.full_name, ''), 'Super Admin KasKos'),
      updated_at = now();
END $$;

-- Verifikasi hasil: pastikan muncul 1 baris di panel Results dengan role = 'super_admin'
SELECT
  u.id,
  u.email,
  u.email_confirmed_at,
  p.full_name,
  p.role
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE u.email = 'superadmin@kaskos.id';

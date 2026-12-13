-- ==============================================================================
-- SKRIP KEBIJAKAN RLS SUPER ADMIN KASKOS
-- Memberikan hak akses moderasi Super Admin (update role & hapus grup) tanpa rekursi.
-- Jalankan sekali di Supabase Dashboard -> SQL Editor.
-- ==============================================================================

-- 1. Helper function SECURITY DEFINER untuk mengecek role super_admin tanpa memicu rekursi RLS
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'super_admin'
  );
$$;

-- 2. Izinkan Super Admin memperbarui role pengguna pada tabel profiles
DROP POLICY IF EXISTS "Pengguna dapat mengubah profil sendiri" ON public.profiles;
DROP POLICY IF EXISTS "Pengguna atau Super Admin dapat mengubah profil" ON public.profiles;

CREATE POLICY "Pengguna atau Super Admin dapat mengubah profil"
    ON public.profiles FOR ALL
    TO authenticated
    USING (auth.uid() = id OR public.is_super_admin())
    WITH CHECK (auth.uid() = id OR public.is_super_admin());

-- 3. Izinkan pembuat grup atau Super Admin menghapus grup kos (moderasi tenant)
DROP POLICY IF EXISTS "Admin atau Super Admin dapat menghapus grup" ON public.groups;

CREATE POLICY "Admin atau Super Admin dapat menghapus grup"
    ON public.groups FOR DELETE
    TO authenticated
    USING (auth.uid() = created_by OR public.is_super_admin());

-- ==============================================================================
-- CATATAN: Cara menjadikan akun Anda sebagai Super Admin di Supabase SQL Editor
-- ==============================================================================
-- Jalankan query di bawah dengan mengganti email sesuai akun Anda:
--
-- UPDATE public.profiles
-- SET role = 'super_admin'
-- WHERE id = (
--   SELECT id FROM auth.users WHERE email = 'email_anda@gmail.com' LIMIT 1
-- );

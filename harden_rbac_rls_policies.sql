-- ==============================================================================
-- SKRIP HARDENING RBAC & KEBIJAKAN RLS KASKOS
-- Memperketat hak akses tiap role (anon, user/member, admin_grup, super_admin):
-- 1. Helper SECURITY DEFINER dipindah ke schema `private` (tidak terekspos via RPC).
-- 2. Mencegah self-escalation role pada `profiles` maupun `group_members`.
-- 3. Mengisolasi `expenses` & `bill_items` per keanggotaan grup (anti-IDOR).
-- 4. Memisahkan peran `super_admin` agar hanya mengelola moderasi/platform.
-- 5. Mengunci mutasi sensitif pada `bill_items` untuk non-koordinator grup.
-- ==============================================================================

-- 1. Schema internal untuk helper RLS
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, auth
STABLE
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'super_admin'
  );
$$;

CREATE OR REPLACE FUNCTION private.current_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, auth
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION private.is_group_member(target_group_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, auth
STABLE
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = target_group_id AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION private.is_group_admin(target_group_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, auth
STABLE
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = target_group_id AND user_id = auth.uid() AND role = 'admin_grup'
  );
$$;

-- 2. Perbaiki search_path fungsi bawaan di schema public & batasi fungsi trigger
CREATE OR REPLACE FUNCTION public.generate_invite_code()
RETURNS text
LANGUAGE plpgsql
SET search_path = public
AS $function$
DECLARE
    chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    result TEXT := '';
    i INTEGER := 0;
BEGIN
    FOR i IN 1..6 LOOP
        result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
    END LOOP;
    RETURN result;
END;
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    INSERT INTO public.profiles (id, full_name, phone_number, avatar_url)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', 'Anak Kos Baru'),
        new.raw_user_meta_data->>'phone_number',
        new.raw_user_meta_data->>'avatar_url'
    );
    RETURN new;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 3. Trigger proteksi integritas kolom sensitif pada bill_items (anti-manipulasi nominal oleh member)
CREATE OR REPLACE FUNCTION private.guard_bill_item_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_group_id UUID;
BEGIN
  -- Jika di-bypass oleh operasi internal tanpa auth context (mis. service_role / SQL editor), izinkan
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT group_id INTO v_group_id FROM public.expenses WHERE id = OLD.expense_id;

  IF private.is_group_admin(v_group_id) THEN
    RETURN NEW;
  END IF;

  -- Anggota biasa tidak boleh mengubah nominal, relasi expense/user, atau langsung menandai lunas
  IF NEW.split_amount IS DISTINCT FROM OLD.split_amount
     OR NEW.expense_id IS DISTINCT FROM OLD.expense_id
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.paid_at IS DISTINCT FROM OLD.paid_at
     OR OLD.status = 'paid'
     OR NEW.status <> 'waiting_approval' THEN
    RAISE EXCEPTION 'Anggota hanya diperbolehkan mengunggah bukti bayar (status waiting_approval) pada tagihannya sendiri.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_bill_item_update ON public.bill_items;
CREATE TRIGGER trg_guard_bill_item_update
  BEFORE UPDATE ON public.bill_items
  FOR EACH ROW
  EXECUTE FUNCTION private.guard_bill_item_update();

-- 4. Kebijakan RLS: public.profiles
DROP POLICY IF EXISTS "Pengguna dapat membaca semua profil" ON public.profiles;
DROP POLICY IF EXISTS "Pengguna hanya dapat mengedit profilnya sendiri" ON public.profiles;
DROP POLICY IF EXISTS "Pengguna dapat mengubah profil sendiri" ON public.profiles;
DROP POLICY IF EXISTS "Pengguna atau Super Admin dapat mengubah profil" ON public.profiles;

CREATE POLICY "Authenticated dapat membaca profil"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Pengguna dapat membuat profil sendiri sebagai user"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id AND role = 'user');

CREATE POLICY "Pengguna edit profil sendiri tanpa ubah role atau Super Admin ubah role"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR private.is_super_admin())
  WITH CHECK (
    private.is_super_admin()
    OR (auth.uid() = id AND role = private.current_user_role())
  );

CREATE POLICY "Super Admin dapat menghapus profil lain"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (private.is_super_admin() AND id <> auth.uid());

-- 5. Kebijakan RLS: public.groups
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat melihat grup" ON public.groups;
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat membuat grup" ON public.groups;
DROP POLICY IF EXISTS "Admin dapat mengupdate info grup" ON public.groups;
DROP POLICY IF EXISTS "Admin atau Super Admin dapat menghapus grup" ON public.groups;

CREATE POLICY "Pengguna terautentikasi dapat melihat grup"
  ON public.groups FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Pengguna reguler dapat membuat grup"
  ON public.groups FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by AND NOT private.is_super_admin());

CREATE POLICY "Koordinator grup dapat mengupdate info grup"
  ON public.groups FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by OR private.is_group_admin(id))
  WITH CHECK (auth.uid() = created_by OR private.is_group_admin(id));

CREATE POLICY "Koordinator atau Super Admin dapat menghapus grup"
  ON public.groups FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by OR private.is_super_admin());

-- 6. Kebijakan RLS: public.group_members
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat melihat anggota grup" ON public.group_members;
DROP POLICY IF EXISTS "Pengguna dapat bergabung ke grup" ON public.group_members;
DROP POLICY IF EXISTS "Pengguna dapat keluar dari grup" ON public.group_members;

CREATE POLICY "Anggota segrup atau Super Admin dapat melihat anggota grup"
  ON public.group_members FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR private.is_group_member(group_id)
    OR private.is_super_admin()
  );

CREATE POLICY "Pengguna reguler dapat bergabung sesuai role sah"
  ON public.group_members FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT private.is_super_admin()
    AND (
      role = 'member'
      OR (
        role = 'admin_grup'
        AND EXISTS (
          SELECT 1 FROM public.groups g
          WHERE g.id = group_id AND g.created_by = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Anggota dapat keluar atau dikeluarkan koordinator/Super Admin"
  ON public.group_members FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR private.is_group_admin(group_id)
    OR private.is_super_admin()
  );

-- 7. Kebijakan RLS: public.expenses (Isolasi ketat per grup)
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat melihat pengeluaran" ON public.expenses;
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat mengelola pengeluaran" ON public.expenses;

CREATE POLICY "Anggota grup atau Super Admin dapat melihat pengeluaran"
  ON public.expenses FOR SELECT
  TO authenticated
  USING (private.is_group_member(group_id) OR private.is_super_admin());

CREATE POLICY "Koordinator grup dapat membuat pengeluaran"
  ON public.expenses FOR INSERT
  TO authenticated
  WITH CHECK (private.is_group_admin(group_id));

CREATE POLICY "Koordinator grup dapat mengubah pengeluaran"
  ON public.expenses FOR UPDATE
  TO authenticated
  USING (private.is_group_admin(group_id))
  WITH CHECK (private.is_group_admin(group_id));

CREATE POLICY "Koordinator grup atau Super Admin dapat menghapus pengeluaran"
  ON public.expenses FOR DELETE
  TO authenticated
  USING (private.is_group_admin(group_id) OR private.is_super_admin());

-- 8. Kebijakan RLS: public.bill_items (Isolasi ketat per grup & batas aksi anggota)
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat melihat tagihan" ON public.bill_items;
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat membuat tagihan" ON public.bill_items;
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat mengupdate tagihan" ON public.bill_items;
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat menghapus tagihan" ON public.bill_items;

CREATE POLICY "Anggota grup atau Super Admin dapat melihat rincian tagihan"
  ON public.bill_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.expenses e
      WHERE e.id = expense_id
      AND (private.is_group_member(e.group_id) OR private.is_super_admin())
    )
  );

CREATE POLICY "Koordinator grup dapat membuat rincian tagihan"
  ON public.bill_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.expenses e
      WHERE e.id = expense_id AND private.is_group_admin(e.group_id)
    )
  );

CREATE POLICY "Koordinator grup dapat memverifikasi rincian tagihan"
  ON public.bill_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.expenses e
      WHERE e.id = expense_id AND private.is_group_admin(e.group_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.expenses e
      WHERE e.id = expense_id AND private.is_group_admin(e.group_id)
    )
  );

CREATE POLICY "Anggota dapat mengunggah bukti bayar tagihannya sendiri"
  ON public.bill_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND status = 'waiting_approval');

CREATE POLICY "Koordinator grup atau Super Admin dapat menghapus rincian tagihan"
  ON public.bill_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.expenses e
      WHERE e.id = expense_id
      AND (private.is_group_admin(e.group_id) OR private.is_super_admin())
    )
  );

-- 9. Bersihkan fungsi publik lama & kunci izin eksekusi schema private hanya untuk authenticated
DROP FUNCTION IF EXISTS public.is_super_admin();
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA private FROM PUBLIC, anon;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA private TO authenticated;

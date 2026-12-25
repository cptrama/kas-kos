# KasKos Design System

Dokumen ini menjadi pedoman desain tunggal (*single source of truth*) untuk seluruh pembaruan UI/UX pada aplikasi KasKos mulai dari **PHASE 2** hingga **PHASE 6**.

> **Identitas Produk:** Buku kas kamar kos modern yang tenang, jujur, dan transparan.  
> **Logo:** Komponen `components/BrandLogo.tsx` beserta aset logo KasKos **dipertahankan apa adanya** dan tidak boleh diubah.

---

## 1. Aturan Anti AI Slop & Larangan Mutlak

1. **Tujuan Visual Jelas:** Tidak ada shadow, border, gradient, atau animasi yang dipasang sekadar hiasan.
2. **Hierarki di Atas Keseragaman:** Tidak semua panel boleh berbentuk card bershadow identik. Panel sekunder duduk rata (`flat`), sedangkan elemen interaktif atau dialog penting menggunakan elevasi (`elevated`).
3. **Larangan Khusus:**
   - Dilarang memakai ikon `IconSparkles` atau emoji dekoratif (`👋`, `🚀`, `🏠`, `💡`, `👉`) pada heading, label, atau tombol UI.
   - Dilarang memakai badge kapsul (`rounded-pill`) atau titik indikator status dekoratif (`• Aktif`). Gunakan label persegi panjang sudut `6px` (`StatusBadge`).
   - Dilarang memakai eyebrow label uppercase ber-tracking lebar di atas judul section tanpa fungsi.
   - Dilarang memakai tanda baca *em dash* (`—`) ala copy AI atau klaim/testimoni tanpa sumber nyata.

---

## 2. Color Palette & Kontras Terverifikasi (WCAG AA)

Seluruh pasangan teks dan latar pada Light Mode maupun Dark Mode telah diverifikasi minimal **4.5:1** (teks normal) dan **3.0:1** (elemen non-teks / teks besar).

### Light Mode Tokens
| Peran | Token CSS | Nilai Hex | Kontras Teruji |
|---|---|---|---|
| Kanvas Halaman | `--kk-bg-canvas` | `#f6f8fa` | — |
| Permukaan Kartu | `--kk-bg-surface` | `#ffffff` | — |
| Permukaan Sekunder | `--kk-bg-subtle` | `#f1f5f9` | — |
| Border Halus / Kuat | `--kk-border` / `--kk-border-strong` | `#e2e8f0` / `#cbd5e1` | — |
| Teks Utama | `--kk-text` | `#0f172a` | `16.77:1` di atas `#f6f8fa` |
| Teks Sekunder | `--kk-text-secondary` | `#475569` | `7.58:1` di atas `#ffffff` |
| Teks Muted | `--kk-text-muted` | `#526075` | `6.00:1` di atas `#f6f8fa` |
| Brand Emerald Accent | `--kk-brand` | `#0ca678` | Logo `Kos`, ikon, progress bar |
| Aksi Utama Fill | `--kk-brand-fill` | `#087f5b` | `5.00:1` dengan teks `#ffffff` |
| Aksi Utama Hover | `--kk-brand-hover` | `#066c4d` | `6.44:1` dengan teks `#ffffff` |

### Dark Mode Tokens (`[data-bs-theme="dark"]` / `.theme-dark`)
| Peran | Token CSS | Nilai Hex | Kontras Teruji |
|---|---|---|---|
| Kanvas Halaman | `--kk-bg-canvas` | `#0b1120` | — |
| Permukaan Kartu | `--kk-bg-surface` | `#131d31` | — |
| Permukaan Sekunder | `--kk-bg-subtle` | `#1b273e` | — |
| Border Halus / Kuat | `--kk-border` / `--kk-border-strong` | `#26354d` / `#364966` | — |
| Teks Utama | `--kk-text` | `#f8fafc` | `18.00:1` di atas `#0b1120` |
| Teks Sekunder | `--kk-text-secondary` | `#cbd5e1` | `11.34:1` di atas `#131d31` |
| Teks Muted | `--kk-text-muted` | `#94a3b8` | `7.34:1` di atas `#0b1120` |
| Teks Aksen Brand | `--kk-brand-text` | `#63e6be` | `10.89:1` di atas `#131d31` |

### Semantic Status Badges
- **Success (`--kk-success-*`):** Light `#0b7a57` di atas `#e6f7f1` (`4.81:1`) | Dark `#63e6be` di atas `#10382e` (`8.35:1`)
- **Warning (`--kk-warning-*`):** Light `#8a5300` di atas `#fff4e6` (`5.83:1`) | Dark `#ffd43b` di atas `#3b2d12` (`9.38:1`)
- **Danger (`--kk-danger-*`):** Light `#c92a2a` di atas `#fff5f5` (`5.10:1`) | Dark `#ff8787` di atas `#3b161a` (`6.89:1`)
- **Info (`--kk-info-*`):** Light `#1864ab` di atas `#e7f5ff` (`5.48:1`) | Dark `#74c0fc` di atas `#122b44` (`7.35:1`)

---

## 3. Typography System

- **Typeface Utama:** `Inter` (`--kk-font-sans`, via `next/font/google`) dipilih untuk keterbacaan angka tabel kas dan tampilan mobile yang ringkas.
- **Monospace (`--kk-font-mono`):** Dipakai **hanya** untuk kode invite 6-digit, nomor rekening tujuan, dan kode token meteran listrik.
- **Angka Keuangan:** Wajib memakai class `.tabular-nums` pada nominal Rupiah dan kolom statistik agar digit sejajar vertikal.
- **Skala Ukuran:**
  - `--kk-text-xs`: `0.75rem` (12px) — caption, label tabel, badge status
  - `--kk-text-sm`: `0.875rem` (14px) — teks sekunder, tabel, tombol standar
  - `--kk-text-base`: `1rem` (16px) — body prose & input form
  - `--kk-text-lg` (`1.125rem`) / `--kk-text-xl` (`1.25rem`) — subjudul & kartu ringkasan
  - `--kk-text-2xl` (`1.5rem`) / `--kk-text-3xl` (`1.875rem`) — judul halaman dashboard & angka KPI utama
  - `--kk-text-display`: `clamp(1.875rem, 3.2vw, 2.75rem)` — headline hero landing page

---

## 4. Spacing, Border Radius, & Shadow Hierarchy

### Spacing Scale (`--kk-space-*`)
Skala baku: `4px` (`-1`), `8px` (`-2`), `12px` (`-3`), `16px` (`-4`), `24px` (`-6`), `32px` (`-8`), `48px` (`-12`), `64px` (`-16`). Hindari nilai acak di luar skala.

### Border Radius (`--kk-radius-*`)
- `sm` (`6px`): `StatusBadge`, tombol kompak (`btn-sm`), item dropdown.
- `md` (`8px`): tombol standar, input form (`.form-control`, `.input-group-flat`), nav link.
- `lg` (`12px`): kontainer konten (`.kk-surface`, `.card`, alert banner).
- `xl` (`16px`): modal dialog (`ModalShell`).
- **Catatan:** Lingkaran penuh (`rounded-circle`) hanya untuk avatar pengguna/ikon semantik, bukan badge teks.

### Shadow / Elevation Hierarchy (`--kk-shadow-*`)
1. `flat` (`.kk-surface`): tanpa shadow, cukup border `1px solid var(--kk-border)`. Default untuk kartu informasi statis.
2. `subtle` (`.kk-surface-subtle`): latar kontras ringan untuk panel rincian, rekening, dan empty state.
3. `elevated` (`.kk-surface-elevated`, `--kk-shadow-sm`): untuk area kerja utama atau banner tagihan tertunggak.
4. `overlay` (`--kk-shadow-lg`): khusus untuk modal dialog dan toast notifikasi mengambang.

---

## 5. Iconography, Buttons, Forms, & Navigation

- **Iconography:** `@tabler/icons-react` ukuran konsisten (`16px` tombol kecil/badge, `18px–20px` header kartu & navigasi, `24px–32px` empty state). Ikon harus bermakna fungsional (status, kategori pengeluaran, aksi).
- **Buttons (`ActionButton`):**
  - Varian: `primary` (`#087f5b`), `secondary`, `outline-primary`, `danger`, `ghost`.
  - Target sentuh minimum `44px` (`kk-btn-md`) dan `48px` (`kk-btn-lg`) pada layar sentuh/aksi utama.
  - Wajib mendukung prop `isLoading` + `loadingText` agar tidak pernah terjadi klik tanpa umpan balik.
- **Form Elements (`FormField` + `.input-group-flat`):**
  - Label eksplisit dengan `htmlFor`, indikator wajib `*`, teks bantuan (`hint`), dan error di level field (`role="alert"`).
  - Border fokus 3px `--kk-brand-ring` + outline aksesibel `:focus-visible` 2px.
- **Navigation Styles (`.kk-nav-link`, `.admin-nav-btn`, `.kk-skip-link`):**
  - Navigasi konsisten Light/Dark, mendukung keyboard *skip-to-content* (`.kk-skip-link`), tidak menggunakan blur glassmorphism berlebihan pada header.

---

## 6. Komponen UI Dasar Reusable (`components/ui/`)

| Komponen | Lokasi | Fungsi |
|---|---|---|
| `SurfaceCard` | [SurfaceCard.tsx](components/ui/SurfaceCard.tsx) | Kontainer dengan pilihan elevasi (`flat`, `subtle`, `elevated`, `interactive`) |
| `StatusBadge` | [StatusBadge.tsx](components/ui/StatusBadge.tsx) | Badge status persegi panjang aksesibel (ikon + teks, tanpa kapsul/dot) |
| `ActionButton` | [ActionButton.tsx](components/ui/ActionButton.tsx) | Tombol seragam dengan varian, ukuran 44px+, dan loading spinner |
| `ModalShell` | [ModalShell.tsx](components/ui/ModalShell.tsx) | Kerangka modal dengan dukungan `Escape`, `aria-modal`, dan restore fokus |
| `EmptyState` | [EmptyState.tsx](components/ui/EmptyState.tsx) | Tampilan seragam untuk kondisi kosong, pencarian nihil, dan error state |
| `FormField` | [FormField.tsx](components/ui/FormField.tsx) | Wrapper field form dengan label, hint, dan error inline aksesibel |
| `GlobalToast` | [ToastNotification.tsx](components/ui/ToastNotification.tsx) | Notifikasi toast mengambang global & indikator loading bar atas |

---

## 7. Responsive Breakpoints

Mengikuti grid Bootstrap/Tabler dengan pendekatan *content-first reflow*:
- `< 576px` (**Mobile**): 1 kolom penuh, tabel berubah menjadi tata letak kartu ringkas (*reflow*), tombol aksi penuh lebar bila diperlukan, target sentuh `>= 44px`.
- `>= 576px` (`sm` / **Tablet Kecil**): Grid 2 kolom untuk KPI/kartu pendamping.
- `>= 768px` (`md` / **Tablet**): Navigasi horizontal tampil lengkap, split form/detail 2 kolom.
- `>= 992px` (`lg` / **Desktop**): Sidebar panel Admin & tabel operasional multi-kolom penuh.
- `>= 1200px` (`xl` / **Wide Desktop**): Lebar maksimal `container-xl` untuk keterbacaan tabel dan formulir.

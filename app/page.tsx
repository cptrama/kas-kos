import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import AuthRedirectDetector from "@/components/AuthRedirectDetector";
import PublicHeader from "@/components/layout/PublicHeader";
import LandingProductPreview from "@/components/landing/LandingProductPreview";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import {
  IconBolt,
  IconWifi,
  IconDroplet,
  IconFlame,
  IconTrash,
  IconToolsKitchen2,
  IconReceipt2,
  IconShieldCheck,
  IconCreditCard,
  IconCheck,
  IconX,
  IconUsers,
  IconChevronDown,
} from "@tabler/icons-react";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Buat grup kamar dan bagikan kode 6 digit",
    desc: "Koordinator mengatur nama kamar kos, informasi rekening bank/e-wallet tujuan, lalu membagikan kode invite ke penghuni lain.",
  },
  {
    step: "02",
    title: "Catat total pengeluaran, sistem membagi rata",
    desc: "Masukkan total tagihan listrik, WiFi, galon, atau gas LPG. Nominal per orang dihitung otomatis ke seluruh anggota aktif.",
  },
  {
    step: "03",
    title: "Penghuni salin rekening dan unggah bukti",
    desc: "Anggota cukup menyalin nomor rekening dengan satu klik dan mengunggah tangkapan layar transfer langsung dari ponsel.",
  },
  {
    step: "04",
    title: "Verifikasi bayar dan lampirkan struk pembelian",
    desc: "Koordinator menyetujui pembayaran anggota dan mengunggah foto struk/kuitansi resmi agar realisasi dana terlihat semua pihak.",
  },
];

const SUPPORTED_CATEGORIES = [
  { icon: IconBolt, label: "Token Listrik PLN", color: "text-warning" },
  { icon: IconWifi, label: "WiFi & Internet", color: "text-blue" },
  { icon: IconDroplet, label: "Isi Ulang Air Galon", color: "text-cyan" },
  { icon: IconFlame, label: "Gas Masak LPG", color: "text-orange" },
  { icon: IconTrash, label: "Iuran Kebersihan & Sampah", color: "text-green" },
  { icon: IconToolsKitchen2, label: "Kebutuhan Dapur Bersama", color: "text-purple" },
];

const FAQ_ITEMS = [
  {
    q: "Apakah penggunaan KasKos dikenakan biaya?",
    a: "Tidak. KasKos dapat digunakan secara gratis tanpa biaya langganan maupun potongan transaksi untuk seluruh kamar kos dan kontrakan.",
  },
  {
    q: "Apakah uang kas disimpan di dalam aplikasi KasKos?",
    a: "Tidak. KasKos berfungsi sebagai pencatat, pembagi nominal otomatis, dan penyimpan bukti transaksi. Transfer uang tetap dilakukan langsung ke rekening bank atau e-wallet bendahara kos Anda.",
  },
  {
    q: "Bagaimana penghuni tahu jika ada tagihan baru atau belum lunas?",
    a: "Saat membuka dashboard, anggota langsung melihat ringkasan kewajiban pribadi berstatus Belum Lunas lengkap dengan tombol unggah bukti bayar.",
  },
  {
    q: "Bagaimana memastikan dana kas benar-benar dibelanjakan sesuai tagihan?",
    a: "Koordinator dapat mengunggah foto struk/kuitansi pembelian serta catatan kode token listrik pada setiap pengeluaran yang dapat diperiksa oleh seluruh anggota grup.",
  },
];

export default function HomePage() {
  return (
    <div className="page d-flex flex-column min-vh-100">
      <AuthRedirectDetector />
      <PublicHeader />

      <main id="main-content" className="flex-grow-1 min-w-0">
        {/* 1. Asymmetric Product-First Hero */}
        <section className="py-5 py-lg-6 border-bottom" style={{ backgroundColor: "var(--kk-bg-surface)" }}>
          <div className="container-xl py-2 py-lg-4">
            <div className="row align-items-center g-4 g-lg-5">
              <div className="col-lg-6 text-start">
                <h1
                  className="fw-bold text-dark mb-3"
                  style={{ fontSize: "var(--kk-text-display)", lineHeight: 1.15, letterSpacing: "-0.025em" }}
                >
                  Catat patungan kamar kos tanpa selisih dan tanpa rasa sungkan.
                </h1>

                <p className="text-secondary fs-3 mb-4" style={{ lineHeight: 1.65, maxWidth: "540px" }}>
                  KasKos membantu penghuni kos dan kontrakan membagi tagihan listrik, WiFi, air
                  galon, serta kebutuhan bersama secara otomatis, lengkap dengan verifikasi bukti
                  transfer dan arsip struk pembelian.
                </p>

                <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                  <Link href="/register" className="btn btn-teal kk-btn kk-btn-lg">
                    Mulai Kelola Kas Kos
                  </Link>
                  <Link href="/login" className="kk-nav-link fw-semibold">
                    Sudah punya akun? Masuk
                  </Link>
                </div>

                <div className="d-flex flex-wrap gap-3 text-secondary small pt-2 border-top">
                  <span className="d-inline-flex align-items-center gap-1">
                    <IconCheck size={16} className="text-teal" />
                    Gabung cukup dengan kode 6 digit
                  </span>
                  <span className="d-inline-flex align-items-center gap-1">
                    <IconCheck size={16} className="text-teal" />
                    Berjalan langsung di browser HP &amp; laptop
                  </span>
                </div>
              </div>

              <div className="col-lg-6">
                <LandingProductPreview />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Alur Kerja Nyata (Editorial Split) */}
        <section id="cara-kerja" className="py-5 py-lg-6 border-bottom">
          <div className="container-xl py-2">
            <div className="row g-4 g-lg-5 align-items-start">
              <div className="col-lg-5">
                <h2 className="h1 fw-bold text-dark mb-3">
                  Alur kerja yang mengikuti kebiasaan anak kos
                </h2>
                <p className="text-secondary mb-0" style={{ lineHeight: 1.65 }}>
                  Tanpa pengaturan akuntansi yang rumit. Semua berawal dari satu grup kamar, lalu
                  setiap pengeluaran langsung memiliki rincian siapa yang sudah melunasi dan bukti
                  realisasi pembeliannya.
                </p>
              </div>

              <div className="col-lg-7">
                <div className="d-flex flex-column gap-3">
                  {WORKFLOW_STEPS.map((item) => (
                    <div
                      key={item.step}
                      className="kk-surface-interactive kk-step-interactive p-3 p-sm-4 d-flex align-items-start gap-3"
                    >
                      <span className="font-monospace fw-bold text-teal fs-3 flex-shrink-0 tabular-nums kk-step-badge">
                        {item.step}
                      </span>
                      <div>
                        <h3 className="h4 fw-bold text-dark mb-1">{item.title}</h3>
                        <p className="text-secondary small mb-0">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Kemampuan Utama & Kategori Pengeluaran */}
        <section id="fitur" className="py-5 py-lg-6 border-bottom" style={{ backgroundColor: "var(--kk-bg-surface)" }}>
          <div className="container-xl py-2">
            <div className="mb-4" style={{ maxWidth: "620px" }}>
              <h2 className="h1 fw-bold text-dark mb-2">
                Dirancang agar pencatatan kas jelas bagi koordinator dan anggota
              </h2>
              <p className="text-secondary mb-0">
                Dua pilar utama di dalam KasKos menjaga keakuratan hitungan patungan sekaligus
                keterbukaan dana yang dibelanjakan.
              </p>
            </div>

            <div className="row g-4 mb-4">
              <div className="col-md-6">
                <SurfaceCard elevation="elevated" padding="md" className="h-100 kk-surface-interactive">
                  <div className="d-flex align-items-center gap-2 text-teal fw-semibold small mb-2">
                    <IconReceipt2 size={18} />
                    <span>Pembagian Otomatis &amp; Status Real-Time</span>
                  </div>
                  <h3 className="h3 fw-bold text-dark mb-2">
                    Satu input pengeluaran langsung terbagi ke seluruh penghuni
                  </h3>
                  <p className="text-secondary small mb-0" style={{ lineHeight: 1.65 }}>
                    Setiap penghuni kamar melihat porsi nominal mereka masing-masing beserta status
                    Belum Bayar, Menunggu Verifikasi, atau Lunas. Tidak ada lagi perhitungan ulang
                    manual di grup chat.
                  </p>
                </SurfaceCard>
              </div>

              <div className="col-md-6">
                <SurfaceCard elevation="elevated" padding="md" className="h-100 kk-surface-interactive">
                  <div className="d-flex align-items-center gap-2 text-teal fw-semibold small mb-2">
                    <IconShieldCheck size={18} />
                    <span>Transparansi Bukti Pembelian Kas</span>
                  </div>
                  <h3 className="h3 fw-bold text-dark mb-2">
                    Arsip struk transfer anggota dan kuitansi belanja koordinator
                  </h3>
                  <p className="text-secondary small mb-0" style={{ lineHeight: 1.65 }}>
                    Anggota mengunggah bukti transfer untuk diverifikasi, sedangkan koordinator
                    melampirkan foto struk asli pembelian atau nomor token listrik agar seluruh
                    penghuni bisa memeriksanya kapan saja.
                  </p>
                </SurfaceCard>
              </div>
            </div>

            {/* Kemampuan Pendukung & Kategori */}
            <div className="kk-surface-subtle p-4">
              <div className="row g-4 align-items-center">
                <div className="col-lg-5">
                  <div className="d-flex flex-column gap-2 small text-dark">
                    <div className="d-flex align-items-center gap-2">
                      <IconUsers size={17} className="text-teal flex-shrink-0" />
                      <span>Dukungan multi-grup kamar kos dalam satu akun</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <IconCreditCard size={17} className="text-teal flex-shrink-0" />
                      <span>Salin nomor rekening atau e-wallet bendahara sekali klik</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <IconShieldCheck size={17} className="text-teal flex-shrink-0" />
                      <span>Akses data grup terisolasi berdasarkan keanggotaan</span>
                    </div>
                  </div>
                </div>

                <div className="col-lg-7">
                  <div className="small text-secondary fw-semibold mb-2">
                    Kategori pengeluaran yang didukung:
                  </div>
                  <div className="row g-2">
                    {SUPPORTED_CATEGORIES.map((cat) => {
                      const CatIcon = cat.icon;
                      return (
                        <div key={cat.label} className="col-6 col-sm-4">
                          <div className="kk-cat-item d-flex align-items-center gap-2 small text-dark py-2">
                            <CatIcon size={16} className={`${cat.color} flex-shrink-0 kk-cat-icon`} />
                            <span>{cat.label}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Perbandingan Cara Lama vs KasKos */}
        <section id="komparasi" className="py-5 py-lg-6 border-bottom">
          <div className="container-xl py-2">
            <div className="mb-4" style={{ maxWidth: "560px" }}>
              <h2 className="h1 fw-bold text-dark mb-2">
                Dari obrolan chat yang tercecer ke catatan kas terstruktur
              </h2>
              <p className="text-secondary mb-0">
                Perbandingan alur pencatatan manual di grup pesan dengan pengelolaan lewat KasKos.
              </p>
            </div>

            <div className="row g-4">
              <div className="col-md-6">
                <SurfaceCard elevation="flat" padding="md" className="h-100 kk-surface-interactive">
                  <h3 className="h4 fw-bold text-danger mb-3">Catatan Manual &amp; Grup Chat</h3>
                  <ul className="list-unstyled d-flex flex-column gap-3 m-0 small text-secondary">
                    <li className="kk-compare-item d-flex align-items-start gap-2">
                      <IconX size={17} className="text-danger flex-shrink-0 mt-1" />
                      <span>Bendahara merasa canggung saat harus menagih berulang kali di grup pesan.</span>
                    </li>
                    <li className="kk-compare-item d-flex align-items-start gap-2">
                      <IconX size={17} className="text-danger flex-shrink-0 mt-1" />
                      <span>Screenshot bukti transfer mudah tenggelam tertumpuk obrolan harian.</span>
                    </li>
                    <li className="kk-compare-item d-flex align-items-start gap-2">
                      <IconX size={17} className="text-danger flex-shrink-0 mt-1" />
                      <span>Pembagian manual rawan salah hitung atau lupa mencatat siapa yang sudah bayar.</span>
                    </li>
                  </ul>
                </SurfaceCard>
              </div>

              <div className="col-md-6">
                <SurfaceCard elevation="flat" accentTop="brand" padding="md" className="h-100 kk-surface-interactive">
                  <h3 className="h4 fw-bold text-teal mb-3">Workspace KasKos</h3>
                  <ul className="list-unstyled d-flex flex-column gap-3 m-0 small text-dark">
                    <li className="kk-compare-item d-flex align-items-start gap-2">
                      <IconCheck size={17} className="text-teal flex-shrink-0 mt-1" />
                      <span>Status tagihan pribadi tampil objektif begitu penghuni membuka dashboard.</span>
                    </li>
                    <li className="kk-compare-item d-flex align-items-start gap-2">
                      <IconCheck size={17} className="text-teal flex-shrink-0 mt-1" />
                      <span>Bukti transfer anggota dan struk belanja koordinator tersimpan di tiap item pengeluaran.</span>
                    </li>
                    <li className="kk-compare-item d-flex align-items-start gap-2">
                      <IconCheck size={17} className="text-teal flex-shrink-0 mt-1" />
                      <span>Porsi tagihan dibagi otomatis ke seluruh anggota aktif dan progres pelunasan terpantau jelas.</span>
                    </li>
                  </ul>
                </SurfaceCard>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Pertanyaan Umum (Accordion Aksesibel) */}
        <section id="faq" className="py-5 py-lg-6 border-bottom" style={{ backgroundColor: "var(--kk-bg-surface)" }}>
          <div className="container-xl py-2" style={{ maxWidth: "820px" }}>
            <h2 className="h1 fw-bold text-dark mb-4">Pertanyaan yang sering diajukan</h2>

            <div className="d-flex flex-column gap-3">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="kk-surface kk-faq-item p-3 p-sm-4">
                  <summary className="fw-bold text-dark d-flex align-items-center justify-content-between gap-2">
                    <span>{item.q}</span>
                    <IconChevronDown size={18} className="text-secondary flex-shrink-0 kk-faq-chevron" />
                  </summary>
                  <p className="text-secondary small mt-2 mb-0 kk-faq-answer" style={{ lineHeight: 1.65 }}>
                    {item.a}
                  </p>
                </details>
              ))}
            </div>

            {/* Penutup Tenang & Jujur */}
            <div className="kk-surface-subtle p-4 p-md-5 mt-5 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div>
                <h2 className="h3 fw-bold text-dark mb-1">
                  Siap merapikan catatan kas kamar kos Anda?
                </h2>
                <p className="text-secondary small mb-0">
                  Buat akun baru atau masuk untuk mulai membuat grup kamar pertama Anda.
                </p>
              </div>
              <div className="d-flex gap-2 flex-shrink-0">
                <Link href="/register" className="btn btn-teal kk-btn kk-btn-md">
                  Buat Akun Gratis
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Nyata & Ringkas */}
      <footer className="kk-app-footer py-4">
        <div className="container-xl d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3 flex-wrap justify-content-center">
            <BrandLogo href="/" size={34} />
            <span>Pengelolaan kas dan tagihan patungan kamar kos.</span>
          </div>

          <div className="d-flex align-items-center gap-3 flex-wrap justify-content-center">
            <a href="#cara-kerja" className="text-secondary text-decoration-none kk-link-hover">
              Cara Kerja
            </a>
            <a href="#fitur" className="text-secondary text-decoration-none kk-link-hover">
              Fitur
            </a>
            <Link href="/login" className="text-secondary text-decoration-none kk-link-hover">
              Masuk
            </Link>
            <Link href="/register" className="text-secondary text-decoration-none kk-link-hover">
              Daftar
            </Link>
            <span>&copy; {new Date().getFullYear()} KasKos</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

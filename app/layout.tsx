import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import GlobalToast from "@/components/ui/ToastNotification";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0B7A5A",
};

export const metadata: Metadata = {
  title: "KasKos - Kelola Kas & Tagihan Patungan Anak Kos Tanpa Drama",
  description:
    "Aplikasi web micro-SaaS untuk mempermudah penghuni kos mengelola pengeluaran bersama, split bill otomatis, dan upload bukti transfer.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className={`${inter.className} antialiased`}>
        <GlobalToast />
        {children}
      </body>
    </html>
  );
}

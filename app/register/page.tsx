"use client";

import { useState } from "react";
import Link from "next/link";
import { signUpAction } from "@/app/actions/auth";
import { showToast, showLoading } from "@/components/ui/ToastNotification";
import AuthShell from "@/components/layout/AuthShell";
import { FormField } from "@/components/ui/FormField";
import { ActionButton } from "@/components/ui/ActionButton";
import {
  IconLock,
  IconMail,
  IconUser,
  IconPhone,
  IconEye,
  IconEyeOff,
} from "@tabler/icons-react";

interface RegisterErrors {
  full_name?: string | null;
  email?: string | null;
  password?: string | null;
}

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});

  function validateField(name: keyof RegisterErrors, value: string): string | null {
    const trimmed = value.trim();
    if (name === "full_name") {
      if (!trimmed) return "Nama lengkap wajib diisi.";
      return null;
    }
    if (name === "email") {
      if (!trimmed) return "Alamat email wajib diisi.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return "Format alamat email tidak valid.";
      }
      return null;
    }
    if (name === "password") {
      if (!value) return "Kata sandi wajib diisi.";
      if (value.length < 6) return "Kata sandi minimal 6 karakter.";
      return null;
    }
    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors: RegisterErrors = {
      full_name: validateField("full_name", fullName),
      email: validateField("email", email),
      password: validateField("password", password),
    };

    if (errors.full_name || errors.email || errors.password) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    showLoading(true);

    const formData = new FormData(event.currentTarget);
    const trimmedEmail = email.trim();

    // Simpan email & sandi sementara di localStorage agar otomatis terisi saat konfirmasi email
    if (typeof window !== "undefined" && trimmedEmail && password) {
      try {
        localStorage.setItem("kaskos_saved_auth", JSON.stringify({ email: trimmedEmail, password }));
      } catch {
        // ignore storage error
      }
    }

    try {
      const result = await signUpAction(formData);
      if (result && !result.success && result.error) {
        showLoading(false);
        setIsLoading(false);
        showToast("danger", result.error);
      } else if (result && result.success) {
        if (result.redirect) {
          showToast("success", "Pendaftaran berhasil! Membuka Dashboard...");
          window.location.href = result.redirect;
        } else {
          showLoading(false);
          setIsLoading(false);
          showToast(
            "success",
            result.message || "Pendaftaran berhasil! Silakan periksa email Anda atau langsung masuk."
          );
        }
      }
    } catch {
      showLoading(false);
      setIsLoading(false);
      showToast("danger", "Terjadi kendala saat mendaftar. Silakan coba kembali beberapa saat lagi.");
    }
  }

  return (
    <AuthShell
      maxWidth="480px"
      tagline="Mulai kelola uang patungan kos tanpa selisih dan tanpa drama"
      title="Buat Akun Baru"
      subtitle="Gratis digunakan untuk seluruh penghuni kamar kos dan kontrakan"
      securityNote="Data akun Anda dikelola aman melalui Supabase Auth"
      footer={
        <>
          Sudah punya akun sebelumnya?{" "}
          <Link href="/login" className="text-teal fw-semibold text-decoration-none">
            Masuk di sini
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate autoComplete="on">
        <FormField
          id="register-full-name"
          label="Nama Lengkap"
          required
          error={fieldErrors.full_name}
          reserveFeedbackSpace
          className="mb-2"
        >
          <div
            className={`input-group input-group-flat ${
              fieldErrors.full_name ? "border-danger" : ""
            }`}
          >
            <span className="input-group-text ps-3">
              <IconUser size={18} />
            </span>
            <input
              id="register-full-name"
              type="text"
              name="full_name"
              required
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.full_name) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    full_name: validateField("full_name", e.target.value),
                  }));
                }
              }}
              onBlur={(e) =>
                setFieldErrors((prev) => ({
                  ...prev,
                  full_name: validateField("full_name", e.target.value),
                }))
              }
              aria-invalid={Boolean(fieldErrors.full_name)}
              aria-describedby={fieldErrors.full_name ? "register-full-name-error" : undefined}
              className="form-control"
              placeholder="Contoh: Budi Santoso"
              autoComplete="name"
            />
          </div>
        </FormField>

        <FormField
          id="register-phone"
          label="Nomor WhatsApp / HP"
          rightLabel={<span className="text-muted small">Opsional</span>}
          hint="Memudahkan teman sekamar menghubungi Anda terkait tagihan."
        >
          <div className="input-group input-group-flat">
            <span className="input-group-text ps-3">
              <IconPhone size={18} />
            </span>
            <input
              id="register-phone"
              type="tel"
              name="phone_number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="form-control"
              placeholder="Contoh: 081234567890"
              autoComplete="tel"
            />
          </div>
        </FormField>

        <FormField
          id="register-email"
          label="Alamat Email"
          required
          error={fieldErrors.email}
          reserveFeedbackSpace
          className="mb-2"
        >
          <div className={`input-group input-group-flat ${fieldErrors.email ? "border-danger" : ""}`}>
            <span className="input-group-text ps-3">
              <IconMail size={18} />
            </span>
            <input
              id="register-email"
              type="email"
              name="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validateField("email", e.target.value),
                  }));
                }
              }}
              onBlur={(e) =>
                setFieldErrors((prev) => ({
                  ...prev,
                  email: validateField("email", e.target.value),
                }))
              }
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
              className="form-control"
              placeholder="nama@email.com"
              autoComplete="email"
            />
          </div>
        </FormField>

        <FormField
          id="register-password"
          label="Kata Sandi"
          required
          error={fieldErrors.password}
          hint="Minimal 6 karakter."
          reserveFeedbackSpace
          className="mb-3"
        >
          <div
            className={`input-group input-group-flat ${fieldErrors.password ? "border-danger" : ""}`}
          >
            <span className="input-group-text ps-3">
              <IconLock size={18} />
            </span>
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              name="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    password: validateField("password", e.target.value),
                  }));
                }
              }}
              onBlur={(e) =>
                setFieldErrors((prev) => ({
                  ...prev,
                  password: validateField("password", e.target.value),
                }))
              }
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "register-password-error" : "register-password-hint"
              }
              className="form-control"
              placeholder="Minimal 6 karakter"
              autoComplete="new-password"
            />
            <span className="input-group-text pe-3">
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="btn btn-link link-secondary p-0 text-muted"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                title={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
              </button>
            </span>
          </div>
        </FormField>

        <ActionButton
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          isLoading={isLoading}
          loadingText="Mendaftarkan Akun Anda..."
        >
          Daftar Sekarang
        </ActionButton>
      </form>
    </AuthShell>
  );
}

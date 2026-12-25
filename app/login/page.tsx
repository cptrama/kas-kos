"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { signInAction } from "@/app/actions/auth";
import { showToast, showLoading } from "@/components/ui/ToastNotification";
import AuthShell from "@/components/layout/AuthShell";
import { FormField } from "@/components/ui/FormField";
import { ActionButton } from "@/components/ui/ActionButton";
import { IconLock, IconMail, IconEye, IconEyeOff } from "@tabler/icons-react";

interface LoginErrors {
  email?: string | null;
  password?: string | null;
}

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedAuthStr = localStorage.getItem("kaskos_saved_auth");
      if (savedAuthStr) {
        const saved = JSON.parse(savedAuthStr);
        if (saved?.email) setEmail(saved.email);
        if (saved?.password) setPassword(saved.password);
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get("confirmed") === "true") {
        showToast(
          "success",
          "Email Anda berhasil dikonfirmasi! Email dan kata sandi telah terisi otomatis. Silakan klik Masuk ke Dashboard."
        );
      }
    } catch {
      // ignore
    }
  }, []);

  function validateField(name: keyof LoginErrors, value: string): string | null {
    const trimmed = value.trim();
    if (name === "email") {
      if (!trimmed) return "Email atau username wajib diisi.";
      return null;
    }
    if (name === "password") {
      if (!value) return "Kata sandi wajib diisi.";
      return null;
    }
    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const emailErr = validateField("email", email);
    const passwordErr = validateField("password", password);
    if (emailErr || passwordErr) {
      setFieldErrors({ email: emailErr, password: passwordErr });
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    showLoading(true);

    const formData = new FormData(event.currentTarget);
    try {
      const result = await signInAction(formData);
      if (result && !result.success && result.error) {
        showLoading(false);
        setIsLoading(false);
        showToast("danger", result.error);
      } else if (result && result.success) {
        try {
          localStorage.removeItem("kaskos_saved_auth");
        } catch {}
        showToast("success", "Login berhasil! Membuka Dashboard...");
        window.location.href = result.redirect || "/dashboard";
      }
    } catch {
      showLoading(false);
      setIsLoading(false);
      showToast(
        "danger",
        "Terjadi kendala saat mencoba masuk. Silakan periksa kembali email dan kata sandi Anda."
      );
    }
  }

  return (
    <AuthShell
      tagline="Kelola kas dan tagihan kamar kos dengan transparan"
      title="Masuk ke Akun KasKos"
      subtitle="Masukkan email atau username akun Anda untuk melanjutkan"
      securityNote="Autentikasi sesi dikelola oleh Supabase Auth"
      footer={
        <>
          Belum punya akun kamar kos?{" "}
          <Link href="/register" className="text-teal fw-semibold text-decoration-none">
            Daftar di sini
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate autoComplete="on">
        <FormField
          id="login-email"
          label="Alamat Email atau Username"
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
              id="login-email"
              type="text"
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
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              className="form-control"
              placeholder="Email atau username"
              autoComplete="username"
            />
          </div>
        </FormField>

        <FormField
          id="login-password"
          label="Kata Sandi"
          required
          error={fieldErrors.password}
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
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              required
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
              aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
              className="form-control"
              placeholder="Kata sandi"
              autoComplete="current-password"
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
          loadingText="Memverifikasi & Membuka Dashboard..."
        >
          Masuk ke Dashboard
        </ActionButton>
      </form>
    </AuthShell>
  );
}

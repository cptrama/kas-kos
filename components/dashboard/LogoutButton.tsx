"use client";

import { useState } from "react";
import { signOutAction } from "@/app/actions/auth";
import { showToast, showLoading } from "@/components/ui/ToastNotification";
import { IconLogout } from "@tabler/icons-react";

export default function LogoutButton() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    showLoading(true);
    showToast("info", "Sedang keluar dari akun...");

    try {
      await signOutAction();
      window.location.href = "/login";
    } catch {
      window.location.href = "/login";
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="btn btn-outline-danger kk-btn kk-btn-compact d-inline-flex align-items-center gap-1"
      title="Keluar dari akun Anda"
      aria-label="Keluar dari akun"
    >
      {isLoggingOut ? (
        <>
          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
          <span className="d-none d-sm-inline">Keluar...</span>
        </>
      ) : (
        <>
          <IconLogout size={16} />
          <span className="d-none d-sm-inline">Keluar</span>
        </>
      )}
    </button>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";

export function AdminLoginClient({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok) {
        setError(data.error ?? "Login gagal.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Gagal menghubungi server otentikasi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-masthead text-masthead-ink flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-ui border border-masthead-rule bg-masthead-2 p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-masthead-rule pb-4">
          <div className="flex items-center rounded-ui bg-masthead-ink px-2.5 py-1 border border-masthead-rule">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nginfoyuk-logo.png"
              alt="Nginfoyuk"
              width={136}
              height={34}
              className="h-7 w-auto object-contain"
            />
          </div>
          <span className="rounded-ui bg-mark px-2.5 py-0.5 text-xs font-bold text-mark-ink">
            ADMIN STUDIO
          </span>
        </div>

        <div>
          <h1 className="text-xl font-bold text-masthead-ink flex items-center gap-2">
            <Lock className="h-5 w-5 text-accent-2" aria-hidden="true" />
            <span>Masuk ke Panel Admin</span>
          </h1>
          <p className="mt-1 text-xs text-masthead-muted">
            Area terpisah khusus redaksi &amp; administrator untuk mengelola seluruh konten, menu, iklan, widget, dan komentar Nginfoyuk.
          </p>
        </div>

        {!configured ? (
          <div className="rounded-ui border border-mark bg-masthead p-3 text-xs text-masthead-ink">
            Variabel lingkungan server (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`) belum diatur.
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="rounded-ui border border-mark bg-masthead p-3 text-xs font-medium text-masthead-ink"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-user" className="mb-1.5 block text-xs font-bold text-masthead-ink">
              Nama Pengguna Admin
            </label>
            <input
              id="admin-user"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="h-11 w-full rounded-ui border border-masthead-rule bg-masthead px-3 text-sm text-masthead-ink focus:border-accent-2 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="mb-1.5 block text-xs font-bold text-masthead-ink">
              Kata Sandi
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi admin"
              className="h-11 w-full rounded-ui border border-masthead-rule bg-masthead px-3 text-sm text-masthead-ink focus:border-accent-2 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !configured}
            className="min-h-[44px] w-full rounded-ui bg-field py-2.5 text-sm font-bold text-field-ink hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Memverifikasi sesi…" : "Masuk ke Dasbor Admin"}
          </button>
        </form>

        <div className="flex items-center justify-between border-t border-masthead-rule pt-4 text-xs text-masthead-muted">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-accent-2" aria-hidden="true" />
            <span>Sesi HttpOnly HMAC-SHA256</span>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-accent-2 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Halaman Pengunjung</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

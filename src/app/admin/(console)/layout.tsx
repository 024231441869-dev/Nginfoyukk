import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { getAdminSession } from "@/lib/admin-auth";

async function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return <AdminShell username={session.username}>{children}</AdminShell>;
}

export default function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<NginfoyukLoadingScreen label="Memverifikasi sesi admin Nginfoyuk…" />}>
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}

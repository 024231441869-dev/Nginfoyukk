import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { getAdminSession, isAdminAuthConfigured } from "@/lib/admin-auth";

async function AdminLoginGate() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }
  return <AdminLoginClient configured={isAdminAuthConfigured()} />;
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<NginfoyukLoadingScreen label="Menyiapkan login admin Nginfoyuk…" />}>
      <AdminLoginGate />
    </Suspense>
  );
}

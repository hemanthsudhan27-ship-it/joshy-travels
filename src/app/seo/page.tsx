import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/auth";
import DeveloperSeoConsole from "@/components/seo/DeveloperSeoConsole";

async function AuthenticatedSeoGate() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login?next=/seo");
  }

  return <DeveloperSeoConsole />;
}

export default function DeveloperSeoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AuthenticatedSeoGate />
    </Suspense>
  );
}

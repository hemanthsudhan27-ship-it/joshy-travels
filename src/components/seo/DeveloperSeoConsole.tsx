"use client";

import Image from "next/image";
import Link from "next/link";
import { ExternalLink, LayoutDashboard, LogOut, Shield } from "lucide-react";
import SeoManagerTab from "@/components/admin/SeoManagerTab";
import { createClient } from "@/utils/supabase/client";

export default function DeveloperSeoConsole() {
  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (e) {
      console.warn("Sign out error:", e);
    }
    window.location.href = "/admin/login?next=/seo";
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans">
      <header className="bg-zinc-950 border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 border border-gold/50"
            >
              <Image
                src="/images/logo.png"
                alt="Joshy Travels"
                width={44}
                height={44}
                priority
                className="object-contain"
              />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading font-bold text-lg text-white">
                  Joshy Travels
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded bg-gold/15 text-gold font-semibold border border-gold/30">
                  <Shield className="w-3 h-3" />
                  Developer SEO Console
                </span>
              </div>
              <p className="text-[11px] text-white/50">
                Restricted Technical SEO, Structured Data, Sitemap &amp; Local Presence Controls (`/seo`)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/15 text-white/80 hover:text-gold hover:border-gold/40 text-xs font-medium transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>CMS Console</span>
            </Link>

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/15 text-white/80 hover:text-gold hover:border-gold/40 text-xs font-medium transition-colors"
            >
              <span>Live Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-950/30 border border-red-500/30 text-red-200 hover:bg-red-900/40 hover:text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1500px] w-full mx-auto px-4 sm:px-8 py-8 lg:py-10">
        <SeoManagerTab />
      </main>

      <footer className="border-t border-white/5 py-4 px-6 text-center text-[11px] text-[#737373] uppercase tracking-widest bg-zinc-950">
        Joshy Travels Developer SEO Console • Protected by Admin Credentials
      </footer>
    </div>
  );
}

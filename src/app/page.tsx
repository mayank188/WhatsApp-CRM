"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getStoredSession, isSessionExpired } from "@/lib/services/auth";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    const stored = getStoredSession();
    router.replace(stored && !isSessionExpired(stored) ? "/inbox" : "/login");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        <p className="text-sm text-text-muted">Opening your workspace…</p>
      </div>
    </div>
  );
}

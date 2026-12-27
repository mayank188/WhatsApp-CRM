"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStoredSession, isSessionExpired } from "@/lib/services/auth";
import { Skeleton } from "@/components/ui/skeleton";

export default function RootPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Check for existing session without making an API call initially
    // This avoids a flash of unauthenticated content on page load
    const stored = getStoredSession();
    if (stored && !isSessionExpired(stored)) {
      setIsAuthenticated(true);
      setChecking(false);
      router.push("/dashboard");
      return;
    }

    // If no valid stored session, redirect to login
    setChecking(false);
    router.push("/login");
  }, [router]);

  if (checking) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          <p className="text-sm text-text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  return null;
}

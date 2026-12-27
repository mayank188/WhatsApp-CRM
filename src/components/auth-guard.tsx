"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export function AuthGuard({
  children,
  fallback,
  redirectTo = "/login",
}: AuthGuardProps) {
  const { session, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!isLoading && (!isAuthenticated || !session)) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, isLoading, redirectTo, router, session]);

  // While loading, show skeleton or fallback
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        {fallback ?? (
          <div className="space-y-4">
            <div className="h-8 w-32 rounded-md bg-surface animate-skeleton" />
            <div className="h-4 w-1/2 rounded-md bg-surface animate-skeleton" />
          </div>
        )}
      </div>
    );
  }

  // If not authenticated, redirect
  if (!isAuthenticated || !session) {
    return null;
  }

  return <>{children}</>;
}

export function GuestGuard({
  children,
  redirectTo = "/dashboard",
}: AuthGuardProps) {
  const { session, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-32 rounded-md bg-surface animate-skeleton" />
      </div>
    );
  }

  // If authenticated, redirect away from auth pages
  if (isAuthenticated && session) {
    return null;
  }

  return <>{children}</>;
}

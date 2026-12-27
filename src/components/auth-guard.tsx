"use client";

import * as React from "react";
import { useAuth } from "@/contexts/auth-context";
import { Skeleton } from "@/components/ui/skeleton";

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
    // In a real implementation, this would use router.replace
    // For now, we render null and let the layout handle the redirect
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

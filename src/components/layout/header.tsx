"use client";

import { useState } from "react";
import { Menu, ChevronDown, Settings, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

interface HeaderProps {
  title: string;
  breadcrumb: string[];
  onMenuToggle: () => void;
}

export function Header({ title, breadcrumb, onMenuToggle }: HeaderProps) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const router = useRouter();
  const { session, logout } = useAuth();
  const { toast } = useToast();
  const userName = session?.user?.name || session?.business?.name || "Workspace";
  const initials = userName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "W";

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      toast({
        title: "Sign out failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <header className="sticky top-0 z-[200] flex h-[64px] shrink-0 items-center justify-between border-b border-border bg-surface/95 px-3 backdrop-blur sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          aria-label="Toggle navigation"
          className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-hover md:inline-flex"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-text sm:text-base">{title}</h1>
          {breadcrumb.length > 0 && (
            <div className="hidden items-center gap-1 text-[11px] text-text-muted sm:flex">
              <span>Nexvora</span>
              {breadcrumb.map((crumb) => <span key={crumb} className="before:mx-1 before:content-['/']">{crumb}</span>)}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle />
        <div className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={userMenuOpen}
            onClick={() => setUserMenuOpen((open) => !open)}
            className="flex min-h-10 items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-2 transition-colors hover:bg-surface-hover"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">{initials}</span>
            <span className="hidden max-w-32 truncate text-xs font-medium text-text sm:inline">{userName}</span>
            <ChevronDown className={cn("h-3.5 w-3.5 text-text-muted transition-transform", userMenuOpen && "rotate-180")} />
          </button>
          {userMenuOpen && (
            <>
              <button type="button" aria-label="Close account menu" className="fixed inset-0 z-10 cursor-default" onClick={() => setUserMenuOpen(false)} />
              <div role="menu" className="absolute right-0 top-full z-20 mt-2 w-48 rounded-xl border border-border bg-surface p-1.5 shadow-xl">
                <div className="border-b border-border px-3 py-2">
                  <p className="truncate text-xs font-semibold text-text">{userName}</p>
                  {session?.user?.email && <p className="truncate text-[11px] text-text-muted">{session.user.email}</p>}
                </div>
                <Link href="/settings" role="menuitem" onClick={() => setUserMenuOpen(false)} className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-text-muted hover:bg-surface-hover hover:text-text">
                  <Settings className="h-4 w-4" /> Settings
                </Link>
                <button type="button" role="menuitem" onClick={handleSignOut} className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-sm text-danger hover:bg-danger/5">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

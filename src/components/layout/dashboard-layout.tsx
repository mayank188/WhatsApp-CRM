"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { AuthGuard } from "@/components/auth-guard";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
  breadcrumb?: string[];
}

export function DashboardLayout({ children, title, breadcrumb = [] }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();
  const isInbox = pathname === "/inbox";

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
        setSidebarCollapsed(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <AuthGuard redirectTo="/login">
      <div className="flex h-[100dvh] min-h-0 overflow-hidden bg-background">
        <Sidebar
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
          isCollapsed={sidebarCollapsed}
        />
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <Header
            title={title}
            breadcrumb={breadcrumb}
            onMenuToggle={() => {
              if (window.innerWidth < 768) {
                setSidebarOpen((open) => !open);
              } else {
                setSidebarCollapsed((collapsed) => !collapsed);
              }
            }}
          />
          {!isInbox && (
            <div className="flex shrink-0 items-center gap-2 border-b border-border bg-surface px-4 py-2 text-[11px] text-text-muted sm:px-6">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
              Demo workspace: some CRM modules use browser-local sample data. Live WhatsApp delivery and Meta template approval require a connected Cloud API backend.
            </div>
          )}
          <main className={isInbox ? "min-h-0 flex-1 overflow-hidden" : "min-h-0 flex-1 overflow-y-auto bg-background p-4 sm:p-6 lg:p-8"}>
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}

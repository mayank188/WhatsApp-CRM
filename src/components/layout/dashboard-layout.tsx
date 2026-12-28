"use client";

import { useState, useEffect } from "react";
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

  // On desktop, start with sidebar open and expanded; on mobile, closed drawer
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => {
        if (window.innerWidth >= 768) {
          setSidebarOpen(true);
          setSidebarCollapsed(false);
        } else {
          setSidebarOpen(false);
          setSidebarCollapsed(false);
        }
      };
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  return (
    <AuthGuard redirectTo="/login">
      <div className="flex h-screen bg-background">
        <Sidebar
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
          isCollapsed={sidebarCollapsed}
        />
        <div className="flex-1 flex flex-col relative min-h-0">
          <Header
            title={title}
            breadcrumb={breadcrumb}
            onMenuToggle={() => {
              if (typeof window !== "undefined" && window.innerWidth < 768) {
                setSidebarOpen(!sidebarOpen);
              } else {
                setSidebarCollapsed(!sidebarCollapsed);
              }
            }}
          />
          <div className="border-b border-amber-200 bg-amber-50 px-6 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
            Demo mode: several CRM modules save changes only in this browser. Live WhatsApp delivery, template approval, and campaign sending require a connected Meta WhatsApp Cloud API backend.
          </div>
          <main className="flex-1 overflow-y-auto bg-background p-6 md:p-8">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}

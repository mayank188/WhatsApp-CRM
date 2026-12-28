"use client";

import {
  MessageCircle,
  LayoutDashboard,
  Users,
  CalendarDays,
  FileText,
  Megaphone,
  Bot,
  Settings,
  LifeBuoy,
  LogOut,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/components/ui/use-toast";

const navItems = [
  { name: "Inbox", href: "/inbox", icon: MessageCircle, group: "WORKSPACE" },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, group: "WORKSPACE" },
  { name: "Contacts", href: "/contacts", icon: Users, group: "WORKSPACE" },
  { name: "Bookings", href: "/bookings", icon: CalendarDays, group: "WORKSPACE" },
  { name: "Templates", href: "/templates", icon: FileText, group: "CAMPAIGNS" },
  { name: "Broadcasts", href: "/broadcasts", icon: Megaphone, group: "CAMPAIGNS" },
  { name: "Bot Builder", href: "/bot-builder", icon: Bot, group: "AUTOMATION", placeholder: true },
  { name: "Workflows", href: "/workflows", icon: Bot, group: "AUTOMATION", placeholder: true },
  { name: "Settings", href: "/settings", icon: Settings, group: "BOTTOM" },
  { name: "Help & Support", href: "/help", icon: LifeBuoy, group: "BOTTOM", placeholder: true },
];

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isCollapsed: boolean;
}

export function Sidebar({ isOpen, setIsOpen, isCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      await logout();
      router.replace("/login");
    } catch (err) {
      toast({
        title: "Sign out failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[300] flex w-72 shrink-0 flex-col border-r border-border bg-surface shadow-xl transition-[width,transform] duration-200 ease-out md:relative md:translate-x-0 md:shadow-none",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "md:w-[76px]" : "md:w-[248px]",
        )}
      >
        <div className={cn("flex h-[72px] shrink-0 items-center gap-3 border-b border-border px-5", isCollapsed && "md:justify-center md:px-2")}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-bold text-white shadow-sm">N</div>
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-[0.12em] text-text">NEXVORA</p>
              <p className="text-xs text-text-muted">Shared WhatsApp inbox</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="ml-auto rounded-lg p-2 text-text-muted hover:bg-surface-hover md:hidden"
            aria-label="Close navigation"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {["WORKSPACE", "CAMPAIGNS", "AUTOMATION", "BOTTOM"].map((group) => {
            const items = navItems.filter((item) => item.group === group);
            if (!items.length) return null;
            return (
              <div key={group} className={cn(group === "BOTTOM" && "border-t border-border pt-4")}>
                {!isCollapsed && group !== "BOTTOM" && (
                  <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.16em] text-text-light">{group}</p>
                )}
                <div className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href || pathname.startsWith(item.href + "/");
                    const classes = cn(
                      "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                      isCollapsed && "md:justify-center md:px-0",
                      active ? "bg-primary/10 text-primary" : "text-text-muted hover:bg-surface-hover hover:text-text",
                      item.placeholder && "cursor-not-allowed opacity-50",
                    );
                    if (item.placeholder) {
                      return (
                        <div key={item.name} title={isCollapsed ? item.name + " — coming soon" : item.name} aria-disabled="true" className={classes}>
                          <Icon className="h-[18px] w-[18px] shrink-0" />
                          {!isCollapsed && <><span>{item.name}</span><span className="ml-auto text-[9px] font-semibold uppercase tracking-wider">Soon</span></>}
                        </div>
                      );
                    }
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        title={isCollapsed ? item.name : undefined}
                        aria-current={active ? "page" : undefined}
                        className={classes}
                      >
                        <Icon className="h-[18px] w-[18px] shrink-0" />
                        {!isCollapsed && <span>{item.name}</span>}
                        {!isCollapsed && active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className={cn("shrink-0 border-t border-border p-3", isCollapsed && "md:px-2")}>
          <button
            type="button"
            onClick={handleSignOut}
            title={isCollapsed ? "Sign out" : undefined}
            className={cn("flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-text-muted transition-colors hover:bg-danger/5 hover:text-danger", isCollapsed && "md:justify-center md:px-0")}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {!isCollapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[290] bg-slate-950/40 backdrop-blur-[1px] md:hidden"
        />
      )}
    </>
  );
}

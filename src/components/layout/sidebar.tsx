"use client";

import {
  LayoutDashboard,
  Mail,
  Users,
  Calendar,
  FileText,
  Share2,
  Bot,
  Settings,
  LifeBuoy,
  User,
  ChevronRight,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/components/ui/use-toast";

const navItems = [
  // MAIN
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, group: "MAIN" },
  { name: "Inbox", href: "/inbox", icon: Mail, group: "MAIN" },
  { name: "Contacts", href: "/contacts", icon: Users, group: "MAIN" },
  { name: "Bookings", href: "/bookings", icon: Calendar, group: "MAIN" },

  // MARKETING
  { name: "Templates", href: "/templates", icon: FileText, group: "MARKETING" },
  { name: "Broadcasts", href: "/broadcasts", icon: Share2, group: "MARKETING" },

  // AUTOMATION (placeholders - owned by teammate)
  { name: "Bot Builder", href: "/bot-builder", icon: Bot, group: "AUTOMATION", placeholder: true },
  { name: "Workflows", href: "/workflows", icon: Bot, group: "AUTOMATION", placeholder: true },

  // Bottom section
  { name: "Settings", href: "/settings", icon: Settings, group: "BOTTOM" },
  { name: "Help & Support", href: "/help", icon: LifeBuoy, group: "BOTTOM", placeholder: true },
  { name: "User Profile", href: "/settings", icon: User, group: "BOTTOM" },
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

  const handleSignOut = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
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
    <aside
      className={cn(
        "fixed left-0 top-0 h-full z-[300] border-r border-border bg-surface transform transition-transform duration-300 ease-in-out",
        // Desktop: always visible, md:translate-x-0
        // Mobile: hidden by default, slides in when isOpen
        isOpen ? "translate-x-0" : "-translate-x-full",
        "md:relative md:translate-x-0 md:w-64 md:shadow-sm",
      )}
    >
      <div className="flex flex-col h-full">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-border bg-surface">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-lg shadow-sm">
            N
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight text-text">NEXVORA</span>
            <span className="text-xs text-text-muted leading-tight">WhatsApp CRM</span>
          </div>
          {/* Mobile-only brand toggle button */}
          {!isOpen && (
            <button
              onClick={() => setIsOpen(true)}
              className="ml-auto p-2.5 rounded-md hover:bg-surface-hover text-text-muted transition-colors md:hidden"
              aria-label="Open sidebar"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {["MAIN", "MARKETING", "AUTOMATION", "BOTTOM"].map((group) => {
            const groupItems = navItems.filter((i) => i.group === group);
            if (groupItems.length === 0) return null;

            const isBottom = group === "BOTTOM";

            return (
              <div key={group} className={cn("mb-3", isBottom ? "pt-4 border-t border-border/50 mt-2" : "")}>
                {!isBottom && (
                  <h3 className="px-3 text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2">
                    {group.charAt(0) + group.slice(1).toLowerCase()}
                  </h3>
                )}
                {groupItems.map((item) => (
                  <NavItem key={item.name} item={item} pathname={pathname} isCollapsed={isCollapsed} />
                ))}
              </div>
            );
          })}
        </nav>

        {/* Bottom spacer + Sign Out */}
        <div className="flex-shrink-0 p-4 border-t border-border/50">
          <NavItem
            item={{
              name: "Sign Out",
              href: "/login",
              icon: LogOut,
              group: "BOTTOM",
              isDestructive: true,
            }}
            pathname={pathname}
            isCollapsed={isCollapsed}
            onClick={handleSignOut}
          />
        </div>
      </div>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[250] bg-black/40 backdrop-blur-sm md:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}
    </aside>
  );
}

interface NavItemProps {
  item: {
    name: string;
    href: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    group: string;
    placeholder?: boolean;
    isDestructive?: boolean;
  };
  pathname: string;
  isCollapsed: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

function NavItem({ item, pathname, isCollapsed, onClick }: NavItemProps) {
  const Icon = item.icon;
  const isActive = pathname === item.href;
  const isDestructive = item.isDestructive;
  const isPlaceholder = item.placeholder;

  if (isPlaceholder) {
    return (
      <div className="px-3 py-2.5 rounded-lg text-xs font-medium text-text-muted flex items-center gap-3 opacity-60 select-none cursor-default">
        <Icon className="w-4 h-4 shrink-0 opacity-60" />
        <span>{item.name}</span>
        <span className="ml-auto text-[10px] uppercase tracking-wider opacity-50 font-medium">
          Coming soon
        </span>
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
        isActive
          ? "bg-primary/10 text-primary border-r-2 border-primary"
          : isDestructive
            ? "text-text-muted hover:bg-danger/5 hover:text-danger border-r-2 border-transparent"
            : "text-text-muted hover:bg-surface-hover hover:text-text border-r-2 border-transparent",
      )}
    >
      <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-primary" : "text-text-muted")} />
      {!isCollapsed && <span>{item.name}</span>}
      {isCollapsed && (
        <span className="absolute left-14 w-32 overflow-hidden whitespace-nowrap text-ellipsis">
          {item.name}
        </span>
      )}
    </Link>
  );
}

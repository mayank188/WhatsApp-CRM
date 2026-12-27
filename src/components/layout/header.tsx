"use client";

import { useState } from "react";
import { Search, Bell, Menu, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface HeaderProps {
  title: string;
  breadcrumb: string[];
  onMenuToggle: () => void;
  userName?: string;
  userAvatar?: string;
}

export function Header({ title, breadcrumb, onMenuToggle, userName = "Sarah Chen", userAvatar }: HeaderProps) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const router = useRouter();

  return (
    <header className="sticky top-0 z-[200] border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/90">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left: Menu toggle + Title */}
        <div className="flex items-center gap-4">
          <button onClick={onMenuToggle} className="rounded-md p-2 hover:bg-surface-hover md:hidden text-text-muted transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden md:flex flex-col">
            <h1 className="text-lg font-semibold text-text">{title}</h1>
            {breadcrumb.length > 0 && (
              <div className="flex items-center gap-1 text-xs text-text-muted">
                <span className="font-medium">Nexvora</span>
                {breadcrumb.map((crumb, i) => (
                  <span key={crumb} className="flex items-center gap-1">
                    <ChevronRight2 className="w-3 h-3" />
                    {crumb}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Global Search */}
        <div className="hidden lg:flex flex-1 max-w-[440px]">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
            <input
              type="text"
              placeholder="Search conversations, contacts, templates..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-surface text-sm focus:outline-none focus:ring-1 focus:ring-border-focus focus:border-border-focus transition-all"
            />
          </div>
        </div>

        {/* Right: Theme toggle + Notifications + User */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          <button className="relative p-2.5 rounded-md hover:bg-surface-hover text-text-muted transition-colors">
            <Bell className="w-5 h-5" />
          </button>

          <div className="relative" onClick={(e) => { e.stopPropagation(); setUserMenuOpen(!userMenuOpen); }}>
            <button className="flex items-center gap-2 rounded-full p-1 hover:bg-surface-hover transition-colors">
              {userAvatar ? (
                <Image src={userAvatar} alt="User avatar" className="w-8 h-8 rounded-full" width={32} height={32} />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-sm">
                  {userName.charAt(0)}
                </div>
              )}
            </button>
            {userMenuOpen && (
              <DropdownMenu
                open={userMenuOpen}
                onOpenChange={setUserMenuOpen}
                trigger={<span />}
                items={[
                  { label: "Profile", icon: <User2 className="w-4 h-4" />, onClick: () => { setUserMenuOpen(false); router.push("/settings"); } },
                  { label: "Settings", icon: <Settings2 className="w-4 h-4" />, onClick: () => { setUserMenuOpen(false); router.push("/settings"); } },
                  { separator: true },
                  { label: "Help & Support", icon: <LifeBuoy2 className="w-4 h-4 text-text-muted opacity-60" />, onClick: () => { setUserMenuOpen(false); } },
                  { separator: true },
                  { label: "Sign out", icon: <LogOut2 className="w-4 h-4" />, onClick: () => { setUserMenuOpen(false); router.push("/login"); } },
                ]}
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function ChevronRight2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function Settings2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 14.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1-1.51V12a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06-.06a1.65 1.65 0 0 0 1.82.33A1.65 1.65 0 0 0 22 16.1v-.09a2 2 0 0 1-2-2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 20 9.6a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82-.33l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33 1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09A1.65 1.65 0 0 0 15 7.6a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-.33 1.82V12a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33z" />
    </svg>
  );
}

function User2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function LifeBuoy2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M4.93 4.93l1.41 1.41" />
      <path d="M17.66 17.66l1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="M4.93 19.07l1.41-1.41" />
      <path d="M17.66 6.34l1.41-1.41" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
    </svg>
  );
}

function LogOut2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

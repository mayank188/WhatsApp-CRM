"use client";

import { ThemeProvider } from "@/components/ui/theme-provider";
import { AuthProvider } from "@/contexts/auth-context";
import { ToastContainer } from "@/components/ui/toast";

export function ClientProvider({
  children,
}: React.PropsWithChildren<{ children: React.ReactNode }>) {
  return (
    <ThemeProvider defaultTheme="light">
      <AuthProvider>
        {children}
        <ToastContainer />
      </AuthProvider>
    </ThemeProvider>
  );
}

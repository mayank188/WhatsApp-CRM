import type { Metadata } from "next";
import "./globals.css";
import { ClientProvider } from "@/components/providers";

export const metadata: Metadata = {
  title: "Nexvora CRM",
  description: "Premium WhatsApp CRM for growing businesses",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-background text-text">
        <ClientProvider>{children}</ClientProvider>
      </body>
    </html>
  );
}

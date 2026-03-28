"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const DASHBOARD_PATHS = ["/event-types", "/availability", "/bookings", "/settings"];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const isDashboardPage = DASHBOARD_PATHS.some(path => pathname.startsWith(path)) || pathname === "/";
  
  if (!isDashboardPage) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="flex min-h-screen w-full bg-background font-sans selection:bg-white/10 selection:text-white">
      <Sidebar />
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        <main className="flex-1 p-0">
          <div className="mx-auto w-full max-w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

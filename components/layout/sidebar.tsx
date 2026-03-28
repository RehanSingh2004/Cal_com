"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Calendar, 
  Clock, 
  Link as LinkIcon, 
  Users, 
  Grid3X3, 
  Shuffle, 
  Zap, 
  BarChart3,
  ExternalLink,
  Gift,
  Settings,
  Search,
  ChevronDown
} from "lucide-react";

import { cn } from "@/lib/utils";

const mainNavigation = [
  { name: "Event types", href: "/event-types", icon: LinkIcon },
  { name: "Bookings", href: "/bookings", icon: Clock },
  { name: "Availability", href: "/availability", icon: Calendar },
  { name: "Teams", href: "/teams", icon: Users },
  { name: "Apps", href: "/apps", icon: Grid3X3 },
  { name: "Routing", href: "/routing", icon: Shuffle },
  { name: "Workflows", href: "/workflows", icon: Zap },
  { name: "Insights", href: "/insights", icon: BarChart3 },
];

const bottomNavigation = [
  { name: "View public page", href: "/rehan-singh-z2c54k", icon: ExternalLink },
  { 
    name: "Copy public page link", 
    href: "#", 
    icon: LinkIcon, 
    onClick: () => {
      if (typeof window !== "undefined") {
        const url = `${window.location.origin}/rehan-singh-z2c54k`;
        navigator.clipboard.writeText(url);
        alert("Copied to clipboard!");
      }
    } 
  },
  { name: "Refer and earn", href: "/refer", icon: Gift },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="hidden border-r border-border bg-background md:block w-64 fixed inset-y-0 z-50">
      <div className="flex h-full flex-col">
        <div className="flex h-14 items-center justify-between px-4">
          <button className="flex items-center gap-2 hover:bg-secondary/50 p-1 rounded-md transition-colors">
            <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white">
              RS
            </div>
            <span className="text-sm font-semibold truncate">Rehan Singh</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          <button className="p-1 hover:bg-secondary/50 rounded-md transition-colors text-muted-foreground">
            <Search className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto py-2">
          <nav className="grid items-start px-2 text-sm font-medium space-y-0.5">
            {mainNavigation.map((item) => {
              const isActive = pathname === item.href || (pathname === "/" && item.href === "/event-types");
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-3 py-1.5 transition-all",
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-muted-foreground hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-border py-4 px-2 space-y-0.5">
          {bottomNavigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={item.onClick}
              className="flex items-center gap-2.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-white/5 hover:text-white transition-all"
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          ))}
          <div className="px-3 py-1 text-[10px] text-muted-foreground pt-2">
            © 2026 Cal.com, Inc. v4.3.7-h-ee6903f
          </div>
        </div>
      </div>
    </div>
  );
}

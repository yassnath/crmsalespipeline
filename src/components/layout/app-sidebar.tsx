"use client";

import { LogOut, PanelLeftClose, PanelLeftOpen, ShieldAlert } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { appNavItems } from "@/lib/constants";
import { useUiStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type AppSidebarProps = {
  role: string;
};

export function AppSidebar({ role }: AppSidebarProps) {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useUiStore();

  return (
    <aside
      className={cn(
        "hidden h-screen border-r border-white/20 bg-card/60 backdrop-blur-lg transition-all lg:sticky lg:top-0 lg:z-40 lg:flex lg:flex-col lg:self-start lg:overflow-y-auto",
        sidebarOpen ? "lg:w-72" : "lg:w-20"
      )}
    >
      <div className="flex h-16 items-center justify-between px-4">
        <BrandLogo compact={!sidebarOpen} />
        <Button variant="ghost" size="icon" onClick={toggleSidebar} className="hidden rounded-full lg:inline-flex">
          {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
        </Button>
      </div>

      <nav className="space-y-1 px-3 py-4">
        {appNavItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              pathname === item.href
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <item.icon className="h-4 w-4" />
            {sidebarOpen ? item.label : null}
          </Link>
        ))}
        {role === "ADMIN" ? (
          <Link
            href="/admin"
            className={cn(
              "mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              pathname.startsWith("/admin")
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <ShieldAlert className="h-4 w-4" />
            {sidebarOpen ? "Admin" : null}
          </Link>
        ) : null}
      </nav>

      <div className="mt-auto p-3">
        <Button
          variant="destructive"
          className={cn("w-full justify-start gap-2 rounded-xl", !sidebarOpen && "justify-center")}
          onClick={() => signOut({ callbackUrl: "/auth/sign-in" })}
        >
          <LogOut className="h-4 w-4" />
          {sidebarOpen ? "Sign out" : null}
        </Button>
      </div>
    </aside>
  );
}

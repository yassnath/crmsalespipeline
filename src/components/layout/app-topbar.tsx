"use client";

import { Bell, Command, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUiStore } from "@/lib/store";

type AppTopbarProps = {
  userName: string;
};

export function AppTopbar({ userName }: AppTopbarProps) {
  const router = useRouter();
  const { setCommandOpen } = useUiStore();
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "/") {
        const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
        if (activeTag !== "INPUT" && activeTag !== "TEXTAREA") {
          event.preventDefault();
          searchRef.current?.focus();
        }
      }

      if (event.key.toLowerCase() === "n" && !event.metaKey && !event.ctrlKey) {
        const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
        if (activeTag !== "INPUT" && activeTag !== "TEXTAREA") {
          event.preventDefault();
          router.push("/app/leads?new=1");
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((segment) => segment[0]?.toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-30 border-b bg-background/75 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 md:px-6">
        <div className="relative hidden flex-1 md:block">
          <Input
            ref={searchRef}
            placeholder="Search leads, contacts, deals... (/)"
            onFocus={() => setCommandOpen(true)}
            className="max-w-xl rounded-xl bg-card"
          />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" className="hidden gap-2 rounded-xl md:inline-flex" onClick={() => setCommandOpen(true)}>
            <Command className="h-4 w-4" />
            Command Palette
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full">
            <Plus className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full">
            <Bell className="h-4 w-4" />
          </Button>
          <ThemeToggle />
          <Avatar className="h-9 w-9 border">
            <AvatarFallback>{initials || "SV"}</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}

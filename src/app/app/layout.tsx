import { CommandPalette } from "@/components/layout/command-palette";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { requireAuth } from "@/lib/auth/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAuth();

  return (
    <div className="flex min-h-screen lg:h-screen lg:overflow-hidden">
      <AppSidebar role={session.user.role} />
      <div className="flex min-h-screen flex-1 flex-col lg:h-screen lg:overflow-y-auto">
        <AppTopbar userName={session.user.name ?? "User"} />
        <main className="flex-1 px-4 pb-24 pt-4 md:px-6 md:pb-6">{children}</main>
        <MobileBottomNav />
      </div>
      <CommandPalette />
    </div>
  );
}

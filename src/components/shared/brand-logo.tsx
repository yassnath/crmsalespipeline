import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

export function BrandLogo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-3", className)}>
      <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-white/20 bg-white/90 p-1 dark:bg-slate-900/70">
        <Image src="/brand/logo.png" alt="Solvix CRM logo" fill sizes="40px" className="object-contain" />
      </div>
      {!compact ? (
        <div className="leading-tight">
          <p className="font-display text-lg font-bold tracking-tight">Solvix CRM</p>
          <p className="text-xs text-muted-foreground">Sales intelligence workspace</p>
        </div>
      ) : null}
    </Link>
  );
}

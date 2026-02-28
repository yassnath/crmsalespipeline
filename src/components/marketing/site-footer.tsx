import Link from "next/link";

import { BrandLogo } from "@/components/shared/brand-logo";

export function SiteFooter() {
  return (
    <footer className="border-t bg-card/50">
      <div className="container grid gap-8 py-10 md:grid-cols-3">
        <div>
          <BrandLogo />
        </div>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Product</p>
          <Link href="/features" className="block hover:text-foreground">
            Features
          </Link>
          <Link href="/pricing" className="block hover:text-foreground">
            Pricing
          </Link>
          <Link href="/demo" className="block hover:text-foreground">
            Demo
          </Link>
        </div>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Use cases</p>
          <p>Agency sales ops</p>
          <p>B2B consultative teams</p>
          <p>Field & inside sales</p>
        </div>
      </div>
    </footer>
  );
}

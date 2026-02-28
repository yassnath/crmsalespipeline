import { ReactNode } from "react";

import { BrandLogo } from "@/components/shared/brand-logo";
import { Card, CardContent } from "@/components/ui/card";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="container flex min-h-screen items-center justify-center py-10">
      <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-2">
        <Card className="hidden overflow-hidden border-primary/20 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-8 lg:flex">
          <CardContent className="my-auto space-y-4 p-0">
            <BrandLogo />
            <h1 className="font-display text-4xl font-bold tracking-tight">Sales engine untuk tim yang mau bergerak cepat</h1>
            <p className="max-w-md text-muted-foreground">
              Solvix CRM mempersingkat jarak dari lead pertama ke quote terkirim dengan workflow modern lintas device.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-6 p-8">
            <div className="space-y-2">
              <BrandLogo compact />
              <h2 className="font-display text-3xl font-bold">{title}</h2>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>
            {children}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

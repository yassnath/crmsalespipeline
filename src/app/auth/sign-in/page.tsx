import { Suspense } from "react";

import { AuthShell } from "@/components/shared/auth-shell";
import { SignInForm } from "@/components/shared/sign-in-form";

export default function SignInPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Sign in untuk akses Solvix CRM.">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading sign-in form...</p>}>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}

import { AuthShell } from "@/components/shared/auth-shell";
import { SignUpForm } from "@/components/shared/sign-up-form";

export default function SignUpPage() {
  return (
    <AuthShell title="Create account" subtitle="Buat akun baru untuk mulai mengelola pipeline.">
      <SignUpForm />
    </AuthShell>
  );
}

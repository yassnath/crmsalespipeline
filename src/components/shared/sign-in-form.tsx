"use client";

import { Eye, EyeOff } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const demoAccounts = [
  {
    role: "ADMIN",
    email: "admin@solvix.dev",
    password: "Demo12345!"
  },
  {
    role: "MANAGER",
    email: "manager@solvix.dev",
    password: "Demo12345!"
  },
  {
    role: "SALES",
    email: "sales@solvix.dev",
    password: "Demo12345!"
  }
] as const;

export function SignInForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState(params.get("email") ?? "sales@solvix.dev");
  const [password, setPassword] = useState("Demo12345!");

  const callbackUrl = useMemo(() => params.get("callbackUrl") ?? "/app", [params]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      callbackUrl,
      redirect: false
    });

    setLoading(false);

    if (result?.error) {
      toast.error("Login gagal. Pastikan akun demo sudah ada (jalankan prisma migrate + seed).");
      return;
    }

    toast.success("Welcome back.");
    router.push(result?.url ?? callbackUrl);
  }

  function applyDemoAccount(account: (typeof demoAccounts)[number]) {
    setEmail(account.email);
    setPassword(account.password);
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="pr-11"
            required
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Signing in..." : "Sign in"}
      </Button>

      <div className="space-y-2 rounded-xl border bg-muted/30 p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preview Akun Demo</p>
        {demoAccounts.map((account) => (
          <div key={account.role} className="flex items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2 text-sm">
            <div className="min-w-0">
              <p className="font-semibold">{account.role}</p>
              <p className="truncate text-xs text-muted-foreground">{account.email}</p>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={() => applyDemoAccount(account)}>
              Use
            </Button>
          </div>
        ))}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link href="/auth/sign-up" className="font-semibold text-primary">
          Sign up
        </Link>
      </p>
    </form>
  );
}

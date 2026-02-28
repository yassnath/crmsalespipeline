import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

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
];

export default function DemoPage() {
  return (
    <div className="container max-w-4xl space-y-8 py-12 md:py-16">
      <div className="space-y-4">
        <Badge>Demo access</Badge>
        <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">Portfolio demo accounts</h1>
        <p className="text-muted-foreground">
          Login dengan akun berikut untuk melihat role-based access, pipeline, dan workflow end-to-end.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {demoAccounts.map((account) => (
          <Card key={account.role}>
            <CardHeader>
              <CardTitle>{account.role}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>
                <span className="font-semibold">Email:</span> {account.email}
              </p>
              <p>
                <span className="font-semibold">Password:</span> {account.password}
              </p>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href={`/auth/sign-in?email=${encodeURIComponent(account.email)}`}>Sign in as {account.role}</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

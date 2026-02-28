import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-screen flex-col items-center justify-center gap-3 text-center">
      <h1 className="font-display text-4xl font-bold">404</h1>
      <p className="text-muted-foreground">Halaman yang kamu cari tidak ditemukan.</p>
      <Button asChild>
        <Link href="/app">Back to app</Link>
      </Button>
    </div>
  );
}

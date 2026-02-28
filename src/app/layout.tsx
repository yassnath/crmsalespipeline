import type { Metadata } from "next";

import "@/app/globals.css";

import { AppProvider } from "@/components/providers/app-provider";

export const metadata: Metadata = {
  title: {
    default: "Solvix CRM",
    template: "%s | Solvix CRM"
  },
  description: "Modern CRM for leads, deals, tasks, and quotes.",
  icons: {
    icon: ["/favicon.ico", "/brand/logo.png"],
    apple: "/brand/logo.png"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}

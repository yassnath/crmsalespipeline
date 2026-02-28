import { BarChart3, BriefcaseBusiness, Building2, Home, Inbox, Settings, Sparkles, Users } from "lucide-react";

export const appNavItems = [
  { href: "/app", label: "Overview", icon: Home },
  { href: "/app/inbox", label: "Inbox", icon: Inbox },
  { href: "/app/leads", label: "Leads", icon: Users },
  { href: "/app/contacts", label: "Contacts", icon: Building2 },
  { href: "/app/deals", label: "Deals", icon: BriefcaseBusiness },
  { href: "/app/quotes", label: "Quotes", icon: Sparkles },
  { href: "/app/reports", label: "Reports", icon: BarChart3 },
  { href: "/app/settings", label: "Settings", icon: Settings }
] as const;

export const mobileNavItems = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/deals", label: "Deals", icon: BriefcaseBusiness },
  { href: "/app/leads", label: "Leads", icon: Users },
  { href: "/app/inbox", label: "Inbox", icon: Inbox },
  { href: "/app/settings", label: "More", icon: Settings }
] as const;

export const landingLinks = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/demo", label: "Demo" }
] as const;

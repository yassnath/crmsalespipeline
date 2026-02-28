import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const plans = [
  {
    name: "Starter",
    price: "Rp499K",
    description: "Untuk tim kecil yang butuh CRM cepat deploy.",
    perks: ["Up to 5 users", "Leads + deals + tasks", "Email support"]
  },
  {
    name: "Growth",
    price: "Rp1.499K",
    description: "Untuk tim sales aktif dengan kebutuhan reporting.",
    perks: ["Up to 20 users", "Quotes + reports + exports", "Priority support"],
    featured: true
  },
  {
    name: "Scale",
    price: "Custom",
    description: "Untuk operasi multi-team dengan governance ketat.",
    perks: ["Unlimited users", "Admin controls + audit", "Custom onboarding"]
  }
];

export default function PricingPage() {
  return (
    <div className="container space-y-8 py-12 md:py-16">
      <div className="space-y-4 text-center">
        <Badge>Pricing (dummy)</Badge>
        <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">Flexible plans for every sales stage</h1>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.name} className={plan.featured ? "border-primary/40 bg-primary/5" : ""}>
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <p className="font-display text-4xl font-bold">{plan.price}</p>
              <p className="text-sm text-muted-foreground">{plan.description}</p>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {plan.perks.map((perk) => (
                <p key={perk}>• {perk}</p>
              ))}
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant={plan.featured ? "default" : "outline"} asChild>
                <Link href="/demo">Try demo</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

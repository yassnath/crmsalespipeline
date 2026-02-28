"use client";

import { useQuery } from "@tanstack/react-query";
import { Building2, Search, UserRound } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ContactsResponse = {
  companies: Array<{
    id: string;
    name: string;
    industry: string | null;
    website: string | null;
    _count: {
      people: number;
      deals: number;
    };
  }>;
  people: Array<{
    id: string;
    name: string;
    role: string | null;
    phone: string | null;
    email: string | null;
    company: {
      id: string;
      name: string;
    };
    deals: Array<{
      id: string;
      title: string;
      stage: string;
    }>;
    tasks: Array<{
      id: string;
      title: string;
      dueAt: string;
    }>;
  }>;
};

export function ContactsView() {
  const [query, setQuery] = useState("");

  const contactsQuery = useQuery<ContactsResponse>({
    queryKey: ["contacts", query],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (query) {
        params.set("q", query);
      }
      const res = await fetch(`/api/contacts?${params.toString()}`);
      if (!res.ok) {
        throw new Error("Failed to load contacts");
      }
      return res.json();
    }
  });

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search company or person" className="pl-9" />
      </div>

      <Tabs defaultValue="companies">
        <TabsList>
          <TabsTrigger value="companies">Companies</TabsTrigger>
          <TabsTrigger value="people">People</TabsTrigger>
        </TabsList>

        <TabsContent value="companies" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(contactsQuery.data?.companies ?? []).map((company) => (
            <Card key={company.id}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Building2 className="h-4 w-4 text-primary" />
                  {company.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="text-muted-foreground">{company.industry ?? "-"}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{company._count.people} people</Badge>
                  <Badge variant="secondary">{company._count.deals} deals</Badge>
                </div>
                {company.website ? (
                  <Link href={company.website} target="_blank" className="text-xs text-primary hover:underline">
                    {company.website}
                  </Link>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="people" className="grid gap-4 md:grid-cols-2">
          {(contactsQuery.data?.people ?? []).map((person) => (
            <Card key={person.id}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UserRound className="h-4 w-4 text-primary" />
                  {person.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="text-muted-foreground">
                  {person.role ?? "Contact"} • {person.company.name}
                </p>
                <p>{person.phone ?? "-"}</p>
                <p>{person.email ?? "-"}</p>
                <div className="flex flex-wrap gap-2">
                  {person.deals.slice(0, 2).map((deal) => (
                    <Link key={deal.id} href={`/app/deals/${deal.id}`} className="rounded-lg border px-2 py-1 text-xs hover:bg-accent">
                      {deal.title}
                    </Link>
                  ))}
                </div>
                {person.tasks.length ? (
                  <p className="text-xs text-muted-foreground">Task: {person.tasks[0].title}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">No pending task</p>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}

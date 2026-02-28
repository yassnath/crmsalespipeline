"use client";

import { DealStage } from "@prisma/client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { changeDealStageAction } from "@/app/actions/deal-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { dealStageOrder } from "@/lib/crm";
import { idrFormatter } from "@/lib/utils";

type DealRow = {
  id: string;
  title: string;
  value: string;
  stage: DealStage;
  probability: number;
  expectedCloseDate: string;
  owner: {
    id: string;
    name: string;
  };
  company: {
    id: string;
    name: string;
  } | null;
};

const stageNext: Record<DealStage, DealStage | null> = {
  NEW: "QUALIFIED",
  QUALIFIED: "PROPOSAL",
  PROPOSAL: "NEGOTIATION",
  NEGOTIATION: "WON",
  WON: null,
  LOST: null
};

export function DealsBoard() {
  const [view, setView] = useState("pipeline");
  const dealsQuery = useQuery<DealRow[]>({
    queryKey: ["deals-board"],
    queryFn: async () => {
      const res = await fetch("/api/deals");
      if (!res.ok) {
        throw new Error("Failed loading deals");
      }
      return res.json();
    }
  });

  async function progressStage(deal: DealRow) {
    const next = stageNext[deal.stage];
    if (!next) {
      return;
    }
    const result = await changeDealStageAction({
      dealId: deal.id,
      stage: next
    });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(`Deal moved to ${next}`);
    dealsQuery.refetch();
  }

  const grouped = dealStageOrder.map((stage) => ({
    stage,
    deals: (dealsQuery.data ?? []).filter((item) => item.stage === stage)
  }));

  return (
    <Tabs value={view} onValueChange={setView}>
      <TabsList>
        <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
        <TabsTrigger value="list">Deal List</TabsTrigger>
      </TabsList>

      <TabsContent value="pipeline" className="pt-4">
        <div className="grid gap-4 xl:grid-cols-3 2xl:grid-cols-6">
          {grouped.map((group) => (
            <Card key={group.stage} className="h-fit min-h-[300px]">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  <span>{group.stage}</span>
                  <Badge variant="secondary">{group.deals.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {group.deals.map((deal) => (
                  <div key={deal.id} className="rounded-xl border bg-background p-3">
                    <Link href={`/app/deals/${deal.id}`} className="font-semibold hover:text-primary">
                      {deal.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{deal.company?.name ?? "No company"}</p>
                    <p className="mt-1 text-sm font-medium">{idrFormatter.format(Number(deal.value))}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <Badge variant="secondary">{deal.probability}%</Badge>
                      {stageNext[deal.stage] ? (
                        <Button size="sm" variant="outline" onClick={() => progressStage(deal)}>
                          Next
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
                {!group.deals.length ? <p className="text-xs text-muted-foreground">No deals</p> : null}
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="list" className="pt-4">
        <div className="rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Deal</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Probability</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {(dealsQuery.data ?? []).map((deal) => (
                <TableRow key={deal.id}>
                  <TableCell>
                    <Link href={`/app/deals/${deal.id}`} className="font-semibold hover:text-primary">
                      {deal.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{deal.company?.name ?? "-"}</p>
                  </TableCell>
                  <TableCell>
                    <Badge>{deal.stage}</Badge>
                  </TableCell>
                  <TableCell>{deal.owner.name}</TableCell>
                  <TableCell>{idrFormatter.format(Number(deal.value))}</TableCell>
                  <TableCell>{deal.probability}%</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/app/deals/${deal.id}`}>Open</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </TabsContent>
    </Tabs>
  );
}

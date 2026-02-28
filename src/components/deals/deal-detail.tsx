"use client";

import { DealStage } from "@prisma/client";
import { useQuery } from "@tanstack/react-query";
import { Calendar, FileText, Loader2, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { addDealActivityAction, changeDealStageAction } from "@/app/actions/deal-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { idrFormatter, dateTimeFormatter, dateFormatter } from "@/lib/utils";

type DealDetailPayload = {
  id: string;
  title: string;
  stage: DealStage;
  value: string;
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
  person: {
    id: string;
    name: string;
    role: string | null;
    phone: string | null;
    email: string | null;
  } | null;
  activities: Array<{ id: string; message: string; createdAt: string }>;
  tasks: Array<{ id: string; title: string; dueAt: string; completedAt: string | null }>;
  quotes: Array<{ id: string; quoteNumber: string; status: string; total: string }>;
};

export function DealDetail({ dealId }: { dealId: string }) {
  const [message, setMessage] = useState("");
  const [notePending, startNote] = useTransition();
  const [stagePending, startStage] = useTransition();

  const query = useQuery<DealDetailPayload>({
    queryKey: ["deal-detail", dealId],
    queryFn: async () => {
      const res = await fetch(`/api/deals/${dealId}`);
      if (!res.ok) {
        throw new Error("Deal not found");
      }
      return res.json();
    }
  });

  const deal = query.data;
  if (!deal) {
    return <p>Loading deal...</p>;
  }

  const nextStageMap: Record<DealStage, DealStage | null> = {
    NEW: "QUALIFIED",
    QUALIFIED: "PROPOSAL",
    PROPOSAL: "NEGOTIATION",
    NEGOTIATION: "WON",
    WON: null,
    LOST: null
  };

  function changeStage(stage: DealStage) {
    startStage(async () => {
      const result = await changeDealStageAction({
        dealId,
        stage
      });

      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success("Stage diperbarui.");
      query.refetch();
    });
  }

  function addNote() {
    startNote(async () => {
      const result = await addDealActivityAction({
        dealId,
        content: message
      });

      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setMessage("");
      toast.success("Aktivitas ditambahkan.");
      query.refetch();
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-5">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>{deal.title}</CardTitle>
                <p className="text-sm text-muted-foreground">{deal.company?.name ?? "No company linked"}</p>
              </div>
              <Badge>{deal.stage}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border bg-background p-3">
                <p className="text-xs text-muted-foreground">Deal value</p>
                <p className="font-display text-xl font-bold">{idrFormatter.format(Number(deal.value))}</p>
              </div>
              <div className="rounded-xl border bg-background p-3">
                <p className="text-xs text-muted-foreground">Probability</p>
                <p className="font-display text-xl font-bold">{deal.probability}%</p>
              </div>
              <div className="rounded-xl border bg-background p-3">
                <p className="text-xs text-muted-foreground">Expected close</p>
                <p className="font-display text-xl font-bold">{dateFormatter.format(new Date(deal.expectedCloseDate))}</p>
              </div>
            </div>
            <div className="grid gap-2 max-w-sm">
              <Label>Update stage</Label>
              <Select value={deal.stage} onValueChange={(value) => changeStage(value as DealStage)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(DealStage).map((stage) => (
                    <SelectItem key={stage} value={stage}>
                      {stage}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {nextStageMap[deal.stage] ? (
                <Button variant="outline" onClick={() => changeStage(nextStageMap[deal.stage] as DealStage)}>
                  Move to {nextStageMap[deal.stage]}
                </Button>
              ) : null}
              {stagePending ? <p className="text-xs text-muted-foreground">Updating stage...</p> : null}
            </div>
            <div className="grid gap-2">
              <Label>Add activity note</Label>
              <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Contoh: customer minta revisi proposal..." />
              <div>
                <Button onClick={addNote} disabled={notePending || !message.trim()}>
                  {notePending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save activity
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activity timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {deal.activities.map((activity) => (
              <div key={activity.id} className="rounded-xl border bg-background p-3">
                <p className="text-sm">{activity.message}</p>
                <p className="text-xs text-muted-foreground">{dateTimeFormatter.format(new Date(activity.createdAt))}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Next actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start" asChild>
              <Link href={`/app/quotes?dealId=${deal.id}&new=1`}>
                <FileText className="h-4 w-4" />
                Generate quote
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <TrendingUp className="h-4 w-4" />
              Update forecast
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Calendar className="h-4 w-4" />
              Schedule meeting
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Related tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {deal.tasks.length ? (
              deal.tasks.map((task) => (
                <div key={task.id} className="rounded-xl border bg-background p-3">
                  <p className="text-sm font-medium">{task.title}</p>
                  <p className="text-xs text-muted-foreground">{dateTimeFormatter.format(new Date(task.dueAt))}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Belum ada task terkait deal ini.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quotes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {deal.quotes.length ? (
              deal.quotes.map((quote) => (
                <div key={quote.id} className="rounded-xl border bg-background p-3">
                  <p className="text-sm font-semibold">{quote.quoteNumber}</p>
                  <div className="flex items-center justify-between">
                    <Badge>{quote.status}</Badge>
                    <span className="text-xs text-muted-foreground">{idrFormatter.format(Number(quote.total))}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Belum ada quote.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

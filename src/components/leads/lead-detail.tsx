"use client";

import { DealStage } from "@prisma/client";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, Loader2, Mail, MessageCircle, Phone, PlusSquare } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { addLeadNoteAction, convertLeadToDealAction } from "@/app/actions/lead-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { dateTimeFormatter, idrFormatter } from "@/lib/utils";

type LeadDetailPayload = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  source: string;
  status: string;
  notes: string | null;
  owner: {
    id: string;
    name: string;
  };
  tags: Array<{ tag: { name: string } }>;
  nextFollowUpAt: string | null;
  deal: { id: string; title: string; stage: string; value: string } | null;
  activities: Array<{ id: string; message: string; type: string; createdAt: string }>;
  leadNotes: Array<{ id: string; content: string; createdAt: string }>;
  tasks: Array<{ id: string; title: string; dueAt: string; completedAt: string | null }>;
};

export function LeadDetail({ leadId }: { leadId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();
  const [convertPending, startConvert] = useTransition();
  const [convertForm, setConvertForm] = useState<{
    companyName: string;
    personName: string;
    personRole: string;
    dealTitle: string;
    value: string;
    expectedCloseDate: string;
    stage: DealStage;
  }>({
    companyName: "",
    personName: "",
    personRole: "Owner",
    dealTitle: "",
    value: "45000000",
    expectedCloseDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10),
    stage: DealStage.NEW
  });

  const query = useQuery<LeadDetailPayload>({
    queryKey: ["lead-detail", leadId],
    queryFn: async () => {
      const res = await fetch(`/api/leads/${leadId}`);
      if (!res.ok) {
        throw new Error("Lead not found");
      }
      return res.json();
    }
  });

  const lead = query.data;
  if (query.isLoading || !lead) {
    return <p>Loading lead...</p>;
  }

  function createNote() {
    startTransition(async () => {
      const result = await addLeadNoteAction({
        leadId,
        content: note
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setNote("");
      toast.success("Note ditambahkan.");
      query.refetch();
    });
  }

  function convertLead() {
    if (!lead) {
      return;
    }
    startConvert(async () => {
      const result = await convertLeadToDealAction({
        leadId,
        companyName: convertForm.companyName || `${lead.name} Company`,
        personName: convertForm.personName || lead.name,
        personRole: convertForm.personRole,
        dealTitle: convertForm.dealTitle || `Deal ${lead.name}`,
        value: Number(convertForm.value),
        expectedCloseDate: convertForm.expectedCloseDate,
        stage: convertForm.stage
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success("Lead berhasil dikonversi.");
      router.push(`/app/deals/${result.dealId}`);
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-5">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>{lead.name}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {lead.phone} {lead.email ? `• ${lead.email}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{lead.status}</Badge>
                <Badge variant="secondary">{lead.source}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" asChild>
                <Link href={`tel:${lead.phone}`}>
                  <Phone className="h-4 w-4" />
                  Call
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={`https://wa.me/62${lead.phone.replace(/^0/, "")}`} target="_blank">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={`mailto:${lead.email ?? ""}`}>
                  <Mail className="h-4 w-4" />
                  Email
                </Link>
              </Button>
              {lead.deal ? (
                <Button asChild>
                  <Link href={`/app/deals/${lead.deal.id}`}>
                    <BriefcaseBusiness className="h-4 w-4" />
                    Open Deal
                  </Link>
                </Button>
              ) : (
                <Button onClick={convertLead} disabled={convertPending}>
                  {convertPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusSquare className="h-4 w-4" />}
                  Create Deal
                </Button>
              )}
            </div>
            <div className="rounded-xl border bg-muted/40 p-4">
              <p className="text-sm font-semibold">Lead notes</p>
              <p className="mt-2 text-sm text-muted-foreground">{lead.notes ?? "-"}</p>
            </div>
            <div className="grid gap-2">
              <Label>Add note</Label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tambah update terbaru..." />
              <div>
                <Button disabled={pending || !note.trim()} onClick={createNote}>
                  {pending ? "Saving..." : "Save note"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activity timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lead.activities.map((activity) => (
              <div key={activity.id} className="rounded-xl border bg-background p-3">
                <p className="text-sm font-medium">{activity.message}</p>
                <p className="text-xs text-muted-foreground">{dateTimeFormatter.format(new Date(activity.createdAt))}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-5">
        {!lead.deal ? (
          <Card>
            <CardHeader>
              <CardTitle>Convert to deal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2">
                <Label htmlFor="convert-company">Company</Label>
                <Input
                  id="convert-company"
                  value={convertForm.companyName}
                  onChange={(e) => setConvertForm((prev) => ({ ...prev, companyName: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="convert-person">Contact person</Label>
                <Input
                  id="convert-person"
                  value={convertForm.personName}
                  onChange={(e) => setConvertForm((prev) => ({ ...prev, personName: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="convert-deal-title">Deal title</Label>
                <Input
                  id="convert-deal-title"
                  value={convertForm.dealTitle}
                  onChange={(e) => setConvertForm((prev) => ({ ...prev, dealTitle: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label>Deal value</Label>
                <Input value={convertForm.value} onChange={(e) => setConvertForm((prev) => ({ ...prev, value: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Expected close</Label>
                <Input
                  type="date"
                  value={convertForm.expectedCloseDate}
                  onChange={(e) => setConvertForm((prev) => ({ ...prev, expectedCloseDate: e.target.value }))}
                />
              </div>
              <Button className="w-full" onClick={convertLead} disabled={convertPending}>
                {convertPending ? "Converting..." : "Convert now"}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Linked deal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="font-semibold">{lead.deal.title}</p>
              <Badge>{lead.deal.stage}</Badge>
              <p className="text-sm text-muted-foreground">{idrFormatter.format(Number(lead.deal.value))}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Upcoming tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {lead.tasks.length ? (
              lead.tasks.map((task) => (
                <div key={task.id} className="rounded-xl border bg-background p-3">
                  <p className="text-sm font-medium">{task.title}</p>
                  <p className="text-xs text-muted-foreground">{dateTimeFormatter.format(new Date(task.dueAt))}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Belum ada task terkait lead ini.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { LeadSource, LeadStatus } from "@prisma/client";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { createLeadAction } from "@/app/actions/lead-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type UserOption = {
  id: string;
  name: string;
};

export function CreateLeadDialog({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const params = useSearchParams();
  const [open, setOpen] = useState(defaultOpen);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (params.get("new") === "1") {
      setOpen(true);
    }
  }, [params]);

  const usersQuery = useQuery<UserOption[]>({
    queryKey: ["owners-options"],
    queryFn: async () => {
      const res = await fetch("/api/users");
      if (!res.ok) {
        return [];
      }
      return res.json();
    }
  });

  const [form, setForm] = useState<{
    name: string;
    phone: string;
    email: string;
    source: LeadSource;
    status: LeadStatus;
    ownerId: string;
    tags: string;
    notes: string;
    nextFollowUpAt: string;
  }>({
    name: "",
    phone: "",
    email: "",
    source: LeadSource.WHATSAPP,
    status: LeadStatus.NEW,
    ownerId: "",
    tags: "Inbound",
    notes: "",
    nextFollowUpAt: ""
  });

  function reset() {
    setForm({
      name: "",
      phone: "",
      email: "",
      source: LeadSource.WHATSAPP,
      status: LeadStatus.NEW,
      ownerId: usersQuery.data?.[0]?.id ?? "",
      tags: "Inbound",
      notes: "",
      nextFollowUpAt: ""
    });
  }

  useEffect(() => {
    if (!form.ownerId && usersQuery.data?.length) {
      setForm((prev) => ({ ...prev, ownerId: usersQuery.data?.[0]?.id ?? "" }));
    }
  }, [form.ownerId, usersQuery.data]);

  function submit() {
    startTransition(async () => {
      const result = await createLeadAction({
        ...form,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        nextFollowUpAt: form.nextFollowUpAt ? new Date(form.nextFollowUpAt).toISOString() : null
      });

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success("Lead berhasil dibuat.");
      setOpen(false);
      reset();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-xl">
          <Plus className="h-4 w-4" />
          New Lead
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Create new lead</DialogTitle>
          <DialogDescription>Tambah lead baru dan atur follow-up berikutnya.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="lead-name">Name</Label>
            <Input id="lead-name" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="lead-phone">Phone</Label>
              <Input id="lead-phone" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lead-email">Email</Label>
              <Input id="lead-email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} />
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-3">
            <div className="grid gap-2">
              <Label>Source</Label>
              <Select value={form.source} onValueChange={(value) => setForm((prev) => ({ ...prev, source: value as LeadSource }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(LeadSource).map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(value) => setForm((prev) => ({ ...prev, status: value as LeadStatus }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(LeadStatus).map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Owner</Label>
              <Select value={form.ownerId} onValueChange={(value) => setForm((prev) => ({ ...prev, ownerId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select owner" />
                </SelectTrigger>
                <SelectContent>
                  {(usersQuery.data ?? []).map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Tags (comma separated)</Label>
            <Input value={form.tags} onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))} />
          </div>
          <div className="grid gap-2">
            <Label>Next follow-up</Label>
            <Input
              type="datetime-local"
              value={form.nextFollowUpAt}
              onChange={(e) => setForm((prev) => ({ ...prev, nextFollowUpAt: e.target.value }))}
            />
          </div>
          <div className="grid gap-2">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save lead
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

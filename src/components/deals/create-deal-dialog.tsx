"use client";

import { DealStage, LeadSource } from "@prisma/client";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { createDealAction } from "@/app/actions/deal-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type UserOption = {
  id: string;
  name: string;
};

type ContactResponse = {
  companies: Array<{ id: string; name: string }>;
  people: Array<{ id: string; name: string; companyId: string }>;
};

export function CreateDealDialog() {
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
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

  const contactsQuery = useQuery<ContactResponse>({
    queryKey: ["contacts-options"],
    queryFn: async () => {
      const res = await fetch("/api/contacts");
      if (!res.ok) {
        return { companies: [], people: [] };
      }
      return res.json();
    }
  });

  const [form, setForm] = useState<{
    title: string;
    value: string;
    probability: string;
    expectedCloseDate: string;
    stage: DealStage;
    ownerId: string;
    companyId: string;
    personId: string;
    source: LeadSource;
    tags: string;
  }>({
    title: "",
    value: "80000000",
    probability: "20",
    expectedCloseDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10),
    stage: DealStage.NEW,
    ownerId: "",
    companyId: "",
    personId: "",
    source: LeadSource.WHATSAPP,
    tags: "Inbound"
  });

  useEffect(() => {
    if (!form.ownerId && usersQuery.data?.length) {
      setForm((prev) => ({ ...prev, ownerId: usersQuery.data?.[0]?.id ?? "" }));
    }
  }, [form.ownerId, usersQuery.data]);

  function submit() {
    startTransition(async () => {
      const result = await createDealAction({
        ...form,
        value: Number(form.value),
        probability: Number(form.probability),
        companyId: form.companyId || null,
        personId: form.personId || null,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      });

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success("Deal berhasil dibuat.");
      setOpen(false);
    });
  }

  const peopleOptions = contactsQuery.data?.people.filter((person) => !form.companyId || person.companyId === form.companyId) ?? [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-xl">
          <Plus className="h-4 w-4" />
          New Deal
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Create new deal</DialogTitle>
          <DialogDescription>Tambahkan peluang baru ke pipeline.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>Title</Label>
            <Input value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} />
          </div>
          <div className="grid gap-2 md:grid-cols-3">
            <div className="grid gap-2">
              <Label>Value (IDR)</Label>
              <Input value={form.value} onChange={(e) => setForm((prev) => ({ ...prev, value: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Probability</Label>
              <Input value={form.probability} onChange={(e) => setForm((prev) => ({ ...prev, probability: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Close date</Label>
              <Input
                type="date"
                value={form.expectedCloseDate}
                onChange={(e) => setForm((prev) => ({ ...prev, expectedCloseDate: e.target.value }))}
              />
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-3">
            <div className="grid gap-2">
              <Label>Stage</Label>
              <Select value={form.stage} onValueChange={(value) => setForm((prev) => ({ ...prev, stage: value as DealStage }))}>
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
            </div>
            <div className="grid gap-2">
              <Label>Owner</Label>
              <Select value={form.ownerId} onValueChange={(value) => setForm((prev) => ({ ...prev, ownerId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Owner" />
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
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="grid gap-2">
              <Label>Company</Label>
              <Select value={form.companyId} onValueChange={(value) => setForm((prev) => ({ ...prev, companyId: value, personId: "" }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Company" />
                </SelectTrigger>
                <SelectContent>
                  {(contactsQuery.data?.companies ?? []).map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Person</Label>
              <Select value={form.personId} onValueChange={(value) => setForm((prev) => ({ ...prev, personId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Person" />
                </SelectTrigger>
                <SelectContent>
                  {peopleOptions.map((person) => (
                    <SelectItem key={person.id} value={person.id}>
                      {person.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Tags</Label>
            <Input value={form.tags} onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))} />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save deal
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

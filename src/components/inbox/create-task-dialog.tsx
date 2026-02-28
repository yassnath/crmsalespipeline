"use client";

import { Priority, TaskType } from "@prisma/client";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { createTaskAction } from "@/app/actions/task-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type UserOption = {
  id: string;
  name: string;
};

type RefOptions = {
  items: Array<{ id: string; name?: string; title?: string }>;
};

export function CreateTaskDialog() {
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<{
    title: string;
    dueAt: string;
    priority: Priority;
    type: TaskType;
    ownerId: string;
    assigneeId: string;
    leadId: string;
    dealId: string;
    personId: string;
  }>({
    title: "",
    dueAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().slice(0, 16),
    priority: Priority.MEDIUM,
    type: TaskType.FOLLOW_UP,
    ownerId: "",
    assigneeId: "",
    leadId: "",
    dealId: "",
    personId: ""
  });

  useEffect(() => {
    if (params.get("new") === "1") {
      setOpen(true);
    }
  }, [params]);

  const usersQuery = useQuery<UserOption[]>({
    queryKey: ["users-options"],
    queryFn: async () => {
      const res = await fetch("/api/users");
      if (!res.ok) {
        return [];
      }
      return res.json();
    }
  });

  const leadsQuery = useQuery<RefOptions>({
    queryKey: ["task-leads-options"],
    queryFn: async () => {
      const res = await fetch("/api/leads?page=1&pageSize=30");
      if (!res.ok) {
        return { items: [] };
      }
      return res.json();
    }
  });

  const dealsQuery = useQuery<Array<{ id: string; title: string }>>({
    queryKey: ["task-deals-options"],
    queryFn: async () => {
      const res = await fetch("/api/deals");
      if (!res.ok) {
        return [];
      }
      return res.json();
    }
  });

  const contactsQuery = useQuery<{ people: Array<{ id: string; name: string }> }>({
    queryKey: ["task-person-options"],
    queryFn: async () => {
      const res = await fetch("/api/contacts");
      if (!res.ok) {
        return { people: [] };
      }
      return res.json();
    }
  });

  useEffect(() => {
    if (!form.ownerId && usersQuery.data?.length) {
      setForm((prev) => ({
        ...prev,
        ownerId: usersQuery.data?.[0]?.id ?? "",
        assigneeId: usersQuery.data?.[0]?.id ?? ""
      }));
    }
  }, [form.ownerId, usersQuery.data]);

  function submit() {
    startTransition(async () => {
      const result = await createTaskAction({
        ...form,
        dueAt: new Date(form.dueAt).toISOString(),
        leadId: form.leadId || null,
        dealId: form.dealId || null,
        personId: form.personId || null,
        assigneeId: form.assigneeId || null
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success("Task berhasil dibuat.");
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Create task</DialogTitle>
          <DialogDescription>Atur reminder follow-up yang bisa dieksekusi cepat.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>Title</Label>
            <Input value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} />
          </div>
          <div className="grid gap-2 md:grid-cols-3">
            <div className="grid gap-2">
              <Label>Due at</Label>
              <Input type="datetime-local" value={form.dueAt} onChange={(e) => setForm((prev) => ({ ...prev, dueAt: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(value) => setForm((prev) => ({ ...prev, priority: value as Priority }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(Priority).map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {priority}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(value) => setForm((prev) => ({ ...prev, type: value as TaskType }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(TaskType).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="grid gap-2">
              <Label>Owner</Label>
              <Select value={form.ownerId} onValueChange={(value) => setForm((prev) => ({ ...prev, ownerId: value }))}>
                <SelectTrigger>
                  <SelectValue />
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
              <Label>Assignee</Label>
              <Select value={form.assigneeId} onValueChange={(value) => setForm((prev) => ({ ...prev, assigneeId: value }))}>
                <SelectTrigger>
                  <SelectValue />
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
          <div className="grid gap-2 md:grid-cols-3">
            <div className="grid gap-2">
              <Label>Related lead</Label>
              <Select value={form.leadId} onValueChange={(value) => setForm((prev) => ({ ...prev, leadId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select lead" />
                </SelectTrigger>
                <SelectContent>
                  {(leadsQuery.data?.items ?? []).map((lead) => (
                    <SelectItem key={lead.id} value={lead.id}>
                      {lead.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Related deal</Label>
              <Select value={form.dealId} onValueChange={(value) => setForm((prev) => ({ ...prev, dealId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select deal" />
                </SelectTrigger>
                <SelectContent>
                  {(dealsQuery.data ?? []).map((deal) => (
                    <SelectItem key={deal.id} value={deal.id}>
                      {deal.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Related person</Label>
              <Select value={form.personId} onValueChange={(value) => setForm((prev) => ({ ...prev, personId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select person" />
                </SelectTrigger>
                <SelectContent>
                  {(contactsQuery.data?.people ?? []).map((person) => (
                    <SelectItem key={person.id} value={person.id}>
                      {person.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save task
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

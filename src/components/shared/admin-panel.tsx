"use client";

import { Role } from "@prisma/client";
import { useQuery } from "@tanstack/react-query";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { changeUserRoleAction, createUserAction } from "@/app/actions/admin-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { dateTimeFormatter } from "@/lib/utils";

type AdminResponse = {
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: Role;
    createdAt: string;
  }>;
  logs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    createdAt: string;
    actor: {
      name: string;
    };
  }>;
};

export function AdminPanel() {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<{
    name: string;
    email: string;
    role: Role;
    password: string;
  }>({
    name: "",
    email: "",
    role: Role.SALES,
    password: "Demo12345!"
  });

  const query = useQuery<AdminResponse>({
    queryKey: ["admin-data"],
    queryFn: async () => {
      const res = await fetch("/api/admin");
      if (!res.ok) {
        throw new Error("Failed loading admin data");
      }
      return res.json();
    }
  });

  function createUser() {
    startTransition(async () => {
      const result = await createUserAction(form);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success("User created.");
      setForm((prev) => ({ ...prev, name: "", email: "" }));
      query.refetch();
    });
  }

  function changeRole(userId: string, role: Role) {
    startTransition(async () => {
      const result = await changeUserRoleAction({ userId, role });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success("Role updated.");
      query.refetch();
    });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Manage users</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 rounded-xl border bg-background p-4">
            <div className="grid gap-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} />
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label>Role</Label>
                <Select value={form.role} onValueChange={(value) => setForm((prev) => ({ ...prev, role: value as Role }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(Role).map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Password</Label>
                <Input value={form.password} onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))} />
              </div>
            </div>
            <Button onClick={createUser} disabled={pending}>
              Create user
            </Button>
          </div>

          <div className="space-y-2">
            {(query.data?.users ?? []).map((user) => (
              <div key={user.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background px-3 py-2 text-sm">
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{user.role}</Badge>
                  <Select value={user.role} onValueChange={(value) => changeRole(user.id, value as Role)}>
                    <SelectTrigger className="w-[130px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(Role).map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Audit logs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {(query.data?.logs ?? []).map((log) => (
            <div key={log.id} className="rounded-xl border bg-background p-3 text-sm">
              <p className="font-medium">
                {log.actor.name} • {log.action}
              </p>
              <p className="text-xs text-muted-foreground">
                {log.entityType}:{log.entityId}
              </p>
              <p className="text-xs text-muted-foreground">{dateTimeFormatter.format(new Date(log.createdAt))}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

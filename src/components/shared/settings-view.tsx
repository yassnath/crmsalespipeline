"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const defaultStages = ["New", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];

type UserRow = {
  id: string;
  name: string;
  role: string;
};

export function SettingsView() {
  const [stages, setStages] = useState(defaultStages);
  const [compactMode, setCompactMode] = useState(false);
  const [autoAssign, setAutoAssign] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("solvix-stage-labels");
    if (saved) {
      setStages(JSON.parse(saved));
    }
  }, []);

  const usersQuery = useQuery<UserRow[]>({
    queryKey: ["users-settings"],
    queryFn: async () => {
      const res = await fetch("/api/users");
      if (!res.ok) {
        return [];
      }
      return res.json();
    }
  });

  function saveStages() {
    localStorage.setItem("solvix-stage-labels", JSON.stringify(stages));
    toast.success("Stage labels saved locally.");
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Pipeline stages</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {stages.map((stage, index) => (
            <div key={`${stage}-${index}`} className="grid gap-2">
              <Label>Stage {index + 1}</Label>
              <Input
                value={stage}
                onChange={(e) =>
                  setStages((prev) => {
                    const clone = [...prev];
                    clone[index] = e.target.value;
                    return clone;
                  })
                }
              />
            </div>
          ))}
          <Button onClick={saveStages}>Save stage labels</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Team & preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Team members</Label>
            <div className="space-y-2">
              {(usersQuery.data ?? []).map((user) => (
                <div key={user.id} className="flex items-center justify-between rounded-xl border bg-background px-3 py-2 text-sm">
                  <span>{user.name}</span>
                  <Badge variant="secondary">{user.role}</Badge>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-3 rounded-xl border bg-background p-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="compact-mode">Compact mobile cards</Label>
              <Switch id="compact-mode" checked={compactMode} onCheckedChange={setCompactMode} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-assign">Auto assign new leads</Label>
              <Switch id="auto-assign" checked={autoAssign} onCheckedChange={setAutoAssign} />
            </div>
            <p className="text-xs text-muted-foreground">Preferensi ini disimpan di browser untuk demo portfolio.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

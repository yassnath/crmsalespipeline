"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Clock3, PhoneCall, RotateCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { addDays } from "date-fns";

import { patchTaskAction } from "@/app/actions/task-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { dateTimeFormatter } from "@/lib/utils";

type TaskRow = {
  id: string;
  title: string;
  dueAt: string;
  priority: string;
  type: string;
  lead: { id: string; name: string } | null;
  deal: { id: string; title: string } | null;
  person: { id: string; name: string } | null;
};

export function InboxView() {
  const [tab, setTab] = useState("today");

  const tasksQuery = useQuery<TaskRow[]>({
    queryKey: ["inbox-tasks", tab],
    queryFn: async () => {
      const res = await fetch(`/api/tasks?tab=${tab}`);
      if (!res.ok) {
        throw new Error("Failed to load tasks");
      }
      return res.json();
    }
  });

  async function completeTask(taskId: string) {
    const result = await patchTaskAction({ taskId, action: "complete" });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success("Task completed");
    tasksQuery.refetch();
  }

  async function snoozeTask(taskId: string) {
    const result = await patchTaskAction({ taskId, action: "snooze" });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success("Task snoozed to tomorrow");
    tasksQuery.refetch();
  }

  async function rescheduleTask(task: TaskRow) {
    const nextDate = addDays(new Date(task.dueAt), 2).toISOString();
    const result = await patchTaskAction({ taskId: task.id, action: "reschedule", dueAt: nextDate });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success("Task rescheduled +2 days");
    tasksQuery.refetch();
  }

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList>
        <TabsTrigger value="today">Today</TabsTrigger>
        <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
        <TabsTrigger value="overdue">Overdue</TabsTrigger>
      </TabsList>
      <TabsContent value={tab} className="pt-4">
        <div className="space-y-3">
          {(tasksQuery.data ?? []).map((task) => (
            <Card key={task.id}>
              <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{task.title}</p>
                    <Badge>{task.type}</Badge>
                    <Badge variant="secondary">{task.priority}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Due: {dateTimeFormatter.format(new Date(task.dueAt))}</p>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {task.lead ? <span>Lead: {task.lead.name}</span> : null}
                    {task.deal ? <span>Deal: {task.deal.title}</span> : null}
                    {task.person ? <span>Contact: {task.person.name}</span> : null}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 md:flex">
                  <Button size="sm" variant="outline" onClick={() => completeTask(task.id)}>
                    <Check className="h-4 w-4" />
                    Complete
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => snoozeTask(task.id)}>
                    <Clock3 className="h-4 w-4" />
                    Snooze
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => rescheduleTask(task)}>
                    <RotateCw className="h-4 w-4" />
                    Reschedule
                  </Button>
                  <Button size="sm" variant="ghost">
                    <PhoneCall className="h-4 w-4" />
                    Call
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {tasksQuery.data?.length === 0 ? <p className="text-sm text-muted-foreground">No tasks in this tab.</p> : null}
        </div>
      </TabsContent>
    </Tabs>
  );
}

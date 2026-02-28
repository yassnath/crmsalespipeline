import { InboxView } from "@/components/inbox/inbox-view";
import { CreateTaskDialog } from "@/components/inbox/create-task-dialog";
import { PageHeader } from "@/components/shared/page-header";

export default function InboxPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Inbox"
        description="Task harian untuk call, follow-up, email, dan reminder."
        action={<CreateTaskDialog />}
      />
      <InboxView />
    </div>
  );
}

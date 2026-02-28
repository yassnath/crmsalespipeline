import { AdminPanel } from "@/components/shared/admin-panel";
import { PageHeader } from "@/components/shared/page-header";

export default function AdminPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Admin" description="Manage users, roles, and audit trails." />
      <AdminPanel />
    </div>
  );
}

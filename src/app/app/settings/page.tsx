import { PageHeader } from "@/components/shared/page-header";
import { SettingsView } from "@/components/shared/settings-view";

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Settings" description="Kelola preferensi tim, stage pipeline, dan behavior workspace." />
      <SettingsView />
    </div>
  );
}

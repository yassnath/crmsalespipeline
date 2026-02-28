import { ContactsView } from "@/components/contacts/contacts-view";
import { PageHeader } from "@/components/shared/page-header";

export default function ContactsPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Contacts" description="Kelola perusahaan dan PIC, serta pantau deal terkait." />
      <ContactsView />
    </div>
  );
}

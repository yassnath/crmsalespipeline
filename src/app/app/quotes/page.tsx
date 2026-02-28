import { QuotesView } from "@/components/quotes/quotes-view";
import { PageHeader } from "@/components/shared/page-header";

export default function QuotesPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Quotes" description="Buat, kirim, dan pantau status penawaran dari setiap deal." />
      <QuotesView />
    </div>
  );
}

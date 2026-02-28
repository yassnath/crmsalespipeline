import { notFound } from "next/navigation";
import Link from "next/link";

import { requireAuth } from "@/lib/auth/session";
import { isPrivileged } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";
import { dateFormatter, idrFormatter } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Params = {
  params: Promise<{ id: string }>;
};

export default async function QuotePrintPage({ params }: Params) {
  const session = await requireAuth();
  const { id } = await params;

  const quote = await prisma.quote.findFirst({
    where: {
      id,
      ...(isPrivileged(session.user.role as Role) || session.user.role === "VIEWER" ? {} : { deal: { ownerId: session.user.id } })
    },
    include: {
      items: true,
      deal: {
        include: {
          company: true,
          person: true
        }
      }
    }
  });

  if (!quote) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 bg-white p-8 text-slate-900 print:p-0">
      <div className="print:hidden">
        <Button variant="outline" asChild>
          <Link href="/app/quotes">Back to quotes</Link>
        </Button>
      </div>
      <header className="space-y-2 border-b pb-4">
        <h1 className="text-3xl font-bold">Quote {quote.quoteNumber}</h1>
        <p className="text-sm text-slate-600">Tanggal: {dateFormatter.format(quote.createdAt)}</p>
      </header>
      <section className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-xs uppercase text-slate-500">Client</p>
          <p className="font-semibold">{quote.deal.company?.name ?? "-"}</p>
          <p className="text-sm text-slate-600">{quote.deal.person?.name ?? "-"}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-slate-500">Deal</p>
          <p className="font-semibold">{quote.deal.title}</p>
        </div>
      </section>
      <table className="w-full border-collapse border text-sm">
        <thead>
          <tr className="bg-slate-100">
            <th className="border p-2 text-left">Description</th>
            <th className="border p-2 text-right">Qty</th>
            <th className="border p-2 text-right">Unit Price</th>
            <th className="border p-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {quote.items.map((item) => (
            <tr key={item.id}>
              <td className="border p-2">{item.description}</td>
              <td className="border p-2 text-right">{Number(item.quantity)}</td>
              <td className="border p-2 text-right">{idrFormatter.format(Number(item.unitPrice))}</td>
              <td className="border p-2 text-right">{idrFormatter.format(Number(item.total))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <section className="ml-auto max-w-sm space-y-1 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{idrFormatter.format(Number(quote.subtotal))}</span>
        </div>
        <div className="flex justify-between">
          <span>Discount</span>
          <span>{idrFormatter.format(Number(quote.discount))}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax</span>
          <span>{idrFormatter.format(Number(quote.tax))}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-base font-bold">
          <span>Total</span>
          <span>{idrFormatter.format(Number(quote.total))}</span>
        </div>
      </section>
      {quote.notes ? (
        <section className="rounded border bg-slate-50 p-3 text-sm">
          <p className="font-semibold">Notes</p>
          <p>{quote.notes}</p>
        </section>
      ) : null}
    </div>
  );
}
import { Role } from "@prisma/client";

"use client";

import { QuoteStatus } from "@prisma/client";
import { useQuery } from "@tanstack/react-query";
import { Copy, FilePlus2, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { createQuoteAction, createQuotePublicTokenAction, updateQuoteStatusAction } from "@/app/actions/quote-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { idrFormatter } from "@/lib/utils";

type QuoteItem = {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
  total: string;
};

type QuoteRow = {
  id: string;
  quoteNumber: string;
  deal: {
    id: string;
    title: string;
    stage: string;
  };
  status: QuoteStatus;
  subtotal: string;
  discount: string;
  tax: string;
  total: string;
  items: QuoteItem[];
  tokens: Array<{ token: string }>;
  createdAt: string;
};

type DealOption = {
  id: string;
  title: string;
};

export function QuotesView() {
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    dealId: "",
    discount: "0",
    tax: "0",
    notes: ""
  });
  const [items, setItems] = useState([
    {
      description: "",
      quantity: "1",
      unitPrice: "0"
    }
  ]);

  useEffect(() => {
    if (params.get("new") === "1") {
      setOpen(true);
    }
  }, [params]);

  useEffect(() => {
    const fromDeal = params.get("dealId");
    if (fromDeal) {
      setForm((prev) => ({ ...prev, dealId: fromDeal }));
    }
  }, [params]);

  const quotesQuery = useQuery<QuoteRow[]>({
    queryKey: ["quotes"],
    queryFn: async () => {
      const res = await fetch("/api/quotes");
      if (!res.ok) {
        throw new Error("Failed loading quotes");
      }
      return res.json();
    }
  });

  const dealsQuery = useQuery<DealOption[]>({
    queryKey: ["quote-deals"],
    queryFn: async () => {
      const res = await fetch("/api/deals");
      if (!res.ok) {
        return [];
      }
      return res.json();
    }
  });

  useEffect(() => {
    if (!form.dealId && dealsQuery.data?.length) {
      setForm((prev) => ({ ...prev, dealId: dealsQuery.data?.[0]?.id ?? "" }));
    }
  }, [form.dealId, dealsQuery.data]);

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0),
    [items]
  );
  const discount = Number(form.discount || 0);
  const tax = Number(form.tax || 0);
  const total = subtotal - discount + tax;

  function updateItem(index: number, field: "description" | "quantity" | "unitPrice", value: string) {
    setItems((prev) => {
      const clone = [...prev];
      clone[index] = { ...clone[index], [field]: value };
      return clone;
    });
  }

  function addItem() {
    setItems((prev) => [...prev, { description: "", quantity: "1", unitPrice: "0" }]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  function submit() {
    startTransition(async () => {
      const result = await createQuoteAction({
        dealId: form.dealId,
        discount: Number(form.discount),
        tax: Number(form.tax),
        notes: form.notes,
        items: items.map((item) => ({
          description: item.description,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice)
        }))
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success("Quote berhasil dibuat.");
      setOpen(false);
      quotesQuery.refetch();
    });
  }

  async function changeStatus(quoteId: string, status: QuoteStatus) {
    const result = await updateQuoteStatusAction({
      quoteId,
      status
    });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(`Quote status -> ${status}`);
    quotesQuery.refetch();
  }

  async function createToken(quoteId: string) {
    const result = await createQuotePublicTokenAction({ quoteId });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    const url = `${window.location.origin}/api/quotes/public/${result.token}`;
    await navigator.clipboard.writeText(url);
    toast.success("Public link copied to clipboard.");
    quotesQuery.refetch();
  }

  return (
    <div className="space-y-4">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>
            <FilePlus2 className="h-4 w-4" />
            New Quote
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Create quote</DialogTitle>
            <DialogDescription>Generate quote langsung dari deal untuk dikirim ke calon klien.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label>Deal</Label>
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

            <div className="space-y-2">
              <Label>Line items</Label>
              {items.map((item, index) => (
                <div key={`${item.description}-${index}`} className="grid gap-2 rounded-xl border p-3 md:grid-cols-[1.5fr_0.7fr_1fr_auto]">
                  <Input
                    placeholder="Service / item description"
                    value={item.description}
                    onChange={(e) => updateItem(index, "description", e.target.value)}
                  />
                  <Input placeholder="Qty" value={item.quantity} onChange={(e) => updateItem(index, "quantity", e.target.value)} />
                  <Input placeholder="Unit price" value={item.unitPrice} onChange={(e) => updateItem(index, "unitPrice", e.target.value)} />
                  <Button variant="ghost" size="icon" onClick={() => removeItem(index)} disabled={items.length <= 1}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" onClick={addItem}>
                <Plus className="h-4 w-4" />
                Add item
              </Button>
            </div>

            <div className="grid gap-2 md:grid-cols-3">
              <div className="grid gap-2">
                <Label>Subtotal</Label>
                <Input value={idrFormatter.format(subtotal)} disabled />
              </div>
              <div className="grid gap-2">
                <Label>Discount</Label>
                <Input value={form.discount} onChange={(e) => setForm((prev) => ({ ...prev, discount: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Tax</Label>
                <Input value={form.tax} onChange={(e) => setForm((prev) => ({ ...prev, tax: e.target.value }))} />
              </div>
            </div>
            <div className="rounded-xl border bg-accent/30 p-4">
              <p className="text-sm text-muted-foreground">Grand total</p>
              <p className="font-display text-2xl font-bold">{idrFormatter.format(total)}</p>
            </div>
            <div className="grid gap-2">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={pending}>
              {pending ? "Saving..." : "Create quote"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4">
        {(quotesQuery.data ?? []).map((quote) => (
          <Card key={quote.id}>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>{quote.quoteNumber}</CardTitle>
                  <p className="text-sm text-muted-foreground">{quote.deal.title}</p>
                </div>
                <Badge>{quote.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2 text-sm md:grid-cols-4">
                <p>Subtotal: {idrFormatter.format(Number(quote.subtotal))}</p>
                <p>Discount: {idrFormatter.format(Number(quote.discount))}</p>
                <p>Tax: {idrFormatter.format(Number(quote.tax))}</p>
                <p className="font-semibold">Total: {idrFormatter.format(Number(quote.total))}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Select value={quote.status} onValueChange={(value) => changeStatus(quote.id, value as QuoteStatus)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(QuoteStatus).map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {quote.status !== "SENT" ? (
                  <Button variant="outline" onClick={() => changeStatus(quote.id, "SENT")}>
                    Mark Sent
                  </Button>
                ) : null}
                <Button variant="outline" onClick={() => createToken(quote.id)}>
                  <Copy className="h-4 w-4" />
                  Copy link
                </Button>
                <Button variant="outline" asChild>
                  <Link href={`/app/quotes/${quote.id}/print`} target="_blank">
                    Print
                  </Link>
                </Button>
              </div>
              {quote.tokens[0] ? (
                <p className="text-xs text-muted-foreground">Public token available: {quote.tokens[0].token}</p>
              ) : null}
            </CardContent>
          </Card>
        ))}
        {quotesQuery.data?.length === 0 ? <p className="text-sm text-muted-foreground">No quotes yet.</p> : null}
      </div>
    </div>
  );
}

"use client";

import { LeadStatus } from "@prisma/client";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { bulkLeadStatusAction } from "@/app/actions/lead-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { dateTimeFormatter } from "@/lib/utils";

export type LeadListItem = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  source: string;
  status: LeadStatus;
  owner: {
    id: string;
    name: string;
  };
  nextFollowUpAt: string | null;
  tags: Array<{
    tag: {
      name: string;
    };
  }>;
};

type LeadsResponse = {
  items: LeadListItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

export function LeadsTable() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState<Record<string, boolean>>({});

  const leadsQuery = useQuery<LeadsResponse>({
    queryKey: ["leads", query, status, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "20"
      });

      if (query) {
        params.set("q", query);
      }
      if (status !== "ALL") {
        params.set("status", status);
      }

      const res = await fetch(`/api/leads?${params.toString()}`);
      if (!res.ok) {
        throw new Error("Failed to load leads");
      }
      return res.json();
    }
  });

  const columns = useMemo<ColumnDef<LeadListItem>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(Boolean(value))}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(Boolean(value))} aria-label="Select row" />
        )
      },
      {
        accessorKey: "name",
        header: "Lead",
        cell: ({ row }) => (
          <div className="space-y-1">
            <Link href={`/app/leads/${row.original.id}`} className="font-semibold hover:text-primary">
              {row.original.name}
            </Link>
            <p className="text-xs text-muted-foreground">{row.original.phone}</p>
          </div>
        )
      },
      {
        accessorKey: "source",
        header: "Source"
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <Badge>{row.original.status}</Badge>
      },
      {
        accessorKey: "owner",
        header: "Owner",
        cell: ({ row }) => row.original.owner.name
      },
      {
        accessorKey: "nextFollowUpAt",
        header: "Next Follow-up",
        cell: ({ row }) =>
          row.original.nextFollowUpAt ? (
            <span className="text-sm">{dateTimeFormatter.format(new Date(row.original.nextFollowUpAt))}</span>
          ) : (
            <span className="text-sm text-muted-foreground">-</span>
          )
      },
      {
        accessorKey: "tags",
        header: "Tags",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.tags.slice(0, 2).map((tag) => (
              <Badge key={tag.tag.name} variant="secondary">
                {tag.tag.name}
              </Badge>
            ))}
          </div>
        )
      }
    ],
    []
  );

  const table = useReactTable({
    data: leadsQuery.data?.items ?? [],
    columns,
    state: {
      rowSelection: selectedRows
    },
    onRowSelectionChange: setSelectedRows,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  });

  async function bulkUpdate(statusValue: LeadStatus) {
    const ids = table
      .getSelectedRowModel()
      .rows.map((row) => row.original.id)
      .filter(Boolean);
    if (!ids.length) {
      toast.error("Pilih minimal satu lead.");
      return;
    }
    const result = await bulkLeadStatusAction({ ids, status: statusValue });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    setSelectedRows({});
    toast.success("Lead berhasil diupdate.");
    leadsQuery.refetch();
  }

  const parentRef = useRef<HTMLDivElement | null>(null);
  const rowVirtualizer = useVirtualizer({
    count: leadsQuery.data?.items.length ?? 0,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 96,
    overscan: 8
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search lead..."
            value={query}
            onChange={(e) => {
              setPage(1);
              setQuery(e.target.value);
            }}
            className="pl-9"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All status</SelectItem>
            {Object.values(LeadStatus).map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={() => bulkUpdate(LeadStatus.CONTACTED)}>
          Mark Contacted
        </Button>
        <Button variant="outline" onClick={() => bulkUpdate(LeadStatus.QUALIFIED)}>
          Mark Qualified
        </Button>
      </div>

      <div className="hidden rounded-2xl border bg-card md:block">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {leadsQuery.isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length}>Loading leads...</TableCell>
              </TableRow>
            ) : null}
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div ref={parentRef} className="h-[60vh] overflow-auto rounded-2xl border bg-card p-3 md:hidden">
        <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: "relative" }}>
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const item = leadsQuery.data?.items[virtualRow.index];
            if (!item) {
              return null;
            }
            return (
              <Link
                key={item.id}
                href={`/app/leads/${item.id}`}
                className="absolute left-0 right-0 rounded-xl border bg-background p-3"
                style={{
                  transform: `translateY(${virtualRow.start}px)`
                }}
              >
                <p className="font-semibold">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.phone}</p>
                <div className="mt-2 flex items-center justify-between">
                  <Badge>{item.status}</Badge>
                  <span className="text-xs text-muted-foreground">{item.owner.name}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {(leadsQuery.data?.pagination.page ?? 1)} of {(leadsQuery.data?.pagination.totalPages ?? 1)}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage((prev) => Math.max(1, prev - 1))}>
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={page >= (leadsQuery.data?.pagination.totalPages ?? 1)}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

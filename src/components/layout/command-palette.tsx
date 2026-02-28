"use client";

import { BriefcaseBusiness, CheckSquare2, FileText, LayoutDashboard, PlusCircle, Search, UserPlus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useUiStore } from "@/lib/store";

type SearchResult = {
  leads: Array<{ id: string; name: string }>;
  contacts: Array<{ id: string; name: string }>;
  deals: Array<{ id: string; title: string }>;
};

const pageCommands = [
  { label: "Overview", href: "/app", icon: LayoutDashboard },
  { label: "Leads", href: "/app/leads", icon: Users },
  { label: "Deals", href: "/app/deals", icon: BriefcaseBusiness },
  { label: "Inbox", href: "/app/inbox", icon: CheckSquare2 },
  { label: "Quotes", href: "/app/quotes", icon: FileText }
];

const quickCommands = [
  { label: "New Lead", href: "/app/leads?new=1", icon: UserPlus },
  { label: "New Deal", href: "/app/deals?new=1", icon: PlusCircle },
  { label: "New Task", href: "/app/inbox?new=1", icon: PlusCircle },
  { label: "New Quote", href: "/app/quotes?new=1", icon: PlusCircle }
];

export function CommandPalette() {
  const router = useRouter();
  const { commandOpen, setCommandOpen } = useUiStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandOpen, setCommandOpen]);

  const searchEnabled = query.length >= 2;
  const { data } = useQuery<SearchResult>({
    queryKey: ["command-search", query],
    enabled: searchEnabled,
    queryFn: async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) {
        return { leads: [], contacts: [], deals: [] };
      }
      return res.json();
    }
  });

  const openPath = (href: string) => {
    setCommandOpen(false);
    setQuery("");
    router.push(href);
  };

  const hasResults = useMemo(() => {
    if (!searchEnabled || !data) {
      return false;
    }
    return data.leads.length + data.contacts.length + data.deals.length > 0;
  }, [data, searchEnabled]);

  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent className="p-0">
        <Command>
          <CommandInput placeholder="Search leads, contacts, deals..." value={query} onValueChange={setQuery} />
          <CommandList>
            <CommandEmpty>{searchEnabled ? "No results." : "Start typing to search."}</CommandEmpty>

            <CommandGroup heading="Navigate">
              {pageCommands.map((item) => (
                <CommandItem key={item.href} onSelect={() => openPath(item.href)}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />
            <CommandGroup heading="Quick Create">
              {quickCommands.map((item) => (
                <CommandItem key={item.label} onSelect={() => openPath(item.href)}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>

            {hasResults ? (
              <>
                <CommandSeparator />
                <CommandGroup heading="Search Results">
                  {data?.leads.map((lead) => (
                    <CommandItem key={lead.id} onSelect={() => openPath(`/app/leads/${lead.id}`)}>
                      <Search className="h-4 w-4" />
                      Lead: {lead.name}
                    </CommandItem>
                  ))}
                  {data?.contacts.map((contact) => (
                    <CommandItem key={contact.id} onSelect={() => openPath(`/app/contacts?id=${contact.id}`)}>
                      <Search className="h-4 w-4" />
                      Contact: {contact.name}
                    </CommandItem>
                  ))}
                  {data?.deals.map((deal) => (
                    <CommandItem key={deal.id} onSelect={() => openPath(`/app/deals/${deal.id}`)}>
                      <Search className="h-4 w-4" />
                      Deal: {deal.title}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            ) : null}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

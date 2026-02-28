export const queryKeys = {
  dashboard: ["dashboard"] as const,
  inbox: ["inbox"] as const,
  leads: (params?: string) => ["leads", params ?? "all"] as const,
  lead: (id: string) => ["lead", id] as const,
  deals: ["deals"] as const,
  deal: (id: string) => ["deal", id] as const,
  contacts: ["contacts"] as const,
  quotes: ["quotes"] as const,
  reports: (range: string) => ["reports", range] as const,
  globalSearch: (q: string) => ["global-search", q] as const
};

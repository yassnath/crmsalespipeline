import { describe, expect, it } from "vitest";

import { toSlug } from "@/lib/utils";

describe("toSlug", () => {
  it("creates URL-friendly slug", () => {
    expect(toSlug("Solvix CRM Premium")).toBe("solvix-crm-premium");
  });

  it("removes special characters", () => {
    expect(toSlug("Quote #2026 / Alpha")).toBe("quote-2026-alpha");
  });
});

# Solvix CRM

Solvix CRM is a premium, mobile-first sales workspace designed for small and mid-size businesses that need speed, clarity, and execution quality across the full customer lifecycle.

It is built as a portfolio-grade product that still behaves like production software: role-aware permissions, validated server mutations, responsive UX, polished interaction design, and realistic seeded business data.

## What Solvix CRM Is

Solvix CRM helps teams move from incoming lead to closed revenue without context switching:

- Capture and qualify leads from multiple channels
- Organize contacts across companies and decision-makers
- Advance opportunities through a structured deal pipeline
- Execute follow-ups through a task-first inbox
- Generate and track quotes with printable and shareable output
- Monitor performance through operational and revenue reporting

## Core Product Modules

### Lead Management
- Searchable lead list with filters, pagination, and bulk status updates
- Lead timeline with activities, notes, and follow-up scheduling
- Quick actions for call, WhatsApp, email, task creation, and conversion
- Guided lead-to-deal conversion flow

### Contacts (Companies + People)
- Company records with industry context and account metadata
- Person-level contact cards linked to deals and tasks
- Relationship visibility between contacts and active pipeline

### Deals Pipeline
- Visual pipeline by stage with high-speed progression actions
- Deal detail workspace for value, probability, timeline, and tasks
- Role-aware ownership and reassignment controls
- Quote generation entry point directly from deal context

### Inbox (Tasks & Reminders)
- Today, upcoming, and overdue execution views
- Fast complete, snooze, and reschedule actions
- Designed for mobile follow-up velocity and desktop planning depth

### Quotes
- Multi-line quote builder with subtotal, discount, tax, and total
- Status lifecycle: Draft, Sent, Accepted, Rejected
- Print-ready quote page and optional public share token

### Reports
- KPI cards for leads, conversion rate, pipeline value, and won revenue
- Charts for lead sources, stage distribution, and revenue trends
- CSV export endpoints for leads, deals, and quotes

## Experience Highlights

- Premium SaaS visual language with strong typography and clean spacing
- Light and dark themes with accessible focus and keyboard behavior
- Responsive shell:
  - Mobile bottom navigation for thumb-first workflows
  - Tablet/desktop sidebar navigation for deeper operational tasks
- Command palette (`Ctrl/Cmd + K`) for navigation and quick creation
- Global search for leads, contacts, and deals
- Loading skeletons, empty states, and subtle motion for polished feedback

## Why It Stands Out

- Fast operational UX for real sales work, not static dashboard cosmetics
- Security-minded implementation with RBAC, ownership checks, and audit logs
- Validation-first architecture with Zod across server boundaries
- Clean separation between server state, UI state, and mutation workflows
- Portfolio-ready data realism with Indonesian naming, currency, and context

## Technical Backbone

- Next.js App Router + TypeScript
- TailwindCSS + Radix/shadcn-style component system
- Framer Motion for subtle premium interactions
- TanStack Query for server state and caching
- Zustand for UI state orchestration
- Prisma + PostgreSQL for relational domain modeling
- NextAuth Credentials with role-based access control
- TanStack Table for dense grid workflows
- Recharts for reporting visuals
- Playwright and Vitest for quality coverage
- Dockerized app + database for deployment parity

## Included Business Dataset

The product includes seeded demo organizations, users, leads, contacts, deals, tasks, quotes, and audit history so every module can be experienced with realistic operational depth from first launch.

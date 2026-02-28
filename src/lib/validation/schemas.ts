import { DealStage, LeadSource, LeadStatus, Priority, QuoteStatus, Role, TaskType } from "@prisma/client";
import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const signUpSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, "Password harus punya huruf kapital")
    .regex(/[a-z]/, "Password harus punya huruf kecil")
    .regex(/[0-9]/, "Password harus punya angka")
    .regex(/[^A-Za-z0-9]/, "Password harus punya simbol")
});

export const leadInputSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(8).max(20),
  email: z.string().email().optional().or(z.literal("")),
  source: z.nativeEnum(LeadSource),
  status: z.nativeEnum(LeadStatus),
  ownerId: z.string().cuid(),
  tags: z.array(z.string().min(1)).default([]),
  notes: z.string().max(5000).optional(),
  nextFollowUpAt: z.string().datetime().nullable().optional()
});

export const leadFilterSchema = z.object({
  q: z.string().optional(),
  status: z.nativeEnum(LeadStatus).optional(),
  source: z.nativeEnum(LeadSource).optional(),
  ownerId: z.string().cuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(5).max(100).default(20)
});

export const leadNoteSchema = z.object({
  leadId: z.string().cuid(),
  content: z.string().min(1).max(4000)
});

export const convertLeadSchema = z.object({
  leadId: z.string().cuid(),
  companyName: z.string().min(2).max(120),
  personName: z.string().min(2).max(120),
  personRole: z.string().max(120).optional(),
  dealTitle: z.string().min(2).max(140),
  value: z.coerce.number().min(0),
  expectedCloseDate: z.string().date(),
  stage: z.nativeEnum(DealStage).default("NEW")
});

export const companyInputSchema = z.object({
  name: z.string().min(2).max(120),
  industry: z.string().max(120).optional(),
  address: z.string().max(200).optional(),
  website: z.string().url().optional().or(z.literal("")),
  size: z.string().max(60).optional()
});

export const personInputSchema = z.object({
  companyId: z.string().cuid(),
  name: z.string().min(2).max(120),
  role: z.string().max(120).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().optional().or(z.literal(""))
});

export const dealInputSchema = z.object({
  title: z.string().min(2).max(140),
  value: z.coerce.number().min(0),
  probability: z.coerce.number().int().min(0).max(100),
  expectedCloseDate: z.string().date(),
  stage: z.nativeEnum(DealStage),
  ownerId: z.string().cuid(),
  companyId: z.string().cuid().optional().nullable(),
  personId: z.string().cuid().optional().nullable(),
  source: z.nativeEnum(LeadSource),
  tags: z.array(z.string().min(1)).default([])
});

export const dealStageSchema = z.object({
  dealId: z.string().cuid(),
  stage: z.nativeEnum(DealStage)
});

export const taskInputSchema = z.object({
  title: z.string().min(2).max(160),
  dueAt: z.string().datetime(),
  priority: z.nativeEnum(Priority),
  type: z.nativeEnum(TaskType),
  ownerId: z.string().cuid(),
  assigneeId: z.string().cuid().optional().nullable(),
  leadId: z.string().cuid().optional().nullable(),
  dealId: z.string().cuid().optional().nullable(),
  personId: z.string().cuid().optional().nullable()
});

export const taskPatchSchema = z.object({
  taskId: z.string().cuid(),
  action: z.enum(["complete", "snooze", "reschedule"]),
  dueAt: z.string().datetime().optional()
});

export const quoteItemSchema = z.object({
  description: z.string().min(2).max(180),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().min(0)
});

export const quoteInputSchema = z.object({
  dealId: z.string().cuid(),
  discount: z.coerce.number().min(0).default(0),
  tax: z.coerce.number().min(0).default(0),
  notes: z.string().max(2000).optional(),
  items: z.array(quoteItemSchema).min(1)
});

export const quoteStatusSchema = z.object({
  quoteId: z.string().cuid(),
  status: z.nativeEnum(QuoteStatus)
});

export const userInputSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  role: z.nativeEnum(Role),
  password: z.string().min(8)
});

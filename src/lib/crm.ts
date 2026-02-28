import { DealStage, LeadSource, LeadStatus, Priority, QuoteStatus, TaskType } from "@prisma/client";

export const leadStatusLabel: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  UNQUALIFIED: "Unqualified",
  CONVERTED: "Converted"
};

export const leadSourceLabel: Record<LeadSource, string> = {
  WEBSITE: "Website",
  WHATSAPP: "WhatsApp",
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  REFERRAL: "Referral",
  EVENT: "Event",
  COLD_OUTREACH: "Cold Outreach",
  OTHER: "Other"
};

export const dealStageLabel: Record<DealStage, string> = {
  NEW: "New",
  QUALIFIED: "Qualified",
  PROPOSAL: "Proposal",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost"
};

export const taskTypeLabel: Record<TaskType, string> = {
  CALL: "Call",
  FOLLOW_UP: "Follow-up",
  EMAIL: "Email",
  MEETING: "Meeting"
};

export const priorityLabel: Record<Priority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High"
};

export const quoteStatusLabel: Record<QuoteStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected"
};

export const dealStageOrder: DealStage[] = ["NEW", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "WON", "LOST"];

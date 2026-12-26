export const LEAD_STATUSES = ['New', 'Contacted', 'Won', 'Lost'] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** 'All' is used only by the status filter, never stored on a lead. */
export type StatusFilter = 'All' | LeadStatus;

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  /** Optional follow-up date as a local `YYYY-MM-DD` string; null when unset. */
  followUpDate: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Fields the user supplies in the add/edit form (next milestone's UI). */
export type LeadInput = Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>;

/** Statuses that are closed — these must never be treated as overdue. */
export const CLOSED_STATUSES: readonly LeadStatus[] = ['Won', 'Lost'];

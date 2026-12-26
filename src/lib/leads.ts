import {
  CLOSED_STATUSES,
  type Lead,
  type LeadInput,
} from '../types/lead';

export const STORAGE_KEY = 'mini-lead-tracker:leads';

/**
 * Today's date as a local `YYYY-MM-DD` key.
 * Built from local components (not `toISOString()`, which is UTC) so that
 * "today" matches the user's calendar day in every timezone.
 */
export function getTodayLocalKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * A lead is overdue when it has a follow-up date before today
 * and is not closed. Won/Lost leads are never overdue.
 * Lexicographic comparison works for zero-padded `YYYY-MM-DD` keys.
 */
export function isOverdue(lead: Lead, todayKey = getTodayLocalKey()): boolean {
  if (CLOSED_STATUSES.includes(lead.status)) return false;
  return lead.followUpDate !== null && lead.followUpDate < todayKey;
}

export function createLead(input: LeadInput, now = new Date()): Lead {
  const timestamp = now.toISOString();
  return {
    ...input,
    id: crypto.randomUUID(),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

/** Load leads from LocalStorage. Returns [] if none/invalid — never throws. */
export function loadLeads(): Lead[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Lead[]) : [];
  } catch {
    return [];
  }
}

export function saveLeads(leads: Lead[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}

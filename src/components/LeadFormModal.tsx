import { useState, type FormEvent } from 'react';
import { LEAD_STATUSES, type Lead, type LeadInput, type LeadStatus } from '../types/lead';

interface LeadFormModalProps {
  /** When provided, the form is pre-filled for editing; otherwise it adds a new lead. */
  lead?: Lead;
  onClose: () => void;
  onSubmit: (input: LeadInput) => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  followUpDate?: string;
  /** Shown when neither email nor phone is entered. */
  contact?: string;
}

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Validates format only (username@domain.tld) — any legitimate provider or
 * domain is accepted (gmail.com, outlook.com, a company domain, ...).
 * Rejects incomplete addresses such as "abc@", "abc@gmail", and "abc.com".
 */
function isValidEmail(value: string): boolean {
  const normalized = normalizeEmail(value);
  if (!normalized || normalized.length > 254 || /\s/.test(normalized)) return false;

  const parts = normalized.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;

  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;

  const labels = domain.split('.');
  if (labels.length < 2) return false;
  const isValidLabel = (label: string) =>
    /^[a-z0-9-]+$/.test(label) && !label.startsWith('-') && !label.endsWith('-');
  if (!labels.every(isValidLabel)) return false;

  return /^[a-z]{2,}$/.test(labels[labels.length - 1]);
}
/** Exactly 10 numeric digits. No check on the leading digit, operator, or whether the number is active/genuine. */
const PHONE_PATTERN = /^\d{10}$/;

function isValidPhone(value: string): boolean {
  // Spaces and hyphens are allowed as formatting only; what remains must be
  // exactly 10 digits (so "+91 ..." or 11 digits is rejected).
  return PHONE_PATTERN.test(value.replace(/[\s-]/g, ''));
}

function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export default function LeadFormModal({ lead, onClose, onSubmit }: LeadFormModalProps) {
  const [name, setName] = useState(lead?.name ?? '');
  const [email, setEmail] = useState(() => normalizeEmail(lead?.email ?? ''));
  const [phone, setPhone] = useState(lead?.phone ?? '');
  const [status, setStatus] = useState<string>(lead?.status ?? 'New');
  const [followUpDate, setFollowUpDate] = useState(lead?.followUpDate ?? '');
  const [errors, setErrors] = useState<FormErrors>({});

  // Clear a field's error as soon as the user corrects it.
  function clearError(key: keyof FormErrors) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = normalizeEmail(email);
    const trimmedPhone = phone.trim();
    const nextErrors: FormErrors = {};

    if (!name.trim()) nextErrors.name = 'Name is required.';

    if (!trimmedEmail && !trimmedPhone) {
      nextErrors.contact = 'At least one of Email or Phone is required.';
    } else {
      // Any entered value must be valid; this also covers "both required valid".
      if (trimmedEmail && !isValidEmail(trimmedEmail)) {
        nextErrors.email = 'Enter a valid email address (e.g. name@example.com).';
      }
      if (trimmedPhone && !isValidPhone(trimmedPhone)) {
        nextErrors.phone = 'Enter a phone number with exactly 10 digits.';
      }
    }

    if (!(LEAD_STATUSES as readonly string[]).includes(status)) {
      nextErrors.status = 'Please select a valid status.';
    }

    if (followUpDate !== '' && !isValidDateKey(followUpDate)) {
      nextErrors.followUpDate = 'Enter a valid follow-up date.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      name: name.trim(),
      email: trimmedEmail,
      phone: trimmedPhone,
      status: status as LeadStatus,
      followUpDate: followUpDate || null,
    });
  }

  return (
    <div
      className="fixed inset-0 z-10 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={lead ? 'Edit lead' : 'Add lead'}
        className="my-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold">{lead ? 'Edit Lead' : 'Add Lead'}</h2>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label htmlFor="lead-name" className="text-sm font-medium text-slate-700">
              Name <span className="text-red-600">*</span>
            </label>
            <input
              id="lead-name"
              aria-invalid={Boolean(errors.name)}
              className={inputClass}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearError('name');
              }}
              autoFocus
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="lead-email" className="text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="lead-email"
              type="email"
              aria-invalid={Boolean(errors.email)}
              className={inputClass}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value.toLowerCase());
                clearError('email');
                clearError('contact');
              }}
              onBlur={(e) => setEmail(normalizeEmail(e.target.value))}
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="lead-phone" className="text-sm font-medium text-slate-700">
              Phone
            </label>
            <input
              id="lead-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              aria-invalid={Boolean(errors.phone || errors.contact)}
              className={inputClass}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearError('phone');
                clearError('contact');
              }}
            />
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            {errors.contact && (
              <p className="mt-1 text-xs text-red-600">{errors.contact}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="lead-status" className="text-sm font-medium text-slate-700">
                Status
              </label>
              <select
                id="lead-status"
                aria-invalid={Boolean(errors.status)}
                className={inputClass}
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  clearError('status');
                }}
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p className="mt-1 text-xs text-red-600">{errors.status}</p>
              )}
            </div>
            <div className="min-w-0">
              <label htmlFor="lead-follow-up" className="text-sm font-medium text-slate-700">
                Follow-up Date
              </label>
              <input
                id="lead-follow-up"
                type="date"
                aria-invalid={Boolean(errors.followUpDate)}
                className={inputClass}
                value={followUpDate}
                onChange={(e) => {
                  setFollowUpDate(e.target.value);
                  clearError('followUpDate');
                }}
              />
              {errors.followUpDate && (
                <p className="mt-1 text-xs text-red-600">{errors.followUpDate}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 sm:w-auto"
            >
              {lead ? 'Save Changes' : 'Add Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
